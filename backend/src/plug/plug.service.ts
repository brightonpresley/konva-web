import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '../common/nestjs-runtime.ts';
import { SessionRole } from '../hidie/hidie.types.ts';
import {
  AccountStanding,
  PLUG_DISCOVERY_CATEGORIES,
  PlugMode,
  type CreatorSupportActivityRecord,
  type PlugActor,
  type PlugCreatorAccountRecord,
  type PlugLiveRoomRecord,
  type PlugViewerProfileRecord,
  type ScheduledLiveRecord,
} from './plug.types.ts';

/**
 * NestJS @Injectable() service enforcing:
 * 1. PLUG Viewer Mode simple onboarding (nickname + 18+ age verification without leaking PII/docs).
 * 2. Strict server-side Creator Mode & broadcasting authorization (authenticated + registered + 18+
 *    + approved + broadcastingPermitted + ACTIVE standing).
 * 3. Creator Tools (Schedule Live, Earnings, Analytics, Audience Management).
 * 4. Prototype Support Live (K20 ZMW via Mobile Money TEST transaction, non-withdrawable).
 */
export class PlugService {
  readonly viewerProfiles = new Map<string, PlugViewerProfileRecord>();
  readonly creatorAccounts = new Map<string, PlugCreatorAccountRecord>();
  readonly scheduledBroadcasts = new Map<string, ScheduledLiveRecord>();
  readonly liveRooms = new Map<string, PlugLiveRoomRecord>();
  readonly supportActivities: CreatorSupportActivityRecord[] = [];
  private seq = 1;

  private nextId(prefix: string): string {
    return `${prefix}_${this.seq++}`;
  }

  private assertAuthenticated(actor: PlugActor | undefined): PlugActor {
    if (!actor || !actor.userId || !actor.userId.trim()) {
      throw new UnauthorizedException('Authentication is required for KONVA PLUG.');
    }
    if (actor.isBanned) {
      throw new ForbiddenException('Account is banned from KONVA PLUG.', 'ACCOUNT_BANNED');
    }
    return actor;
  }

  evaluateCreatorEligibility(actor: PlugActor | undefined): {
    isEligible: boolean;
    missingRequirements: string[];
  } {
    if (!actor || !actor.userId) {
      return { isEligible: false, missingRequirements: ['Authenticated KONVA account required'] };
    }
    const creator = this.creatorAccounts.get(actor.userId);
    const missing: string[] = [];

    if (actor.role !== SessionRole.REGISTERED_USER) {
      missing.push('Authenticated KONVA account required');
    }
    if (!creator && !actor.isCreatorRegistered) {
      missing.push('Creator registration required');
    }
    if (!actor.isAgeVerified18Plus) {
      missing.push('18+ age verification required');
    }
    const isApproved = creator ? creator.isCreatorApproved : Boolean(actor.isCreatorApproved);
    if (!isApproved) {
      missing.push('Creator approval required');
    }
    const canBroadcast = creator
      ? creator.broadcastingPermitted
      : Boolean(actor.broadcastingPermitted);
    if (!canBroadcast) {
      missing.push('Active broadcasting permissions required');
    }
    const standing = creator?.accountStanding ?? actor.accountStanding ?? AccountStanding.ACTIVE;
    if (actor.isBanned || standing !== AccountStanding.ACTIVE) {
      missing.push('Account standing must permit broadcasting');
    }

    return {
      isEligible: missing.length === 0,
      missingRequirements: missing,
    };
  }

  assertCreatorModeAuthorized(actor: PlugActor | undefined): PlugActor {
    const authed = this.assertAuthenticated(actor);
    const check = this.evaluateCreatorEligibility(authed);
    if (!check.isEligible) {
      throw new ForbiddenException(
        `Creator Mode denied: ${check.missingRequirements.join('; ')}`,
        'CREATOR_MODE_FORBIDDEN',
      );
    }
    return authed;
  }

  completeViewerOnboarding(
    actor: PlugActor | undefined,
    input: {
      nickname: string;
      calculatedAgeYears: number;
      confirmed18PlusCheckbox: boolean;
    },
  ): PlugViewerProfileRecord {
    const authed = this.assertAuthenticated(actor);
    const nickname = (input.nickname || '').trim();
    if (nickname.length < 2 || nickname.length > 28) {
      throw new BadRequestException('PLUG display nickname must be 2 to 28 characters.');
    }
    if (input.calculatedAgeYears < 18 || !input.confirmed18PlusCheckbox) {
      throw new ForbiddenException(
        'You must be 18+ and confirm the PLUG eligibility policy.',
        'AGE_VERIFICATION_REQUIRED',
      );
    }
    // Nickname remains strictly separate from permanent handle & never exposes verification docs
    const existing = this.viewerProfiles.get(authed.userId);
    const record: PlugViewerProfileRecord = {
      userId: authed.userId,
      nickname,
      isAgeVerified18Plus: true,
      selectedMode: existing?.selectedMode ?? PlugMode.VIEWER,
      updatedAtIso: new Date().toISOString(),
    };
    this.viewerProfiles.set(authed.userId, record);
    return record;
  }

  setSelectedPlugMode(actor: PlugActor | undefined, mode: PlugMode): { mode: PlugMode } {
    const authed = this.assertAuthenticated(actor);
    if (mode === PlugMode.CREATOR) {
      this.assertCreatorModeAuthorized(authed);
    }
    const existing = this.viewerProfiles.get(authed.userId);
    if (existing) {
      this.viewerProfiles.set(authed.userId, {
        ...existing,
        selectedMode: mode,
        updatedAtIso: new Date().toISOString(),
      });
    }
    return { mode };
  }

  registerCreatorAccount(record: PlugCreatorAccountRecord): PlugCreatorAccountRecord {
    this.creatorAccounts.set(record.creatorUserId, record);
    return record;
  }

  getCreatorOverview(actor: PlugActor | undefined) {
    const authed = this.assertCreatorModeAuthorized(actor);
    const creator = this.creatorAccounts.get(authed.userId);
    const currentLiveViewers = Array.from(this.liveRooms.values())
      .filter((r) => r.creatorUserId === authed.userId && r.isLive)
      .reduce((sum, r) => sum + r.viewerCount, 0);
    const supportEvents = this.supportActivities.filter((s) => s.creatorUserId === authed.userId);

    return {
      creatorUserId: authed.userId,
      totalFollowers: creator?.followerCount ?? 0,
      currentLiveViewers,
      supportActivityCount: supportEvents.length,
      supportActivityTotalPrototypeZmw: supportEvents.reduce((sum, s) => sum + s.amountZmw, 0),
      withdrawableNetNgwee: creator?.withdrawableNetNgwee ?? 0,
      supportActivities: supportEvents,
    };
  }

  scheduleLiveBroadcast(
    actor: PlugActor | undefined,
    input: {
      title: string;
      category: string;
      scheduledAtEpochMs: number;
      description?: string;
    },
  ): ScheduledLiveRecord {
    const authed = this.assertCreatorModeAuthorized(actor);
    const cleanTitle = (input.title || '').trim();
    if (cleanTitle.length < 2 || cleanTitle.length > 120) {
      throw new BadRequestException('Scheduled broadcast title must be between 2 and 120 characters.');
    }
    const category = PLUG_DISCOVERY_CATEGORIES.includes(
      input.category as (typeof PLUG_DISCOVERY_CATEGORIES)[number],
    )
      ? input.category
      : 'After Hours';
    const creator = this.creatorAccounts.get(authed.userId);
    const schedule: ScheduledLiveRecord = {
      scheduleId: this.nextId('sched'),
      creatorUserId: authed.userId,
      creatorHandle: authed.handle,
      creatorDisplayName: creator?.title ?? authed.handle,
      title: cleanTitle,
      category,
      description: (input.description || '').trim(),
      scheduledAtEpochMs: input.scheduledAtEpochMs,
      status: 'SCHEDULED',
      createdAtIso: new Date().toISOString(),
    };
    this.scheduledBroadcasts.set(schedule.scheduleId, schedule);
    return schedule;
  }

  listUpcomingBroadcasts(): ScheduledLiveRecord[] {
    return Array.from(this.scheduledBroadcasts.values())
      .filter((s) => s.status === 'SCHEDULED')
      .sort((a, b) => a.scheduledAtEpochMs - b.scheduledAtEpochMs);
  }

  startCreatorBroadcast(
    actor: PlugActor | undefined,
    input: { title: string; category: string; isChatEnabled?: boolean },
  ): PlugLiveRoomRecord {
    const authed = this.assertCreatorModeAuthorized(actor);
    const cleanTitle = (input.title || '').trim();
    if (cleanTitle.length < 2) {
      throw new BadRequestException('Broadcast title must be at least 2 characters.');
    }
    const room: PlugLiveRoomRecord = {
      broadcastId: this.nextId('live'),
      creatorUserId: authed.userId,
      creatorHandle: authed.handle,
      title: cleanTitle,
      category: input.category || 'After Hours',
      viewerCount: 1,
      isLive: true,
      isChatEnabled: input.isChatEnabled ?? true,
      kickedUserIds: [],
    };
    this.liveRooms.set(room.broadcastId, room);
    return room;
  }

  moderateRoomAudience(
    actor: PlugActor | undefined,
    broadcastId: string,
    action: { isChatEnabled?: boolean; kickUserId?: string },
  ): PlugLiveRoomRecord {
    const authed = this.assertCreatorModeAuthorized(actor);
    const room = this.liveRooms.get(broadcastId);
    if (!room) {
      throw new NotFoundException('Live broadcast not found.');
    }
    if (room.creatorUserId !== authed.userId) {
      throw new ForbiddenException('Only the broadcast creator may manage audience controls.');
    }
    const nextKicks =
      action.kickUserId && !room.kickedUserIds.includes(action.kickUserId)
        ? [...room.kickedUserIds, action.kickUserId]
        : room.kickedUserIds;
    const updated: PlugLiveRoomRecord = {
      ...room,
      isChatEnabled: action.isChatEnabled ?? room.isChatEnabled,
      kickedUserIds: nextKicks,
    };
    this.liveRooms.set(broadcastId, updated);
    return updated;
  }

  /**
   * Prototype KONVA Support Live: fixed K20 ZMW via Mobile Money, strictly a TEST transaction
   * with zero real charges and zero withdrawable creator balance credit.
   */
  submitSupportLivePrototype(
    actor: PlugActor | undefined,
    input: {
      broadcastId: string;
      amountZmw?: number;
      paymentRail?: string;
      confirmedByUser: boolean;
      supporterNickname?: string;
      pin?: string;
    },
  ): CreatorSupportActivityRecord {
    const authed = this.assertAuthenticated(actor);
    if (input.pin !== undefined) {
      throw new BadRequestException(
        'Prototype Support Live must never collect Mobile Money PINs or credentials.',
        'PIN_PROHIBITED',
      );
    }
    if (!input.confirmedByUser) {
      throw new BadRequestException('Support Live confirmation is required.', 'CONFIRMATION_REQUIRED');
    }
    const room = this.liveRooms.get(input.broadcastId);
    if (!room || !room.isLive) {
      throw new NotFoundException('Active live broadcast not found.');
    }
    if ((input.amountZmw ?? 20) !== 20) {
      throw new BadRequestException('Support Live prototype is fixed at K20 ZMW.', 'FIXED_K20_ONLY');
    }
    if ((input.paymentRail ?? 'MOBILE_MONEY') !== 'MOBILE_MONEY') {
      throw new BadRequestException('Support Live prototype uses Mobile Money.', 'MOBILE_MONEY_ONLY');
    }

    const viewerProfile = this.viewerProfiles.get(authed.userId);
    const record: CreatorSupportActivityRecord = {
      transactionId: this.nextId('test_sup'),
      broadcastId: room.broadcastId,
      creatorUserId: room.creatorUserId,
      creatorHandle: room.creatorHandle,
      supporterUserId: authed.userId,
      supporterLabel:
        (input.supporterNickname || viewerProfile?.nickname || authed.handle).trim() || 'PLUG Viewer',
      amountZmw: 20,
      currency: 'ZMW',
      paymentRail: 'MOBILE_MONEY',
      isTestTransaction: true,
      withdrawable: false,
      createdAtEpochMs: Date.now(),
    };
    this.supportActivities.unshift(record);
    return record;
  }
}

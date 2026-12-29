import { SessionRole, type KonvaRequestActor } from '../hidie/hidie.types.ts';

export const PlugMode = {
  VIEWER: 'VIEWER',
  CREATOR: 'CREATOR',
} as const;
export type PlugMode = (typeof PlugMode)[keyof typeof PlugMode];

export const PLUG_DISCOVERY_CATEGORIES = [
  'After Hours',
  'Visual Studio',
  'Music & DJ',
  'Entertainment',
  'Education',
  'Gaming',
  'Lifestyle',
] as const;

export const AccountStanding = {
  ACTIVE: 'ACTIVE',
  RESTRICTED: 'RESTRICTED',
  SUSPENDED: 'SUSPENDED',
} as const;
export type AccountStanding = (typeof AccountStanding)[keyof typeof AccountStanding];

export interface PlugActor extends KonvaRequestActor {
  isAgeVerified18Plus?: boolean;
  isCreatorRegistered?: boolean;
  isCreatorApproved?: boolean;
  broadcastingPermitted?: boolean;
  accountStanding?: AccountStanding;
}

export interface PlugViewerProfileRecord {
  userId: string;
  nickname: string;
  isAgeVerified18Plus: boolean;
  selectedMode: PlugMode;
  updatedAtIso: string;
}

export interface ScheduledLiveRecord {
  scheduleId: string;
  creatorUserId: string;
  creatorHandle: string;
  creatorDisplayName: string;
  title: string;
  category: string;
  description: string;
  scheduledAtEpochMs: number;
  status: 'SCHEDULED' | 'CANCELLED' | 'LIVE';
  createdAtIso: string;
}

export interface CreatorSupportActivityRecord {
  transactionId: string;
  broadcastId: string;
  creatorUserId: string;
  creatorHandle: string;
  supporterUserId: string;
  supporterLabel: string;
  amountZmw: 20;
  currency: 'ZMW';
  paymentRail: 'MOBILE_MONEY';
  isTestTransaction: true;
  withdrawable: false;
  createdAtEpochMs: number;
}

export interface PlugCreatorAccountRecord {
  creatorUserId: string;
  creatorHandle: string;
  title: string;
  category: string;
  bio: string;
  isCreatorApproved: boolean;
  broadcastingPermitted: boolean;
  accountStanding: AccountStanding;
  followerCount: number;
  withdrawableNetNgwee: number;
}

export interface PlugLiveRoomRecord {
  broadcastId: string;
  creatorUserId: string;
  creatorHandle: string;
  title: string;
  category: string;
  viewerCount: number;
  isLive: boolean;
  isChatEnabled: boolean;
  kickedUserIds: string[];
}

export function isRegisteredPlugActor(actor: PlugActor | undefined): actor is PlugActor {
  return Boolean(actor && actor.userId && actor.role === SessionRole.REGISTERED_USER && !actor.isBanned);
}

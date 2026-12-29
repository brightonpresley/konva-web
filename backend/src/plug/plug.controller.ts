import {
  ForbiddenException,
  UnauthorizedException,
  type NestExecutionRequest,
} from '../common/nestjs-runtime.ts';
import { PlugService } from './plug.service.ts';
import { PlugMode, type PlugActor } from './plug.types.ts';

function assertRequestActor(req: NestExecutionRequest<PlugActor>): PlugActor {
  if (!req.actor || !req.actor.userId) {
    throw new UnauthorizedException('Authentication is required.');
  }
  if (req.actor.isBanned) {
    throw new ForbiddenException('Account is banned.');
  }
  return req.actor;
}

export class PlugController {
  private readonly service: PlugService;

  constructor(service: PlugService) {
    this.service = service;
  }

  onboardViewer(
    req: NestExecutionRequest<PlugActor>,
    body: { nickname: string; calculatedAgeYears: number; confirmed18PlusCheckbox: boolean },
  ) {
    const actor = assertRequestActor(req);
    return this.service.completeViewerOnboarding(actor, body);
  }

  getCreatorEligibility(req: NestExecutionRequest<PlugActor>) {
    const actor = assertRequestActor(req);
    return this.service.evaluateCreatorEligibility(actor);
  }

  switchPlugMode(req: NestExecutionRequest<PlugActor>, body: { mode: PlugMode }) {
    const actor = assertRequestActor(req);
    return this.service.setSelectedPlugMode(actor, body.mode);
  }

  getCreatorOverview(req: NestExecutionRequest<PlugActor>) {
    const actor = assertRequestActor(req);
    return this.service.getCreatorOverview(actor);
  }

  scheduleLive(
    req: NestExecutionRequest<PlugActor>,
    body: { title: string; category: string; scheduledAtEpochMs: number; description?: string },
  ) {
    const actor = assertRequestActor(req);
    return this.service.scheduleLiveBroadcast(actor, body);
  }

  listUpcomingLives() {
    return { scheduled: this.service.listUpcomingBroadcasts() };
  }

  startBroadcast(
    req: NestExecutionRequest<PlugActor>,
    body: { title: string; category: string; isChatEnabled?: boolean },
  ) {
    const actor = assertRequestActor(req);
    return this.service.startCreatorBroadcast(actor, body);
  }

  moderateBroadcastAudience(
    req: NestExecutionRequest<PlugActor>,
    broadcastId: string,
    body: { isChatEnabled?: boolean; kickUserId?: string },
  ) {
    const actor = assertRequestActor(req);
    return this.service.moderateRoomAudience(actor, broadcastId, body);
  }

  sendSupportLivePrototype(
    req: NestExecutionRequest<PlugActor>,
    body: {
      broadcastId: string;
      amountZmw?: number;
      paymentRail?: string;
      confirmedByUser: boolean;
      supporterNickname?: string;
      pin?: string;
    },
  ) {
    const actor = assertRequestActor(req);
    return this.service.submitSupportLivePrototype(actor, body);
  }
}

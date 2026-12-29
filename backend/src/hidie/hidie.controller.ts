import { type NestExecutionContext, type NestExecutionRequest } from '../common/nestjs-runtime.ts';
import {
  HidieAccessGuard,
  RouteCapability,
  assertRegisteredKonvaUser,
} from './hidie-access.guard.ts';
import { HidieService } from './hidie.service.ts';
import type {
  ApprovalStatus,
  KonvaRequestActor,
  SendWhatsAppMessageInput,
  SubmitHidieMessageInput,
} from './hidie.types.ts';

function runGuard(
  capability: RouteCapability,
  req: NestExecutionRequest<KonvaRequestActor>,
  handlerName: string,
): KonvaRequestActor {
  const guard = new HidieAccessGuard(capability);
  const ctx: NestExecutionContext = {
    getHandlerName: () => handlerName,
    getClassName: () => 'HidieController',
    switchToHttp: () => ({
      getRequest: <T = NestExecutionRequest>() => req as unknown as T,
    }),
  };
  guard.canActivate(ctx);
  return assertRegisteredKonvaUser(req.actor, capability);
}

/**
 * NestJS @Controller('api/v1') enforcing Guest vs Registered and WhatsApp single-send rules
 * via HidieAccessGuard across all public, HIDIE, comment, chat, notification, and profile routes.
 */
export class HidieController {
  private readonly service: HidieService;

  constructor(service: HidieService) {
    this.service = service;
  }

  // Guest allowed: Read publicly accessible feed posts (no comments included)
  getPublicPosts(req: NestExecutionRequest<KonvaRequestActor>) {
    runGuard(RouteCapability.PUBLIC_FEED_READ, req, 'getPublicPosts');
    return { posts: this.service.listPublicFeedPosts() };
  }

  // Guest allowed: Submit HIDIE messages (autoSendAuthorized remains false)
  submitHidieMessage(
    req: NestExecutionRequest<KonvaRequestActor>,
    body: SubmitHidieMessageInput,
  ) {
    const actor = runGuard(RouteCapability.HIDIE_MESSAGE_SUBMIT, req, 'submitHidieMessage');
    return this.service.submitHidieMessage(actor, body);
  }

  // Guest allowed: Access secure message tracking page & individually authorized WhatsApp response
  getTrackingPage(req: NestExecutionRequest<KonvaRequestActor>, trackingToken: string) {
    const actor = runGuard(RouteCapability.HIDIE_TRACKING_PAGE_READ, req, 'getTrackingPage');
    return this.service.getTrackingPage(actor, trackingToken);
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  getPostComments(req: NestExecutionRequest<KonvaRequestActor>, postId: string) {
    runGuard(RouteCapability.COMMENTS_READ, req, 'getPostComments');
    return { postId, comments: this.service.getPostComments(postId) };
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  createPostComment(
    req: NestExecutionRequest<KonvaRequestActor>,
    postId: string,
    body: { body: string; isAnonymous?: boolean },
  ) {
    const actor = runGuard(RouteCapability.COMMENTS_WRITE, req, 'createPostComment');
    return this.service.addPostComment(actor, postId, body.body, Boolean(body.isAnonymous));
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  createShareLink(
    req: NestExecutionRequest<KonvaRequestActor>,
    body: { title: string },
  ) {
    const actor = runGuard(RouteCapability.HIDIE_LINK_MANAGE, req, 'createShareLink');
    return this.service.createShareLink(actor, body.title);
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  getHidieInbox(req: NestExecutionRequest<KonvaRequestActor>) {
    const actor = runGuard(RouteCapability.HIDIE_INBOX_ACCESS, req, 'getHidieInbox');
    return { messages: this.service.getInboxForUser(actor) };
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  getHidieApprovals(req: NestExecutionRequest<KonvaRequestActor>) {
    const actor = runGuard(RouteCapability.HIDIE_APPROVALS_MONITOR, req, 'getHidieApprovals');
    return { approvals: this.service.getApprovalsForUser(actor) };
  }

  // Registered user ONLY
  moderateHidieMessage(
    req: NestExecutionRequest<KonvaRequestActor>,
    messageId: string,
    body: { approvalStatus: ApprovalStatus },
  ) {
    const actor = runGuard(RouteCapability.HIDIE_MODERATE_AND_RESPOND, req, 'moderateHidieMessage');
    return this.service.moderateMessage(actor, messageId, body.approvalStatus);
  }

  // Registered user ONLY
  respondToHidieMessage(
    req: NestExecutionRequest<KonvaRequestActor>,
    messageId: string,
    body: { responseText: string; authorizeForTrackingPage?: boolean },
  ) {
    const actor = runGuard(RouteCapability.HIDIE_MODERATE_AND_RESPOND, req, 'respondToHidieMessage');
    return this.service.respondToMessage(
      actor,
      messageId,
      body.responseText,
      body.authorizeForTrackingPage ?? true,
    );
  }

  // Registered user ONLY (authorized participant or post owner) — Explicit "Send Message Through WhatsApp"
  sendMessageThroughWhatsApp(
    req: NestExecutionRequest<KonvaRequestActor>,
    body: SendWhatsAppMessageInput,
  ) {
    const actor = runGuard(RouteCapability.WHATSAPP_EXPLICIT_DISPATCH, req, 'sendMessageThroughWhatsApp');
    return this.service.sendMessageThroughWhatsApp(actor, body);
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  getRegisteredConversations(req: NestExecutionRequest<KonvaRequestActor>) {
    const actor = runGuard(
      RouteCapability.REGISTERED_CONVERSATIONS_ACCESS,
      req,
      'getRegisteredConversations',
    );
    return { conversations: this.service.listConversationsForUser(actor) };
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  getPrivateProfile(req: NestExecutionRequest<KonvaRequestActor>, userId: string) {
    const actor = runGuard(RouteCapability.PRIVATE_PROFILE_ACCESS, req, 'getPrivateProfile');
    return this.service.getPrivateProfile(actor, userId);
  }

  // Registered user ONLY — Guests receive 403 Forbidden
  getPushNotifications(req: NestExecutionRequest<KonvaRequestActor>) {
    const actor = runGuard(RouteCapability.PUSH_NOTIFICATIONS_ACCESS, req, 'getPushNotifications');
    return { notifications: this.service.getNotificationsForUser(actor) };
  }
}

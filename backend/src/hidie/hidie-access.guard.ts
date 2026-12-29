import {
  ForbiddenException,
  UnauthorizedException,
  type NestCanActivate,
  type NestExecutionContext,
} from '../common/nestjs-runtime.ts';
import { SessionRole, type KonvaRequestActor } from './hidie.types.ts';

export const RouteCapability = {
  PUBLIC_FEED_READ: 'PUBLIC_FEED_READ',
  HIDIE_MESSAGE_SUBMIT: 'HIDIE_MESSAGE_SUBMIT',
  HIDIE_TRACKING_PAGE_READ: 'HIDIE_TRACKING_PAGE_READ',
  COMMENTS_READ: 'COMMENTS_READ',
  COMMENTS_WRITE: 'COMMENTS_WRITE',
  HIDIE_INBOX_ACCESS: 'HIDIE_INBOX_ACCESS',
  HIDIE_APPROVALS_MONITOR: 'HIDIE_APPROVALS_MONITOR',
  REGISTERED_CONVERSATIONS_ACCESS: 'REGISTERED_CONVERSATIONS_ACCESS',
  PRIVATE_PROFILE_ACCESS: 'PRIVATE_PROFILE_ACCESS',
  PUSH_NOTIFICATIONS_ACCESS: 'PUSH_NOTIFICATIONS_ACCESS',
  WHATSAPP_EXPLICIT_DISPATCH: 'WHATSAPP_EXPLICIT_DISPATCH',
  HIDIE_LINK_MANAGE: 'HIDIE_LINK_MANAGE',
  HIDIE_MODERATE_AND_RESPOND: 'HIDIE_MODERATE_AND_RESPOND',
} as const;
export type RouteCapability = (typeof RouteCapability)[keyof typeof RouteCapability];

const GUEST_ALLOWED_CAPABILITIES = new Set<RouteCapability>([
  RouteCapability.PUBLIC_FEED_READ,
  RouteCapability.HIDIE_MESSAGE_SUBMIT,
  RouteCapability.HIDIE_TRACKING_PAGE_READ,
]);

export function assertRegisteredKonvaUser(
  actor: KonvaRequestActor | undefined,
  capability: RouteCapability,
): KonvaRequestActor {
  if (!actor || !actor.userId || !actor.userId.trim()) {
    throw new UnauthorizedException('Authentication is required for this endpoint.');
  }
  if (actor.isBanned) {
    throw new ForbiddenException('Account is banned from KONVA operations.', 'ACCOUNT_BANNED');
  }
  if (actor.role === SessionRole.HIDIE_WHATSAPP_GUEST && !GUEST_ALLOWED_CAPABILITIES.has(capability)) {
    throw new ForbiddenException(
      `WhatsApp-only HIDIE guests cannot perform '${capability}'. Registered KONVA account required.`,
      'GUEST_ACCESS_DENIED',
    );
  }
  return actor;
}

/**
 * NestJS Guard enforcing Registered KONVA User vs HIDIE WhatsApp Guest restrictions
 * at the HTTP / RPC layer so hiding UI in Android alone is never relied upon.
 */
export class HidieAccessGuard implements NestCanActivate {
  private readonly requiredCapability: RouteCapability;

  constructor(requiredCapability: RouteCapability) {
    this.requiredCapability = requiredCapability;
  }

  canActivate(context: NestExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ actor?: KonvaRequestActor }>();
    assertRegisteredKonvaUser(req.actor, this.requiredCapability);
    return true;
  }
}

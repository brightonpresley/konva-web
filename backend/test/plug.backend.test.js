import test from 'node:test';
import assert from 'node:assert/strict';
import { createHidieAppModule } from '../src/app.module.ts';
import { ForbiddenException, BadRequestException } from '../src/common/nestjs-runtime.ts';
import { SessionRole } from '../src/hidie/hidie.types.ts';
import { AccountStanding, PlugMode } from '../src/plug/plug.types.ts';

const VIEWER_ACTOR = {
  userId: 'viewer_1',
  handle: '@ordinary_viewer',
  role: SessionRole.REGISTERED_USER,
  isAgeVerified18Plus: true,
  isCreatorRegistered: false,
  isCreatorApproved: false,
  broadcastingPermitted: false,
  accountStanding: AccountStanding.ACTIVE,
};

const UNAPPROVED_CREATOR_ACTOR = {
  userId: 'creator_pending_1',
  handle: '@pending_creator',
  role: SessionRole.REGISTERED_USER,
  isAgeVerified18Plus: true,
  isCreatorRegistered: true,
  isCreatorApproved: false,
  broadcastingPermitted: false,
  accountStanding: AccountStanding.ACTIVE,
};

const APPROVED_CREATOR_ACTOR = {
  userId: 'creator_ok_1',
  handle: '@lusaka_studio',
  role: SessionRole.REGISTERED_USER,
  isAgeVerified18Plus: true,
  isCreatorRegistered: true,
  isCreatorApproved: true,
  broadcastingPermitted: true,
  accountStanding: AccountStanding.ACTIVE,
};

test('Viewer Mode simple onboarding stores separate nickname and blocks underage', () => {
  const { plugController } = createHidieAppModule();

  assert.throws(
    () =>
      plugController.onboardViewer(
        { actor: VIEWER_ACTOR },
        { nickname: 'TeenViewer', calculatedAgeYears: 17, confirmed18PlusCheckbox: true },
      ),
    ForbiddenException,
  );

  const profile = plugController.onboardViewer(
    { actor: VIEWER_ACTOR },
    { nickname: 'NightOwlZM', calculatedAgeYears: 24, confirmed18PlusCheckbox: true },
  );
  assert.equal(profile.nickname, 'NightOwlZM');
  assert.equal(profile.isAgeVerified18Plus, true);
  assert.equal(profile.selectedMode, PlugMode.VIEWER);
  assert.notEqual(profile.nickname, VIEWER_ACTOR.handle);
});

test('Creator Mode eligibility is strictly enforced on NestJS backend', () => {
  const { plugController, plugService } = createHidieAppModule();

  // Ordinary viewer cannot switch to Creator Mode, schedule, start live, or read creator overview
  assert.throws(
    () => plugController.switchPlugMode({ actor: VIEWER_ACTOR }, { mode: PlugMode.CREATOR }),
    ForbiddenException,
  );
  assert.throws(() => plugController.getCreatorOverview({ actor: VIEWER_ACTOR }), ForbiddenException);
  assert.throws(
    () =>
      plugController.scheduleLive(
        { actor: VIEWER_ACTOR },
        { title: 'Unauthorized Stream', category: 'Music & DJ', scheduledAtEpochMs: Date.now() + 3600000 },
      ),
    ForbiddenException,
  );

  // Registered but unapproved creator is still blocked
  assert.throws(
    () => plugController.switchPlugMode({ actor: UNAPPROVED_CREATOR_ACTOR }, { mode: PlugMode.CREATOR }),
    ForbiddenException,
  );

  // Approved eligible creator succeeds
  plugService.registerCreatorAccount({
    creatorUserId: APPROVED_CREATOR_ACTOR.userId,
    creatorHandle: APPROVED_CREATOR_ACTOR.handle,
    title: 'Lusaka Studio',
    category: 'Music & DJ',
    bio: 'Live DJ sessions',
    isCreatorApproved: true,
    broadcastingPermitted: true,
    accountStanding: AccountStanding.ACTIVE,
    followerCount: 120,
    withdrawableNetNgwee: 9000,
  });

  const switched = plugController.switchPlugMode(
    { actor: APPROVED_CREATOR_ACTOR },
    { mode: PlugMode.CREATOR },
  );
  assert.equal(switched.mode, PlugMode.CREATOR);

  const scheduled = plugController.scheduleLive(
    { actor: APPROVED_CREATOR_ACTOR },
    {
      title: 'Friday Midnight Set',
      category: 'Music & DJ',
      scheduledAtEpochMs: Date.now() + 7200000,
      description: 'Live vinyl mix',
    },
  );
  assert.equal(scheduled.title, 'Friday Midnight Set');
  assert.equal(plugController.listUpcomingLives().scheduled.length, 1);

  // Suspended standing loses Creator Mode access immediately
  const suspended = {
    ...APPROVED_CREATOR_ACTOR,
    accountStanding: AccountStanding.SUSPENDED,
  };
  plugService.registerCreatorAccount({
    creatorUserId: APPROVED_CREATOR_ACTOR.userId,
    creatorHandle: APPROVED_CREATOR_ACTOR.handle,
    title: 'Lusaka Studio',
    category: 'Music & DJ',
    bio: 'Live DJ sessions',
    isCreatorApproved: true,
    broadcastingPermitted: true,
    accountStanding: AccountStanding.SUSPENDED,
    followerCount: 120,
    withdrawableNetNgwee: 9000,
  });
  assert.throws(() => plugController.getCreatorOverview({ actor: suspended }), ForbiddenException);
});

test('Support Live prototype executes K20 ZMW Mobile Money TEST transaction without crediting withdrawable balance', () => {
  const { plugController, plugService } = createHidieAppModule();

  plugService.registerCreatorAccount({
    creatorUserId: APPROVED_CREATOR_ACTOR.userId,
    creatorHandle: APPROVED_CREATOR_ACTOR.handle,
    title: 'Lusaka Studio',
    category: 'Music & DJ',
    bio: 'Live DJ sessions',
    isCreatorApproved: true,
    broadcastingPermitted: true,
    accountStanding: AccountStanding.ACTIVE,
    followerCount: 45,
    withdrawableNetNgwee: 5000,
  });

  const room = plugController.startBroadcast(
    { actor: APPROVED_CREATOR_ACTOR },
    { title: 'Sunset Session', category: 'Music & DJ', isChatEnabled: true },
  );

  // Rejects PIN capture, wrong amount, or unconfirmed calls
  assert.throws(
    () =>
      plugController.sendSupportLivePrototype(
        { actor: VIEWER_ACTOR },
        { broadcastId: room.broadcastId, confirmedByUser: true, pin: '1234' },
      ),
    BadRequestException,
  );
  assert.throws(
    () =>
      plugController.sendSupportLivePrototype(
        { actor: VIEWER_ACTOR },
        { broadcastId: room.broadcastId, amountZmw: 100, confirmedByUser: true },
      ),
    BadRequestException,
  );

  const tx = plugController.sendSupportLivePrototype(
    { actor: VIEWER_ACTOR },
    {
      broadcastId: room.broadcastId,
      amountZmw: 20,
      paymentRail: 'MOBILE_MONEY',
      confirmedByUser: true,
      supporterNickname: 'NightOwlZM',
    },
  );
  assert.equal(tx.amountZmw, 20);
  assert.equal(tx.currency, 'ZMW');
  assert.equal(tx.paymentRail, 'MOBILE_MONEY');
  assert.equal(tx.isTestTransaction, true);
  assert.equal(tx.withdrawable, false);

  const overview = plugController.getCreatorOverview({ actor: APPROVED_CREATOR_ACTOR });
  assert.equal(overview.supportActivityCount, 1);
  assert.equal(overview.withdrawableNetNgwee, 5000); // Unchanged!
});

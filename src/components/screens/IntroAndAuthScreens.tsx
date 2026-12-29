import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {
  AppScreen,
  KonvaUser,
  ProfileVisibilityMode,
  RegistrationStep,
} from '../../types/konva';
import { KONVA_COUNTRIES } from '../../lib/countries';
import {
  analyzeLoginIdentifier,
  computeExactAgeYears,
  DetectedLoginIdentifierType,
  evaluatePasswordStrength,
  isValidE164PhoneNumber,
  isValidEmailAddress,
  nextId,
} from '../../lib/domain';
import { KonvaLegalDocType } from '../../lib/legal';
import { useKonvaStore } from '../../state/KonvaStore';
import {
  KonvaLogoMark,
  KonvaPrimaryButton,
  KonvaSecondaryButton,
  KonvaTextField,
} from '../ui/KonvaPrimitives';

export function PrestechOpeningView() {
  const { navigateScreen } = useKonvaStore();

  useEffect(() => {
    const timer = window.setTimeout(() => navigateScreen(AppScreen.SPLASH), 1900);
    return () => window.clearTimeout(timer);
  }, [navigateScreen]);

  return (
    <div
      className="relative min-h-screen w-full bg-black flex flex-col items-center justify-between px-6 py-12 overflow-hidden cursor-pointer"
      onClick={() => navigateScreen(AppScreen.SPLASH)}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(212,175,55,0.16), rgba(158,118,31,0.05) 35%, transparent 65%)',
        }}
      />
      <div />
      <div className="relative flex flex-col items-center gap-6 animate-konva-fade-up">
        <img
          src="/assets/images/img_prestech_logo.png"
          alt="Prestech Innovation corporate logo"
          referrerPolicy="no-referrer"
          className="w-64 sm:w-80 h-auto object-contain"
        />
        <div
          className="w-20 h-[2px] rounded-full"
          style={{
            background: 'linear-gradient(90deg, transparent, #F6D87E, #D4AF37, transparent)',
          }}
        />
      </div>
      <div className="relative text-center">
        <p className="text-xs font-semibold tracking-[0.22em] text-[#F6D87E]">
          POWERED BY PRESTECH INNOVATION
        </p>
      </div>
    </div>
  );
}

export function KonvaSplashView() {
  const { state, navigateScreen } = useKonvaStore();
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const target = state.hasCompletedOnboarding ? AppScreen.LANDING : AppScreen.ONBOARDING;
    const step = window.setInterval(() => {
      setProgress((p) => Math.min(100, p + 8));
    }, 150);
    const done = window.setTimeout(() => navigateScreen(target), 2200);
    return () => {
      window.clearInterval(step);
      window.clearTimeout(done);
    };
  }, [navigateScreen, state.hasCompletedOnboarding]);

  return (
    <div
      className="relative min-h-screen w-full bg-[#050612] flex flex-col items-center justify-between px-6 py-12 overflow-hidden cursor-pointer"
      onClick={() => navigateScreen(state.hasCompletedOnboarding ? AppScreen.LANDING : AppScreen.ONBOARDING)}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 46%, rgba(11,16,38,0.85), rgba(133,0,255,0.12) 45%, transparent 72%)',
        }}
      />
      <div />
      <div className="relative flex flex-col items-center">
        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 w-full h-full animate-konva-spin-reverse"
            aria-hidden="true"
          >
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="rgba(133,0,255,0.35)"
              strokeWidth="1"
              strokeDasharray="10 14"
            />
          </svg>
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 w-full h-full animate-konva-spin"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="konvaOrbital" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8500FF" stopOpacity="0.1" />
                <stop offset="55%" stopColor="#F000D8" />
                <stop offset="100%" stopColor="#00CFFF" />
              </linearGradient>
            </defs>
            <circle
              cx="100"
              cy="100"
              r="74"
              fill="none"
              stroke="rgba(44,50,75,0.45)"
              strokeWidth="1.25"
            />
            <path
              d="M 100 26 A 74 74 0 1 1 28 118"
              fill="none"
              stroke="url(#konvaOrbital)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="28" cy="118" r="4" fill="#00CFFF" />
          </svg>
          <KonvaLogoMark size={92} className="animate-konva-pulse" />
        </div>

        <h1 className="font-display font-bold text-4xl text-white tracking-tight mt-4">
          KONVA
        </h1>
        <p className="text-sm text-[#00CFFF] mt-1">
          Private Social &amp; Creator Network
        </p>

        <div className="w-52 h-1 rounded-full bg-[#171B2A] overflow-hidden mt-8">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#F000D8] via-[#8500FF] to-[#00CFFF] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-[#B5BACB] mt-3">Initializing KONVA…</p>
      </div>
      <p className="relative text-xs text-[#949AB0]">Operated by Prestech</p>
    </div>
  );
}

function AuthBackdropShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen w-full bg-[#050612] overflow-hidden">
      <img
        src="/assets/images/bg_konva_auth_portrait.png"
        alt="KONVA community members under neon studio lighting"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center lg:object-left opacity-80"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050612] via-[#050612]/65 to-[#050612]/35 lg:bg-gradient-to-r lg:from-[#050612]/25 lg:via-[#050612]/65 lg:to-[#050612]" />
      <div className="relative z-10 min-h-screen max-w-6xl mx-auto px-5 py-6 flex flex-col justify-between lg:px-10 lg:py-8">
        <div className="flex items-center gap-2.5 self-start px-3 py-1.5 rounded-full bg-[#050612]/55 backdrop-blur-md border border-white/10">
          <KonvaLogoMark size={34} />
          <span className="font-display font-bold text-lg text-white">KONVA</span>
        </div>
        <div className="flex-1 flex flex-col justify-end lg:justify-center lg:items-end py-6">
          {children}
        </div>
      </div>
    </div>
  );
}

const ONBOARDING_SLIDES = [
  {
    title: 'Welcome to KONVA',
    desc: 'Connect, share moments, and join live creator rooms in a sleek, privacy-first network.',
    badge: 'KONVA',
    accent: '#00CFFF',
    icon: Globe,
  },
  {
    title: 'Create & Connect',
    desc: 'Join with your email, @username, or phone number and share posts or 24h stories with your circle.',
    badge: 'CONNECT',
    accent: '#8500FF',
    icon: UserPlus,
  },
  {
    title: 'Anonymous Mode & 12h Chat',
    desc: 'Post or chat anonymously whenever you choose. Private conversations clear automatically after 12 hours.',
    badge: 'PRIVACY',
    accent: '#F000D8',
    icon: Lock,
  },
  {
    title: 'Plug · 18+ Creator Space',
    desc: 'Unlock exclusive drops and live broadcasts in Plug, restricted to verified 18+ members.',
    badge: 'PLUG 18+',
    accent: '#C8A44D',
    icon: ShieldCheck,
  },
];

export function KonvaOnboardingView() {
  const { setState } = useKonvaStore();
  const [step, setStep] = useState(0);
  const slide = ONBOARDING_SLIDES[step];
  const Icon = slide.icon;

  const finish = () =>
    setState((prev) => ({
      ...prev,
      hasCompletedOnboarding: true,
      currentScreen: AppScreen.LANDING,
    }));

  return (
    <AuthBackdropShell>
      <div className="w-full max-w-md rounded-2xl bg-[#0B1026]/88 backdrop-blur-xl border border-white/15 p-6 text-white animate-konva-fade-up">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-[#00CFFF] tabular-nums">
            Step {step + 1} of {ONBOARDING_SLIDES.length}
          </span>
          <button
            type="button"
            onClick={finish}
            className="text-xs font-semibold text-[#00CFFF] hover:underline cursor-pointer min-h-[36px] px-2"
          >
            Skip
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center border"
            style={{
              backgroundColor: `${slide.accent}24`,
              borderColor: `${slide.accent}80`,
              color: slide.accent,
            }}
          >
            <Icon className="w-6 h-6" />
          </div>
          <span className="text-xs font-semibold tracking-wider" style={{ color: slide.accent }}>
            {slide.badge}
          </span>
        </div>

        <h2 className="font-display font-bold text-2xl text-white text-balance">
          {slide.title}
        </h2>
        <p className="text-sm text-[#B5BACB] leading-relaxed mt-2">{slide.desc}</p>

        <div className="flex items-center justify-center gap-2 my-6">
          {ONBOARDING_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setStep(i)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                i === step
                  ? 'w-7 bg-gradient-to-r from-[#F000D8] via-[#8500FF] to-[#00CFFF]'
                  : 'w-2 bg-white/25'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {step > 0 && (
            <KonvaSecondaryButton onClick={() => setStep((s) => s - 1)}>
              Back
            </KonvaSecondaryButton>
          )}
          <KonvaPrimaryButton
            className="flex-1"
            onClick={() => (step === ONBOARDING_SLIDES.length - 1 ? finish() : setStep((s) => s + 1))}
          >
            {step === ONBOARDING_SLIDES.length - 1 ? 'Get Started' : 'Continue'}
          </KonvaPrimaryButton>
        </div>
      </div>
    </AuthBackdropShell>
  );
}

export function KonvaLandingView({
  onOpenLegal,
  onOpenGuestDialog,
}: {
  onOpenLegal: (doc: KonvaLegalDocType) => void;
  onOpenGuestDialog: () => void;
}) {
  const { navigateScreen, signInDemoOrResolved, state, updateSettings } = useKonvaStore();

  const handleQuickDemoGoogle = () => {
    signInDemoOrResolved({
      id: 'u_google_member',
      displayName: 'Jordan Mwansa',
      username: '@jordan.m',
      emailOrPhone: 'jordan@konva.app',
      countryIso: 'ZM',
      countryDialCode: '+260',
      bio: 'Connected with KONVA web.',
      location: 'Lusaka, Zambia',
      websiteUrl: '',
      avatarUri: '/assets/images/discover_social_gold_1796128699844.jpg',
      profileMode: ProfileVisibilityMode.OPEN,
      profileThemeId: 'KONVA_NEON',
      subscriberPriceZmw: 30,
      isOnline: true,
      isAgeVerified18Plus: false,
      isSuspendedOrBanned: false,
      authMethod: 'Google',
      dobFormatted: '12/04/98',
      isCreatorAccount: false,
    });
  };

  return (
    <AuthBackdropShell>
      <div className="w-full max-w-md flex flex-col gap-4">
        <div className="rounded-2xl bg-[#0B1026]/88 backdrop-blur-xl border border-white/15 p-6 text-white text-center animate-konva-fade-up">
          <h1 className="font-display font-bold text-2xl text-white">Welcome to KONVA</h1>
          <p className="text-sm text-[#B5BACB] mt-1.5 mb-5">
            Log in or sign up to connect with your circle.
          </p>

          <div className="flex flex-col gap-2.5">
            <KonvaPrimaryButton
              className="w-full"
              onClick={() => navigateScreen(AppScreen.REGISTRATION)}
            >
              Create Account
            </KonvaPrimaryButton>
            <KonvaSecondaryButton
              accentCyan
              className="w-full"
              onClick={() => navigateScreen(AppScreen.LOGIN)}
            >
              Log In
            </KonvaSecondaryButton>

            <div className="flex items-center gap-3 my-1.5">
              <div className="flex-1 h-px bg-white/15" />
              <span className="text-xs text-[#949AB0]">or</span>
              <div className="flex-1 h-px bg-white/15" />
            </div>

            <KonvaSecondaryButton className="w-full" onClick={handleQuickDemoGoogle}>
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </KonvaSecondaryButton>

            <KonvaSecondaryButton accentCyan className="w-full" onClick={onOpenGuestDialog}>
              Continue as HIDIE WhatsApp Guest
            </KonvaSecondaryButton>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-5 text-xs text-[#00CFFF]">
            {(
              [
                ['TERMS', 'Terms'],
                ['PRIVACY', 'Privacy'],
                ['REFUND', 'Refunds'],
                ['COOKIE_STORAGE', 'Cookies'],
                ['BUSINESS_DETAILS', 'Business Info'],
              ] as [KonvaLegalDocType, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onOpenLegal(key)}
                className="hover:underline cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {!state.settings.hasRespondedToStorageConsent && (
          <div className="rounded-xl bg-[#0B1026]/92 border border-white/15 p-4 text-xs text-[#B5BACB]">
            <p className="font-semibold text-white mb-1">Storage &amp; Telemetry Preferences</p>
            <p className="leading-relaxed mb-3">
              KONVA uses essential local storage to keep your session active. Optional diagnostics stay off unless you opt in.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSettings((s) => ({
                    ...s,
                    hasRespondedToStorageConsent: true,
                    optionalAnalyticsConsent: false,
                  }))
                }
                className="flex-1 py-2 rounded-lg border border-white/20 text-white font-medium hover:bg-white/10 cursor-pointer"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSettings((s) => ({
                    ...s,
                    hasRespondedToStorageConsent: true,
                    optionalAnalyticsConsent: true,
                  }))
                }
                className="flex-1 py-2 rounded-lg bg-[#00CFFF] text-[#050612] font-semibold hover:brightness-110 cursor-pointer"
              >
                Accept Optional
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthBackdropShell>
  );
}

export function KonvaLoginView() {
  const { navigateScreen, signInDemoOrResolved, state, showToast } = useKonvaStore();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'LOGIN' | 'RECOVERY'>('LOGIN');
  const [recoverySent, setRecoverySent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analysis = analyzeLoginIdentifier(identifier);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!analysis.isValid) {
      setError('Enter a valid username, email address, or international phone number.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter your password.');
      return;
    }
    setError(null);
    const existing = state.registeredUsers.find(
      (u) =>
        u.emailOrPhone.toLowerCase() === analysis.normalizedValue.toLowerCase() ||
        u.username.toLowerCase() === analysis.normalizedValue.toLowerCase(),
    );
    signInDemoOrResolved(
      existing ?? {
        id: nextId('u'),
        displayName:
          analysis.type === DetectedLoginIdentifierType.USERNAME
            ? analysis.normalizedValue.replace('@', '')
            : identifier.split('@')[0] || 'KONVA Member',
        username:
          analysis.type === DetectedLoginIdentifierType.USERNAME
            ? analysis.normalizedValue
            : `@${(identifier.split('@')[0] || 'member').replace(/[^a-zA-Z0-9_.]/g, '')}`,
        emailOrPhone: analysis.normalizedValue,
        countryIso: 'ZM',
        countryDialCode: '+260',
        bio: '',
        location: '',
        websiteUrl: '',
        profileMode: ProfileVisibilityMode.OPEN,
        profileThemeId: 'KONVA_NEON',
        subscriberPriceZmw: 30,
        isOnline: true,
        isAgeVerified18Plus: false,
        isSuspendedOrBanned: false,
        authMethod: 'Password',
        dobFormatted: '',
        isCreatorAccount: false,
      },
    );
  };

  return (
    <AuthBackdropShell>
      <div className="w-full max-w-md rounded-2xl bg-[#0B1026]/90 backdrop-blur-xl border border-white/15 p-6 text-white animate-konva-fade-up">
        <button
          type="button"
          onClick={() => (mode === 'RECOVERY' ? setMode('LOGIN') : navigateScreen(AppScreen.LANDING))}
          className="inline-flex items-center gap-1.5 text-xs text-[#B5BACB] hover:text-white mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {mode === 'RECOVERY' ? (
          <div className="flex flex-col gap-4">
            <h2 className="font-display font-bold text-2xl">Reset Password</h2>
            <p className="text-sm text-[#B5BACB]">
              Recover your KONVA account with your verified email, @handle, or phone number.
            </p>
            <KonvaTextField
              label="Account identifier"
              value={identifier}
              onChange={setIdentifier}
              placeholder="you@konva.app or +260..."
            />
            {recoverySent ? (
              <div className="p-3.5 rounded-xl bg-[#082E2B] border border-[#00E5A3]/40 text-xs text-[#00E5A3] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Verification code dispatched for {identifier || 'your account'}.
              </div>
            ) : null}
            <KonvaPrimaryButton
              className="w-full"
              onClick={() => {
                if (!analysis.isValid) {
                  showToast('Enter a valid email, @handle, or phone number.');
                  return;
                }
                setRecoverySent(true);
                showToast(`Reset code sent to ${analysis.normalizedValue}.`);
              }}
            >
              Send Verification Code
            </KonvaPrimaryButton>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <h2 className="font-display font-bold text-2xl">Welcome Back</h2>
              <p className="text-sm text-[#B5BACB] mt-1">
                Log in with email, @username, or phone.
              </p>
            </div>

            <KonvaTextField
              label="Account identifier"
              value={identifier}
              onChange={(v) => {
                setIdentifier(v);
                setError(null);
              }}
              placeholder="Email, username or phone number"
              hint={
                analysis.type === DetectedLoginIdentifierType.EMAIL
                  ? 'Detected: Email address'
                  : analysis.type === DetectedLoginIdentifierType.USERNAME
                    ? 'Detected: Username'
                    : analysis.type === DetectedLoginIdentifierType.PHONE
                      ? `Detected: International phone (${analysis.normalizedValue})`
                      : undefined
              }
            />

            <KonvaTextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(v) => {
                setPassword(v);
                setError(null);
              }}
              placeholder="Password"
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-2 text-[#949AB0] hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            {error && <p className="text-xs text-[#FF3B6B] font-medium">{error}</p>}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMode('RECOVERY')}
                className="text-xs font-medium text-[#00CFFF] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <KonvaPrimaryButton type="submit" className="w-full">
              Log In
            </KonvaPrimaryButton>

            <p className="text-xs text-center text-[#B5BACB] mt-1">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => navigateScreen(AppScreen.REGISTRATION)}
                className="text-[#00CFFF] font-semibold hover:underline cursor-pointer"
              >
                Create Account
              </button>
            </p>
          </form>
        )}
      </div>
    </AuthBackdropShell>
  );
}

export function KonvaRegistrationView() {
  const { navigateScreen, signInDemoOrResolved } = useKonvaStore();
  const [step, setStep] = useState<RegistrationStep>(RegistrationStep.DETAILS);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+260');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('1999-05-14');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [guardianAccepted, setGuardianAccepted] = useState(false);
  const [otp, setOtp] = useState('');
  const [emailConfirmed, setEmailConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = evaluatePasswordStrength(password);
  const [y, m, d] = dob.split('-').map(Number);
  const age = y && m && d ? computeExactAgeYears(y, m, d) : null;
  const requiresGuardian = age !== null && age >= 13 && age < 18;

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return setError('Please enter your full name.');
    if (username.replace(/^@/, '').trim().length < 3)
      return setError('Username must be at least 3 valid characters.');
    if (!isValidEmailAddress(email)) return setError('Please enter a valid email address.');
    const e164 = `${dialCode}${phone.replace(/\D/g, '').replace(/^0+/, '')}`;
    if (!isValidE164PhoneNumber(e164)) return setError('Enter a valid international phone number.');
    if (age === null) return setError('Enter a valid date of birth.');
    if (age < 13) return setError('You must be at least 13 years old to create an account.');
    if (requiresGuardian && !guardianAccepted)
      return setError('Parent or legal guardian consent is required for ages 13–17.');
    if (!strength.isValid) return setError(strength.errorMessage);
    if (password !== confirmPassword) return setError('Passwords do not match.');
    if (!termsAccepted) return setError('Please accept the Terms & Conditions to continue.');
    setError(null);
    setStep(RegistrationStep.VERIFICATION);
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.replace(/\D/g, '').length !== 6) {
      return setError('Enter all 6 digits of your verification code.');
    }
    if (!emailConfirmed) {
      return setError('Confirm your email verification to finish setup.');
    }
    const cleanHandle = username.trim().startsWith('@')
      ? username.trim()
      : `@${username.trim()}`;
    signInDemoOrResolved({
      id: nextId('u'),
      displayName: displayName.trim(),
      username: cleanHandle,
      emailOrPhone: email.trim().toLowerCase(),
      countryIso: KONVA_COUNTRIES.find((c) => c.dialCode === dialCode)?.isoCode ?? 'ZM',
      countryDialCode: dialCode,
      bio: '',
      location: '',
      websiteUrl: '',
      profileMode: ProfileVisibilityMode.OPEN,
      profileThemeId: 'KONVA_NEON',
      subscriberPriceZmw: 30,
      isOnline: true,
      isAgeVerified18Plus: (age ?? 0) >= 18,
      isSuspendedOrBanned: false,
      authMethod: 'Password',
      dobFormatted: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${String(y).slice(-2)}`,
      isCreatorAccount: false,
    });
  };

  return (
    <AuthBackdropShell>
      <div className="w-full max-w-md max-h-[84vh] overflow-y-auto rounded-2xl bg-[#0B1026]/92 backdrop-blur-xl border border-white/15 p-6 text-white animate-konva-fade-up">
        <button
          type="button"
          onClick={() =>
            step === RegistrationStep.VERIFICATION
              ? setStep(RegistrationStep.DETAILS)
              : navigateScreen(AppScreen.LANDING)
          }
          className="inline-flex items-center gap-1.5 text-xs text-[#B5BACB] hover:text-white mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {step === RegistrationStep.DETAILS ? (
          <form onSubmit={handleStep1} className="flex flex-col gap-3">
            <div>
              <h2 className="font-display font-bold text-2xl">Join Konva</h2>
              <p className="text-xs text-[#B5BACB] mt-1">
                Create your account to connect, share, and go live.
              </p>
            </div>

            <KonvaTextField
              label="Full name"
              value={displayName}
              onChange={setDisplayName}
              placeholder="Your full name"
            />
            <KonvaTextField
              label="Username"
              value={username}
              onChange={setUsername}
              placeholder="@handle"
            />
            <KonvaTextField
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
            />

            <div className="grid grid-cols-[110px_1fr] gap-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#B5BACB]">Code</label>
                <select
                  value={dialCode}
                  onChange={(e) => setDialCode(e.target.value)}
                  className="min-h-[46px] rounded-xl bg-[#171B2A] border border-[#2C324B] px-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#00CFFF]"
                >
                  {KONVA_COUNTRIES.map((c) => (
                    <option key={c.isoCode} value={c.dialCode}>
                      {c.isoCode} {c.dialCode}
                    </option>
                  ))}
                </select>
              </div>
              <KonvaTextField
                label="Phone number"
                value={phone}
                onChange={setPhone}
                placeholder="971 234 567"
              />
            </div>

            <KonvaTextField
              label={`Date of birth${age !== null ? ` · Age ${age}` : ''}`}
              type="date"
              value={dob}
              onChange={setDob}
            />

            {requiresGuardian && (
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#2F230A] border border-[#FFB800]/40 text-xs text-[#FFB800] cursor-pointer">
                <input
                  type="checkbox"
                  checked={guardianAccepted}
                  onChange={(e) => setGuardianAccepted(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I confirm a parent or legal guardian approves this teen account (13–17). 18+ Plug stays locked off.
                </span>
              </label>
            )}

            <KonvaTextField
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="8+ chars, upper, lower, number & symbol"
            />
            <div className="space-y-1.5">
              <div className="grid grid-cols-5 gap-1">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <div
                    key={idx}
                    className={`h-1 rounded-full ${
                      idx <= strength.score
                        ? strength.score >= 5
                          ? 'bg-[#00E5A3]'
                          : strength.score >= 3
                            ? 'bg-[#FFB800]'
                            : 'bg-[#FF3B6B]'
                        : 'bg-[#2C324B]'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-[#B5BACB]">{strength.label}</p>
            </div>

            <KonvaTextField
              label="Confirm password"
              type="password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Re-enter password"
            />

            <label className="flex items-start gap-2.5 text-xs text-[#B5BACB] cursor-pointer mt-1">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5"
              />
              <span>I agree to the KONVA Terms of Service &amp; Privacy Policy.</span>
            </label>

            {error && <p className="text-xs text-[#FF3B6B] font-medium">{error}</p>}

            <KonvaPrimaryButton type="submit" className="w-full mt-1">
              Next
            </KonvaPrimaryButton>
          </form>
        ) : (
          <form onSubmit={handleFinish} className="flex flex-col gap-4">
            <h2 className="font-display font-bold text-2xl">Verify your account</h2>
            <p className="text-xs text-[#B5BACB]">
              Enter any 6-digit SMS code sent to {dialCode}
              {phone.replace(/\D/g, '')} and confirm your email below.
            </p>
            <KonvaTextField
              label="6-digit SMS OTP"
              value={otp}
              onChange={setOtp}
              placeholder="123456"
            />
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#171B2A] border border-[#2C324B] text-xs text-[#B5BACB] cursor-pointer">
              <input
                type="checkbox"
                checked={emailConfirmed}
                onChange={(e) => setEmailConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>I have confirmed my email verification ({email}).</span>
            </label>
            {error && <p className="text-xs text-[#FF3B6B] font-medium">{error}</p>}
            <KonvaPrimaryButton type="submit" className="w-full">
              Verify &amp; Create Account
            </KonvaPrimaryButton>
          </form>
        )}
      </div>
    </AuthBackdropShell>
  );
}

import { useEffect, useState } from 'react';
import { Baby, BookOpen, BriefcaseBusiness, Check, Eye, EyeOff, HeartHandshake, HeartPulse, Languages, LifeBuoy, LockKeyhole, MessageCircleHeart, ShieldCheck, Sparkles, Upload, UserRound, UsersRound } from 'lucide-react';
import { PublicShell, PageTop, useNavigate } from '../components/Shells';
import { Eyebrow } from '../components/Brand';
import { MotherHero } from '../components/MotherHero';
import { CareJourney } from '../components/CareJourney';
import { Reveal } from '../components/Reveal';
import { Badge, Button, Checkbox, EmptyStateCard, FeatureCard, Field, LinkButton, Notice, PrivacyStrip, SectionHeading, SelectField, TextareaField } from '../components/ui';
import { useI18n } from '../i18n';
import { ServiceError, services } from '../integrations/api/services';
import { useAuth } from '../components/AuthContext';
import { homeFor, publicStaffLinksVisible } from '../lib/access';
import { isValidEmail, normalizePhone, validateMotherRegistration } from '../lib/auth-validation';

export function LandingPage() {
  const { t, text, language } = useI18n();
  const { user, loading } = useAuth();
  const showStaffLinks = publicStaffLinksVisible(user, loading);
  return <PublicShell><main className="maasaathi-landing">
    <section className="hero"><span className="maasaathi-landing__watermark" aria-hidden="true">MAASAATHI</span><div className="container hero__grid"><Reveal className="hero__copy-reveal"><div className="hero__copy"><Eyebrow>{t('brandTag')}</Eyebrow><h1 className="display">{language === 'en' ? <>Care that stays after <span className="hero__script">childbirth.</span></> : text('Care that stays after childbirth.', 'ಹೆರಿಗೆಯ ನಂತರವೂ ಉಳಿಯುವ ಆರೈಕೆ.')}</h1><p>{text('A gentle voice, your recovery story, and human support when you need it.', 'ಮೃದುವಾದ ಧ್ವನಿ, ನಿಮ್ಮ ಚೇತರಿಕೆಯ ಕಥೆ ಮತ್ತು ಅಗತ್ಯವಿದ್ದಾಗ ಮಾನವ ಬೆಂಬಲ.')}</p><div className="hero__actions"><LinkButton href="/sign-up" variant="primary">{t('getSupport')}</LinkButton><LinkButton href="/how-it-works" variant="secondary">{t('seeHow')}</LinkButton></div></div></Reveal><MotherHero /></div></section><button className="intro-replay" type="button" onClick={() => window.dispatchEvent(new Event('maasaathi:replay-intro'))}>{t('replayIntro')}</button>
    <CareJourney />
    <section className="public-section public-section--tight"><div className="container"><SectionHeading title={text('Your story can start small.', 'ನಿಮ್ಮ ಕಥೆ ಚಿಕ್ಕದಾಗಿ ಆರಂಭವಾಗಬಹುದು.')} description={text('No big dashboard. Just the next useful step, held with care.', 'ದೊಡ್ಡ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಅಲ್ಲ. ಆರೈಕೆಯೊಂದಿಗೆ ಹಿಡಿದಿಡುವ ಮುಂದಿನ ಉಪಯುಕ್ತ ಹೆಜ್ಜೆ.')}/><Reveal><div className="feature-grid"><FeatureCard index="01" icon={<Upload size={21} />} title={text('Add your story', 'ನಿಮ್ಮ ಕಥೆ ಸೇರಿಸಿ')} description={text('Add an optional discharge report when it feels right.', 'ಸರಿಯೆನಿಸಿದಾಗ ಐಚ್ಛಿಕ ಡಿಸ್ಚಾರ್ಜ್ ವರದಿ ಸೇರಿಸಿ.')}/><FeatureCard index="02" icon={<MessageCircleHeart size={21} />} title={text('Talk freely', 'ಮುಕ್ತವಾಗಿ ಮಾತನಾಡಿ')} description={text('A calm English or Kannada voice companion, when connected.', 'ಸಂಪರ್ಕಗೊಂಡಾಗ ಶಾಂತ English ಅಥವಾ ಕನ್ನಡ ಧ್ವನಿ ಸಂಗಾತಿ.')}/><FeatureCard index="03" icon={<HeartHandshake size={21} />} title={text('Get the right help', 'ಸರಿಯಾದ ಬೆಂಬಲ ಪಡೆಯಿರಿ')} description={text('Pause for human review when AI support is not enough.', 'AI ಬೆಂಬಲ ಸಾಕಾಗದಾಗ ಮಾನವ ಪರಿಶೀಲನೆಗೆ ನಿಲ್ಲಿ.')}/></div></Reveal></div></section>
    <section className="public-section"><div className="container"><SectionHeading eyebrow={text('Find your space', 'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಆರಿಸಿ')} title={text('One companion. Different ways in.', 'ಒಬ್ಬ ಸಂಗಾತಿ. ಒಳಬರುವ ಹಲವು ದಾರಿಗಳು.')}/><Reveal><div className="role-grid"><RoleCard href="/sign-up" icon={<UserRound size={23} />} title={t('forMothers')} description={text('A calm starting point for postpartum support.', 'ಹೆರಿಗೆಯ ನಂತರದ ಬೆಂಬಲಕ್ಕೆ ಶಾಂತ ಆರಂಭ.')} tone="lavender" />{showStaffLinks && <><RoleCard href="/worker" icon={<UsersRound size={23} />} title={t('forWorkers')} description={text('Help a mother enrol with clear consent.', 'ಸ್ಪಷ್ಟ ಸಮ್ಮತಿಯೊಂದಿಗೆ ತಾಯಿಗೆ ನೋಂದಣಿಯಲ್ಲಿ ಸಹಾಯ ಮಾಡಿ.')} tone="sage" /><RoleCard href="/care-team/apply" icon={<BriefcaseBusiness size={23} />} title={t('joinCare')} description={text('Apply to support referrals after review.', 'ಪರಿಶೀಲನೆಯ ನಂತರ ರೆಫರಲ್ ಬೆಂಬಲಿಸಲು ಅರ್ಜಿ ಹಾಕಿ.')} tone="peach" /></>}</div></Reveal></div></section>
    <section className="public-section" id="privacy"><div className="container"><PrivacyStrip /></div></section>
  </main></PublicShell>;
}

function RoleCard({ href, icon, title, description, tone = 'white' }: { href: string; icon: React.ReactNode; title: string; description: string; tone?: 'white' | 'rose' | 'peach' | 'lavender' | 'sage' }) {
  return <a className={`role-card role-card--${tone}`} href={href}><span className="role-card__icon">{icon}</span><h3>{title}</h3><span className="role-card__link">Explore this space <span>↗</span></span><span className="sr-only">{description}</span></a>;
}

export function HowItWorksPage() {
  const { text } = useI18n();
  return <PublicShell><main className="inner-public"><div className="container inner-public__grid"><div className="inner-public__copy"><Eyebrow>{text('A clear beginning', 'ಸ್ಪಷ್ಟ ಆರಂಭ')}</Eyebrow><h1 className="display">{text('Support that knows when to listen.', 'ಯಾವಾಗ ಕೇಳಬೇಕು ಎಂದು ತಿಳಿದಿರುವ ಬೆಂಬಲ.')}</h1><p>{text('MaaSaathi keeps postpartum support simple: a story when you choose, a conversation when connected, and a human path when needed.', 'MaaSaathi ಸರಳವಾಗಿರುತ್ತದೆ: ನೀವು ಬಯಸಿದಾಗ ಕಥೆ, ಸಂಪರ್ಕಗೊಂಡಾಗ ಸಂಭಾಷಣೆ, ಅಗತ್ಯವಿದ್ದಾಗ ಮಾನವ ಸಹಾಯ.')}</p><div className="story-stack"><div className="story-row"><span className="story-row__number">01</span><div><h3>{text('Start with what is comfortable', 'ಆರಾಮವಾಗಿರುವುದರಿಂದ ಆರಂಭಿಸಿ')}</h3><p>{text('Register with only the details needed to shape a safe first step.', 'ಸುರಕ್ಷಿತ ಮೊದಲ ಹೆಜ್ಜೆಗೆ ಬೇಕಾದ ವಿವರಗಳಿಂದ ಮಾತ್ರ ನೋಂದಾಯಿಸಿ.')}</p></div></div><div className="story-row"><span className="story-row__number">02</span><div><h3>{text('Keep your story yours', 'ನಿಮ್ಮ ಕಥೆ ನಿಮ್ಮದೇ')}</h3><p>{text('Reports are optional. Sharing choices are separate and visible.', 'ವರದಿಗಳು ಐಚ್ಛಿಕ. ಹಂಚಿಕೆಯ ಆಯ್ಕೆಗಳು ಪ್ರತ್ಯೇಕವಾಗಿರುತ್ತವೆ.')}</p></div></div><div className="story-row"><span className="story-row__number">03</span><div><h3>{text('Move to human support', 'ಮಾನವ ಬೆಂಬಲದತ್ತ ಸಾಗಿರಿ')}</h3><p>{text('When the connected AI cannot help enough, a review path can begin.', 'ಸಂಪರ್ಕಗೊಂಡ AI ಸಾಕಷ್ಟು ಸಹಾಯ ಮಾಡದಾಗ ಪರಿಶೀಲನಾ ದಾರಿ ಆರಂಭವಾಗಬಹುದು.')}</p></div></div></div><LinkButton href="/sign-up" variant="primary">{text('Begin gently', 'ಮೃದುವಾಗಿ ಆರಂಭಿಸಿ')}</LinkButton></div><aside className="side-note"><Sparkles size={22} color="var(--berry)" /><h2>{text('Built around trust.', 'ನಂಬಿಕೆಯನ್ನು ಸುತ್ತುವರಿದು ನಿರ್ಮಿಸಲಾಗಿದೆ.')}</h2><p>{text('MaaSaathi is not a diagnosis service, emergency line, or replacement for professional care.', 'MaaSaathi ರೋಗನಿರ್ಣಯ ಸೇವೆ, ತುರ್ತು ಲೈನ್ ಅಥವಾ ವೃತ್ತಿಪರ ಆರೈಕೆಯ ಬದಲಾವಣೆ ಅಲ್ಲ.')}</p></aside></div></main></PublicShell>;
}

export function MotherSignUpPage() {
  const { text } = useI18n();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validateMotherRegistration({ name, email, phone, password, confirmPassword });
    setErrors(validationErrors.map(message => translateAuthValidation(message, text)));
    setError('');
    if (validationErrors.length) return;
    setBusy(true);
    try {
      await services.registerMother({ name: name.trim(), email: email.trim().toLowerCase(), phone: normalizePhone(phone), password });
      setPassword('');
      setConfirmPassword('');
      setSubmitted(true);
    } catch (e) {
      setError(e instanceof ServiceError && e.status === 409
        ? text('This email is already registered. Sign in instead.', 'ಈ ಇಮೇಲ್ ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಲಾಗಿದೆ. ಬದಲಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ.')
        : e instanceof Error ? e.message : text('Could not create your account.', 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಲಾಗಲಿಲ್ಲ.'));
    } finally {
      setBusy(false);
    }
  };

  return <PublicShell><main className="inner-public"><div className="container auth-layout">
    <div className="inner-public__copy"><PageTop eyebrow={text('A gentle beginning', 'ಮೃದುವಾದ ಆರಂಭ')} title={text('Create your MaaSaathi account.', 'ನಿಮ್ಮ MaaSaathi ಖಾತೆಯನ್ನು ರಚಿಸಿ.')} description={text('Start with a secure mother account. Staff access is only available after the JoinCare application and approval process.', 'ಸುರಕ್ಷಿತ ತಾಯಿ ಖಾತೆಯೊಂದಿಗೆ ಪ್ರಾರಂಭಿಸಿ. JoinCare ಅರ್ಜಿ ಮತ್ತು ಅನುಮೋದನೆಯ ನಂತರ ಮಾತ್ರ ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶ ಲಭ್ಯ.')}/></div>
    <section className="signin-card auth-card" aria-labelledby="signup-heading">
      {submitted ? <>
        <h2 id="signup-heading">{text('Account created.', 'ಖಾತೆ ರಚಿಸಲಾಗಿದೆ.')}</h2>
        <Notice tone="success">{text('Your account is ready. Sign in with the email and password you registered.', 'ನಿಮ್ಮ ಖಾತೆ ಸಿದ್ಧವಾಗಿದೆ. ನೋಂದಾಯಿಸಿದ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ನಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.')}</Notice>
        <a className="button button--primary button--wide" href="/sign-in">{text('Continue to sign in', 'ಸೈನ್ ಇನ್ ಮುಂದುವರಿಸಿ')}</a>
      </> : <>
        <h2 id="signup-heading">{text('Sign up', 'ನೋಂದಣಿ')}</h2>
        <p>{text('Mother accounts only. Health professionals should apply through JoinCare.', 'ತಾಯಿಯ ಖಾತೆಗಳು ಮಾತ್ರ. ಆರೋಗ್ಯ ವೃತ್ತಿಪರರು JoinCare ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.')}</p>
        <form className="form-grid" onSubmit={event => void submit(event)} noValidate>
          <Field label={text('Full name', 'ಪೂರ್ಣ ಹೆಸರು')} autoComplete="name" maxLength={120} value={name} onChange={event => setName(event.target.value)} required />
          <Field label={text('Email address', 'ಇಮೇಲ್ ವಿಳಾಸ')} type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} required />
          <Field label={text('Phone number', 'ಫೋನ್ ಸಂಖ್ಯೆ')} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={phone} onChange={event => setPhone(event.target.value)} required />
          <PasswordField label={text('Password', 'ಪಾಸ್‌ವರ್ಡ್')} value={password} onChange={setPassword} visible={showPassword} onToggle={() => setShowPassword(current => !current)} autoComplete="new-password" />
          <p className="field__hint">{text('At least 10 characters with uppercase, lowercase, a number, and a symbol.', 'ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳು; ದೊಡ್ಡಕ್ಷರ, ಸಣ್ಣಕ್ಷರ, ಸಂಖ್ಯೆ ಮತ್ತು ಚಿಹ್ನೆ ಸೇರಿರಲಿ.')}</p>
          <PasswordField label={text('Confirm password', 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢಪಡಿಸಿ')} value={confirmPassword} onChange={setConfirmPassword} visible={showConfirmPassword} onToggle={() => setShowConfirmPassword(current => !current)} autoComplete="new-password" />
          {errors.length > 0 && <ul className="field__error auth-errors" role="alert">{errors.map(message => <li key={message}>{message}</li>)}</ul>}
          {error && <Notice tone="danger">{error}</Notice>}
          <Button type="submit" disabled={busy}>{busy ? text('Creating account…', 'ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ…') : text('Create account', 'ಖಾತೆ ರಚಿಸಿ')}</Button>
        </form>
        <p className="auth-switch">{text('Already have an account?', 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?')} <a href="/sign-in">{text('Sign in', 'ಸೈನ್ ಇನ್')}</a></p>
      </>}
    </section>
  </div></main></PublicShell>;
}

export function RegisterPage() {
  const { t, text, language } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [name, setName] = useState(user?.name ?? '');
  const [age, setAge] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState(language);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [contactMethod, setContactMethod] = useState('');
  const [safeToTalk, setSafeToTalk] = useState(false);
  const [aiConsent, setAiConsent] = useState(false);
  const [storeReports, setStoreReports] = useState(false);
  const [professionalConsent, setProfessionalConsent] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    services.profile().then(profile => {
      if (!active) return;
      if (profile.name.trim() && profile.age !== null) {
        navigate('/mother/home');
        return;
      }
      setName(profile.name || user?.name || '');
      setAge(profile.age === null ? '' : String(profile.age));
      setPreferredLanguage(profile.preferredLanguage);
      setDeliveryDate(profile.deliveryDate ?? '');
      setContactMethod(({ personal_phone: 'personal', shared_phone: 'shared', contact_person: 'person', none: 'none' } as Record<string, string>)[profile.contactMethod] ?? '');
      setAiConsent(profile.consent.aiContact);
      setStoreReports(profile.consent.storeReports);
      setProfessionalConsent(profile.consent.professionalSharing);
      setCheckingProfile(false);
    }).catch((e) => {
      if (!active) return;
      setName(current => current || user?.name || '');
      if (!(e instanceof ServiceError && e.status === 404)) {
        setError(e instanceof Error ? e.message : 'Could not check your existing profile.');
      }
      setCheckingProfile(false);
    });
    return () => { active = false; };
  }, []);
  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ageValue = Number(age);
    if (!name.trim() || !Number.isInteger(ageValue) || ageValue < 10 || ageValue > 120) {
      setError(text('Enter your name and a valid age from 10 to 120.', 'ಹೆಸರು ಮತ್ತು 10ರಿಂದ 120ರೊಳಗಿನ ಸರಿಯಾದ ವಯಸ್ಸನ್ನು ನಮೂದಿಸಿ.'));
      return;
    }
    if (!preferredLanguage || !deliveryDate || !contactMethod) { setError(text('Choose a language, delivery date and contact option to continue.', 'ಮುಂದುವರಿಸಲು ಭಾಷೆ, ಹೆರಿಗೆಯ ದಿನಾಂಕ ಮತ್ತು ಸಂಪರ್ಕ ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ.')); return; }
    setError(''); setSaving(true);
    try {
      await services.saveProfile({ name: name.trim(), age: ageValue, preferred_language: preferredLanguage, delivery_date: deliveryDate,
        contact_method: ({ personal: 'personal_phone', shared: 'shared_phone', person: 'contact_person', none: 'none' } as Record<string, string>)[contactMethod],
        ai_consent: aiConsent, report_consent: storeReports, professional_consent: professionalConsent, not_safe_to_talk_now: safeToTalk });
      navigate('/mother/home');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save your profile.'); }
    finally { setSaving(false); }
  };
  if (checkingProfile) {
    return <PublicShell><main className="inner-public"><div className="container">Checking your existing profile…</div></main></PublicShell>;
  }
  return <PublicShell><main className="inner-public"><div className="container"><div className="inner-public__grid">
    <div className="inner-public__copy"><PageTop eyebrow={text('Mother space', 'ತಾಯಿಯ ಸ್ಥಳ')} title={text('Begin with what feels safe.', 'ಸುರಕ್ಷಿತವೆನಿಸುವುದರಿಂದ ಆರಂಭಿಸಿ.')} description={text('A short first step. Reports can wait, and sharing choices stay separate.', 'ಚಿಕ್ಕ ಮೊದಲ ಹೆಜ್ಜೆ. ವರದಿಗಳು ಕಾಯಬಹುದು, ಹಂಚಿಕೆಯ ಆಯ್ಕೆಗಳು ಪ್ರತ್ಯೇಕವಾಗಿರುತ್ತವೆ.')} /><div className="card card--wash"><Notice>{text('Each consent choice is separate and can be changed later.', 'ಪ್ರತಿ ಅನುಮತಿಯನ್ನು ನಂತರ ಬದಲಿಸಬಹುದು.')}</Notice>    <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>{text('MaaSaathi is a support tool, not a medical or emergency service. No telephone contact is made.', 'MaaSaathi ಬೆಂಬಲ ಸಾಧನ; ವೈದ್ಯಕೀಯ ಅಥವಾ ತುರ್ತು ಸೇವೆಯಲ್ಲ. ಫೋನ್ ಸಂಪರ್ಕ ಮಾಡಲಾಗುವುದಿಲ್ಲ.')}</p></div></div>
    <form className="card form-card" onSubmit={onSubmit} noValidate><div className="form-grid">
      <div className="form-section"><h2 className="form-section__title">{text('A little context', 'ಸ್ವಲ್ಪ ಹಿನ್ನೆಲೆ')}</h2>
        <Field label={text('Your name', 'ನಿಮ್ಮ ಹೆಸರು')} type="text" autoComplete="name" maxLength={120} value={name} onChange={e => setName(e.target.value)} hint={text('Used as your preferred reference in your profile.', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಉಲ್ಲೇಖಕ್ಕೆ ಬಳಸಲಾಗುತ್ತದೆ.')} required />
        <Field label={text('Your age', 'ನಿಮ್ಮ ವಯಸ್ಸು')} type="number" min={10} max={120} step={1} value={age} onChange={e => setAge(e.target.value)} hint={text('Used to personalize mother features; it is not a diagnosis.', 'ತಾಯಂದಿರ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ವೈಯಕ್ತೀಕರಿಸಲು ಮಾತ್ರ; ಇದು ರೋಗನಿರ್ಣಯವಲ್ಲ.')} required />
        <SelectField label={text('Preferred language', 'ಆದ್ಯತೆಯ ಭಾಷೆ')} value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'kn')}><option value="en">English</option><option value="kn">ಕನ್ನಡ</option></SelectField>
        <Field label={text('Delivery date', 'ಹೆರಿಗೆಯ ದಿನಾಂಕ')} type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} required />
      </div>
      <div className="form-section"><h2 className="form-section__title">{text('Safe contact', 'ಸುರಕ್ಷಿತ ಸಂಪರ್ಕ')}</h2><SelectField label={text('How should we reach you?', 'ನಿಮ್ಮನ್ನು ಹೇಗೆ ಸಂಪರ್ಕಿಸಬೇಕು?')} value={contactMethod} onChange={(e) => setContactMethod(e.target.value)}><option value="">{text('Choose one', 'ಒಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ')}</option><option value="personal">{text('My phone', 'ನನ್ನ ಫೋನ್')}</option><option value="shared">{text('A shared phone', 'ಹಂಚಿಕೆಯ ಫೋನ್')}</option><option value="person">{text('A trusted contact person', 'ವಿಶ್ವಾಸಾರ್ಹ ಸಂಪರ್ಕ ವ್ಯಕ್ತಿ')}</option><option value="none">{text('No phone for now', 'ಈಗ ಫೋನ್ ಇಲ್ಲ')}</option></SelectField><Checkbox label={text('Not safe to talk right now', 'ಈಗ ಮಾತನಾಡುವುದು ಸುರಕ್ಷಿತವಲ್ಲ')} description={text('You can change this later when connected.', 'ಸಂಪರ್ಕಗೊಂಡಾಗ ಇದನ್ನು ಬದಲಾಯಿಸಬಹುದು.')} checked={safeToTalk} onChange={setSafeToTalk} /></div>
      <div className="form-section"><h2 className="form-section__title">{text('Separate choices', 'ಪ್ರತ್ಯೇಕ ಆಯ್ಕೆಗಳು')}</h2><Checkbox label={text('Allow MaaSaathi AI support', 'MaaSaathi AI ಬೆಂಬಲಕ್ಕೆ ಅನುಮತಿ')} description={text('Allow conversations through MaaSaathi.', 'ಮಾಸಾಥಿಯೊಂದಿಗೆ ಸಂಭಾಷಣೆಗೆ ಅನುಮತಿ.')} checked={aiConsent} onChange={setAiConsent} /><Checkbox label={text('Allow encrypted report storage', 'ವರದಿ ಸಂಗ್ರಹಿಸಲು ಅನುಮತಿ')} description={t('optional')} checked={storeReports} onChange={setStoreReports} /><Checkbox label={text('Share selected information for human review', 'ಮಾನವ ಪರಿಶೀಲನೆಗಾಗಿ ಆಯ್ದ ಮಾಹಿತಿಯನ್ನು ಹಂಚಿಕೊಳ್ಳಿ')} description={text('This is separate from AI support.', 'ಇದು AI ಬೆಂಬಲದಿಂದ ಪ್ರತ್ಯೇಕ.')} checked={professionalConsent} onChange={setProfessionalConsent} /></div>
      {error && <p className="field__error" role="alert">{error}</p>}<div className="form-actions"><a className="button button--ghost" href="/">{t('back')}</a><Button type="submit" disabled={saving} icon={<Check size={17} />}>{saving ? text('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…') : t('saveContinue')}</Button></div>
    </div></form>
  </div></div></main></PublicShell>;
}

export function SignInPage() {
  const { text } = useI18n();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && user) navigate(homeFor(user));
  }, [loading, user, navigate]);
  if (loading) return <PublicShell><main className="inner-public"><div className="container">Checking your sign-in…</div></main></PublicShell>;
  return <PublicShell><main className="inner-public"><div className="container"><div className="signin-card">
    <h2>{text('Welcome back.', 'ಮತ್ತೆ ಸ್ವಾಗತ.')}</h2>
    <p>{text('Sign in securely with your email and password.', 'ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ನಿಂದ ಸುರಕ್ಷಿತವಾಗಿ ಸೈನ್ ಇನ್ ಮಾಡಿ.')}</p>
    <EmailSignInForm />
    <p className="auth-switch">{text('New to MaaSaathi?', 'MaaSaathi ಗೆ ಹೊಸಬರೇ?')} <a href="/sign-up">{text('Create a mother account', 'ತಾಯಿ ಖಾತೆ ರಚಿಸಿ')}</a></p>
  </div></div></main></PublicShell>;
}

export function CareApplyPage({ initialCredentialsOpen = false }: { initialCredentialsOpen?: boolean } = {}) {
  const { text } = useI18n();
  const { user, loading } = useAuth();
  const showCredentialsToggle = publicStaffLinksVisible(user, loading);
  const [credentialsOpen, setCredentialsOpen] = useState(initialCredentialsOpen);
  const [consent, setConsent] = useState(false);
  const [role, setRole] = useState('Postpartum nurse');
  const [area, setArea] = useState('');
  const [availability, setAvailability] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [registrationBody, setRegistrationBody] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [submissionKey] = useState(() => crypto.randomUUID());
  const [result, setResult] = useState<{
    id: string;
    status: string;
    role: string;
    fullName: string;
    email: string;
    organization: string;
    registrationBody: string;
    registrationNumber: string;
    area: string;
    availability: string;
  } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const applicationStatus = result?.status.toLowerCase().replaceAll('_', ' ');
  const applicationApproved = applicationStatus === 'approved' || applicationStatus === 'accepted';
  const applicationRejected = applicationStatus === 'rejected' || applicationStatus === 'declined';
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); if (!consent || busy) return;
    if (![fullName, email, organization, registrationBody, registrationNumber, area].every(value => value.trim())) {
      setError(text('Complete each required field before submitting.', 'ಸಲ್ಲಿಸುವ ಮೊದಲು ಅಗತ್ಯವಿರುವ ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.'));
      return;
    }
    setBusy(true); setError('');
    try {
      const r = await services.professionalApply({ role, area: area.trim(), availability: availability.trim(), consent, full_name: fullName.trim(),
        email: email.trim(), organization: organization.trim(), registration_body: registrationBody.trim(), registration_number: registrationNumber.trim() }, submissionKey);
      setResult({
        id: r.id, status: r.status, role, fullName: fullName.trim(), email: email.trim(),
        organization: organization.trim(), registrationBody: registrationBody.trim(),
        registrationNumber: registrationNumber.trim(), area: area.trim(), availability: availability.trim(),
      });
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not submit the application.'); }
    finally { setBusy(false); }
  };
  return <PublicShell><main className="inner-public"><div className="container inner-public__grid">
    <div className="inner-public__copy"><PageTop eyebrow={text('For professionals', 'ವೃತ್ತಿಪರರಿಗಾಗಿ')} title={text('Bring steadiness to the care team.', 'ಆರೈಕೆ ತಂಡಕ್ಕೆ ಸ್ಥಿರತೆ ತಂದುಕೊಡಿ.')} description={text('Your application must be reviewed and approved before staff access is possible.', 'ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶಕ್ಕೂ ಮೊದಲು ಅರ್ಜಿ ಪರಿಶೀಲನೆ ಮತ್ತು ಅನುಮೋದನೆ ಅಗತ್ಯ.')} /></div>
    <div className="card form-card">
      {showCredentialsToggle && <Button type="button" variant="ghost" className="care-credentials-toggle" aria-expanded={credentialsOpen} aria-controls="care-team-sign-in" onClick={() => setCredentialsOpen(open => !open)}>
        {credentialsOpen ? text('Back to application', 'ಅರ್ಜಿಗೆ ಹಿಂತಿರುಗಿ') : text('Have Credentials', 'ಲಾಗಿನ್ ವಿವರಗಳಿವೆಯೇ?')}
      </Button>}
      {credentialsOpen && user?.account_type !== 'mother' ? <CareTeamLoginForm /> : result ? <div className="care-application-result">
        <div className="card-header"><div><Badge tone="rose">{text('Application status', 'ಅರ್ಜಿಯ ಸ್ಥಿತಿ')}</Badge><h2>{applicationApproved || applicationRejected ? text('Application decision', 'ಅರ್ಜಿಯ ನಿರ್ಧಾರ') : text('Application received', 'ಅರ್ಜಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ')}</h2><p>{applicationApproved ? text('Your application was approved. Follow the staff invitation instructions before opening protected care tools.', 'ನಿಮ್ಮ ಅರ್ಜಿ ಅನುಮೋದಿಸಲಾಗಿದೆ. ಸಂರಕ್ಷಿತ ಆರೈಕೆ ಸಾಧನಗಳನ್ನು ತೆರೆಯುವ ಮೊದಲು ಸಿಬ್ಬಂದಿ ಆಹ್ವಾನದ ಸೂಚನೆಗಳನ್ನು ಅನುಸರಿಸಿ.') : applicationRejected ? text('Your application was not approved. Contact the care-team administrator for clarification.', 'ನಿಮ್ಮ ಅರ್ಜಿ ಅನುಮೋದನೆಯಾಗಿಲ್ಲ. ಸ್ಪಷ್ಟೀಕರಣಕ್ಕಾಗಿ ಆರೈಕೆ ತಂಡದ ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.') : text('Your application is awaiting administrator verification. This does not grant care-team access.', 'ನಿಮ್ಮ ಅರ್ಜಿ ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ. ಇದರಿಂದ ಆರೈಕೆ ತಂಡದ ಪ್ರವೇಶ ಸಿಗುವುದಿಲ್ಲ.')}</p></div><ShieldCheck size={23} color="var(--berry)" /></div>
        <div className="care-application-result__status"><span>{text('Current status', 'ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ')}</span><Badge tone={applicationApproved ? 'success' : applicationRejected ? 'danger' : 'peach'}>{result.status.replaceAll('_', ' ')}</Badge><small>{text('Application reference', 'ಅರ್ಜಿ ಉಲ್ಲೇಖ')}: {result.id}</small></div>
        <h3>{text('Submitted professional details', 'ಸಲ್ಲಿಸಿದ ವೃತ್ತಿಪರ ವಿವರಗಳು')}</h3>
        <dl className="care-application-details">
          <div><dt>{text('Name and email', 'ಹೆಸರು ಮತ್ತು ಇಮೇಲ್')}</dt><dd>{result.fullName}<br />{result.email}</dd></div>
          <div><dt>{text('Professional role', 'ವೃತ್ತಿಪರ ಪಾತ್ರ')}</dt><dd>{result.role}</dd></div>
          <div><dt>{text('Organisation', 'ಸಂಸ್ಥೆ')}</dt><dd>{result.organization}</dd></div>
          <div><dt>{text('Registration', 'ನೋಂದಣಿ')}</dt><dd>{result.registrationBody} · {result.registrationNumber}</dd></div>
          <div><dt>{text('Service area', 'ಸೇವಾ ಪ್ರದೇಶ')}</dt><dd>{result.area}</dd></div>
          <div><dt>{text('Availability', 'ಲಭ್ಯತೆ')}</dt><dd>{result.availability || text('Not provided', 'ನಮೂದಿಸಿಲ್ಲ')}</dd></div>
        </dl>
        {applicationApproved
          ? <Notice tone="success">{text('Next steps: use the invitation or staff sign-in instructions from your administrator. Protected access still requires the approved staff account.', 'ಮುಂದಿನ ಹಂತಗಳು: ನಿರ್ವಾಹಕರಿಂದ ಬಂದ ಆಹ್ವಾನ ಅಥವಾ ಸಿಬ್ಬಂದಿ ಸೈನ್-ಇನ್ ಸೂಚನೆಗಳನ್ನು ಬಳಸಿ. ಸಂರಕ್ಷಿತ ಪ್ರವೇಶಕ್ಕೆ ಅನುಮೋದಿತ ಸಿಬ್ಬಂದಿ ಖಾತೆ ಅಗತ್ಯ.')}</Notice>
          : <Notice tone="warning">{applicationRejected
            ? text('Next steps: contact the care-team administrator if you need clarification about this decision.', 'ಮುಂದಿನ ಹಂತಗಳು: ಈ ನಿರ್ಧಾರದ ಬಗ್ಗೆ ಸ್ಪಷ್ಟೀಕರಣ ಬೇಕಿದ್ದರೆ ಆರೈಕೆ ತಂಡದ ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.')
            : text('Next steps: an administrator verifies your professional registration and records a decision. If approved, you will receive staff sign-in instructions. Protected case tools remain unavailable until approval and sign-in.', 'ಮುಂದಿನ ಹಂತಗಳು: ನಿರ್ವಾಹಕರು ನಿಮ್ಮ ವೃತ್ತಿಪರ ನೋಂದಣಿಯನ್ನು ಪರಿಶೀಲಿಸಿ ನಿರ್ಧಾರ ದಾಖಲಿಸುತ್ತಾರೆ. ಅನುಮೋದನೆಯಾದರೆ ಸಿಬ್ಬಂದಿ ಸೈನ್-ಇನ್ ಸೂಚನೆಗಳು ಬರುತ್ತವೆ. ಅನುಮೋದನೆ ಮತ್ತು ಸೈನ್-ಇನ್ ಆಗುವವರೆಗೆ ಸಂರಕ್ಷಿತ ಕೇಸ್ ಸಾಧನಗಳು ಲಭ್ಯವಿರುವುದಿಲ್ಲ.')}</Notice>}
        <a className="button button--secondary" href="/">{text('Return home', 'ಮುಖಪುಟಕ್ಕೆ ಮರಳಿ')}</a>
      </div> :
      <form className="form-grid" onSubmit={e => void submit(e)}>
        <SelectField label={text('Professional role', 'ವೃತ್ತಿಪರ ಪಾತ್ರ')} value={role} onChange={e => setRole(e.target.value)}><option>Postpartum nurse</option><option>Psychologist / counsellor</option><option>Lactation specialist</option><option>Care coordinator</option><option>ASHA / community health worker</option></SelectField>
        <Field label={text('Full name', 'ಪೂರ್ಣ ಹೆಸರು')} value={fullName} onChange={e => setFullName(e.target.value)} required autoComplete="name" />
        <Field label={text('Work email', 'ಕೆಲಸದ ಇಮೇಲ್')} type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
        <Field label={text('Organisation / facility', 'ಸಂಸ್ಥೆ')} value={organization} onChange={e => setOrganization(e.target.value)} required />
        <Field label={text('Registration body', 'ನೋಂದಣಿ ಸಂಸ್ಥೆ')} value={registrationBody} onChange={e => setRegistrationBody(e.target.value)} required />
        <Field label={text('Registration number', 'ನೋಂದಣಿ ಸಂಖ್ಯೆ')} value={registrationNumber} onChange={e => setRegistrationNumber(e.target.value)} required />
        <Field label={text('Service area', 'ಸೇವಾ ಪ್ರದೇಶ')} value={area} onChange={e => setArea(e.target.value)} required />
        <Field label={text('Availability', 'ಲಭ್ಯತೆ')} value={availability} onChange={e => setAvailability(e.target.value)} />
        <Checkbox label={text('I confirm these details are accurate and consent to verification by MaaSaathi administrators', 'ಈ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಅನುಮತಿ ನೀಡುತ್ತೇನೆ')} checked={consent} onChange={setConsent} />
        {error && <Notice tone="danger">{error}</Notice>}
        <Button type="submit" disabled={!consent || busy} icon={<ArrowForwardIcon />}>{busy ? 'Saving…' : text('Submit application', 'ಅರ್ಜಿ ಸಲ್ಲಿಸಿ')}</Button>
      </form>}
    </div>
  </div></main></PublicShell>;
}

function CareTeamLoginForm() {
  return <EmailSignInForm careTeam />;
}

function EmailSignInForm({ careTeam = false }: { careTeam?: boolean }) {
  const { text } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValidEmail(email) || !password) {
      setError(text('Enter a valid email address and password.', 'ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.'));
      return;
    }
    setError('');
    setBusy(true);
    try {
      await services.login(email.trim().toLowerCase(), password, rememberMe);
      const user = await services.me();
      window.location.assign(homeFor(user));
    } catch (e) {
      setError(e instanceof ServiceError && e.status === 401
        ? text('The email or password is incorrect.', 'ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ತಪ್ಪಾಗಿದೆ.')
        : e instanceof ServiceError && e.status === 403
          ? text('Staff access requires administrator approval.', 'ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶಕ್ಕೆ ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆ ಅಗತ್ಯ.')
          : e instanceof Error ? e.message : text('Unable to sign in.', 'ಸೈನ್ ಇನ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'));
    } finally {
      setBusy(false);
    }
  };
  return <form id={careTeam ? 'care-team-sign-in' : undefined} className="form-grid" onSubmit={e => void submit(e)} noValidate>
    {careTeam && <h2>{text('Care-team sign in', 'ಆರೈಕೆ ತಂಡದ ಸೈನ್ ಇನ್')}</h2>}
    <Field label={text('Email address', 'ಇಮೇಲ್ ವಿಳಾಸ')} type="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} required />
    <PasswordField label={text('Password', 'ಪಾಸ್‌ವರ್ಡ್')} value={password} onChange={setPassword} visible={showPassword} onToggle={() => setShowPassword(current => !current)} autoComplete="current-password" />
    <Checkbox label={text('Remember me', 'ನನ್ನನ್ನು ನೆನಪಿಡಿ')} description={text('Keep you signed in across browser restarts until the session expires.', 'ಅಧಿವೇಶನ ಮುಕ್ತಾಯವಾಗುವವರೆಗೆ ಬ್ರೌಸರ್ ಮರುಪ್ರಾರಂಭಿಸಿದರೂ ಸೈನ್ ಇನ್ ಉಳಿಸಿ.')} checked={rememberMe} onChange={setRememberMe} />
    {error && <Notice tone="danger">{error}</Notice>}
    <Button type="submit" disabled={busy || !email.trim() || !password}>{busy ? text('Signing in…', 'ಸೈನ್ ಇನ್ ಆಗುತ್ತಿದೆ…') : text('Sign in', 'ಸೈನ್ ಇನ್')}</Button>
  </form>;
}

function PasswordField({ label, value, onChange, visible, onToggle, autoComplete }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: 'new-password' | 'current-password';
}) {
  const { text } = useI18n();
  return <div className="auth-password">
    <Field label={label} type={visible ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={event => onChange(event.target.value)} required />
    <button className="auth-password__toggle" type="button" onClick={onToggle} aria-label={visible ? text('Hide password', 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆಮಾಡಿ') : text('Show password', 'ಪಾಸ್‌ವರ್ಡ್ ತೋರಿಸಿ')} aria-pressed={visible}>
      {visible ? <EyeOff size={17} /> : <Eye size={17} />}
    </button>
  </div>;
}

function translateAuthValidation(message: string, text: (english: string, kannada: string) => string): string {
  if (message.includes('full name')) return text('Enter your full name.', 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
  if (message.includes('email')) return text('Enter a valid email address.', 'ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ.');
  if (message.includes('phone')) return text('Enter a valid phone number.', 'ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.');
  if (message.includes('10 characters')) return text('Use at least 10 characters with uppercase, lowercase, a number, and a symbol.', 'ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳು; ದೊಡ್ಡಕ್ಷರ, ಸಣ್ಣಕ್ಷರ, ಸಂಖ್ಯೆ ಮತ್ತು ಚಿಹ್ನೆ ಸೇರಿರಲಿ.');
  return text('Passwords do not match.', 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.');
}

function ArrowForwardIcon() { return <span aria-hidden="true">↗</span>; }

import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowUpRight, Baby, CalendarDays, CircleAlert, FileCheck2, FileText, HeartHandshake, HeartPulse, Leaf, Mic, MicOff, PhoneCall, Play, Plus, RefreshCw, ShieldCheck, Sparkles, Upload, UserRound, Volume2, Wind } from 'lucide-react';
import { WorkspaceShell, PageTop, useNavigate } from '../components/Shells';
import { useI18n } from '../i18n';
import { ActionCard, Badge, Button, Checkbox, EmptyStateCard, Field, Notice, SectionHeading, SelectField, TextareaField } from '../components/ui';
import { CallOrb } from '../components/CallOrb';
import { ActivityCard } from '../components/ActivityCard';
import { ServiceError, services, type CheckinRecord, type MotherProfile, type RecoveryEvent } from '../integrations/api/services';

export function MotherHomePage() {
  const { t, text, language } = useI18n();
  const navigate = useNavigate();
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [profile, setProfile] = useState<MotherProfile | null>(null);
  const [timeline, setTimeline] = useState<RecoveryEvent[]>([]);
  const [timelineLoading, setTimelineLoading] = useState(true);
  const [timelineError, setTimelineError] = useState('');
  const [checkins, setCheckins] = useState<CheckinRecord[]>([]);
  const [checkinsLoading, setCheckinsLoading] = useState(true);
  const [checkinsError, setCheckinsError] = useState('');
  useEffect(() => {
    let active = true;
    services.profile().then(profile => {
      if (!active) return;
      if (!profile.name.trim() || profile.age === null) {
        navigate('/mother/register');
        return;
      }
      setProfile(profile);
      setCheckingProfile(false);
    }).catch(error => {
      if (!active) return;
      if (error instanceof ServiceError && error.status === 404) {
        navigate('/mother/register');
      } else if (error instanceof ServiceError && error.status === 401) {
        navigate('/sign-in');
      } else {
        setProfileError(error instanceof Error ? error.message : 'Could not verify your mother profile.');
        setCheckingProfile(false);
      }
    });
    services.timeline().then(items => {
      if (active) setTimeline(items);
    }).catch(error => {
      if (active) setTimelineError(error instanceof Error ? error.message : text('Could not load recent care updates.', 'ಇತ್ತೀಚಿನ ಆರೈಕೆ ನವೀಕರಣಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'));
    }).finally(() => { if (active) setTimelineLoading(false); });
    services.checkins().then(items => {
      if (active) setCheckins(items);
    }).catch(error => {
      if (active) setCheckinsError(error instanceof Error ? error.message : text('Could not load upcoming check-ins.', 'ಮುಂದಿನ ಪರಿಶೀಲನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'));
    }).finally(() => { if (active) setCheckinsLoading(false); });
    return () => { active = false; };
  }, []);
  if (checkingProfile) return <WorkspaceShell><p>{text('Checking your profile…', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…')}</p></WorkspaceShell>;
  if (profileError) return <WorkspaceShell><Notice tone="danger">{profileError}</Notice></WorkspaceShell>;
  const now = Date.now();
  const upcoming = checkins
    .filter(item => new Date(item.scheduledFor).getTime() >= now && !['cancelled', 'canceled', 'completed'].includes(item.status.toLowerCase()))
    .sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor));
  const recent = [...timeline].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).slice(0, 3);
  const deliveryDay = profile?.deliveryDate ? new Date(`${profile.deliveryDate.slice(0, 10)}T00:00:00`) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysSinceDelivery = deliveryDay && !Number.isNaN(deliveryDay.getTime())
    ? Math.max(0, Math.floor((today.getTime() - deliveryDay.getTime()) / 86_400_000))
    : null;
  const locale = language === 'kn' ? 'kn-IN' : 'en-IN';
  return <WorkspaceShell><PageTop eyebrow={text('Your care space', 'ನಿಮ್ಮ ಆರೈಕೆ ಸ್ಥಳ')} title={profile?.name ? text(`Welcome, ${profile.name}.`, `ಸ್ವಾಗತ, ${profile.name}.`) : text('Welcome to your care space.', 'ನಿಮ್ಮ ಆರೈಕೆ ಸ್ಥಳಕ್ಕೆ ಸ್ವಾಗತ.')} description={text('Your postpartum recovery at a glance. Choose what feels useful today; there is no score or expected pace.', 'ಹೆರಿಗೆಯ ನಂತರದ ನಿಮ್ಮ ಆರೈಕೆ ಒಂದೇ ನೋಟದಲ್ಲಿ. ಇಂದು ಉಪಯುಕ್ತವೆನಿಸುವುದನ್ನು ಆರಿಸಿ; ಯಾವುದೇ ಅಂಕ ಅಥವಾ ನಿರೀಕ್ಷಿತ ವೇಗವಿಲ್ಲ.')} />
    <div className="mother-dashboard">
      <section className="card mother-recovery-overview">
        <div className="card-header"><div><Badge tone="rose">{text('Postpartum recovery', 'ಹೆರಿಗೆಯ ನಂತರದ ಚೇತರಿಕೆ')}</Badge><h2>{text('Your recovery, at your pace.', 'ನಿಮ್ಮ ವೇಗದಲ್ಲಿ ನಿಮ್ಮ ಚೇತರಿಕೆ.')}</h2><p>{text('A gentle overview from the information you chose to share.', 'ನೀವು ಹಂಚಿಕೊಳ್ಳಲು ಆಯ್ಕೆ ಮಾಡಿದ ಮಾಹಿತಿಯ ಮೃದುವಾದ ಅವಲೋಕನ.')}</p></div><HeartPulse size={25} color="var(--berry)" /></div>
        <div className="mother-recovery-stats">
          <RecoveryStat label={text('Days since delivery', 'ಹೆರಿಗೆಯ ನಂತರದ ದಿನಗಳು')} value={daysSinceDelivery === null ? text('Not provided', 'ನಮೂದಿಸಿಲ್ಲ') : String(daysSinceDelivery)} />
          <RecoveryStat label={text('Care updates', 'ಆರೈಕೆ ನವೀಕರಣಗಳು')} value={timelineLoading ? '…' : String(timeline.length)} />
          <RecoveryStat label={text('Upcoming check-ins', 'ಮುಂದಿನ ಪರಿಶೀಲನೆಗಳು')} value={checkinsLoading ? '…' : String(upcoming.length)} />
        </div>
        <p className="muted mother-recovery-note">{text('These are personal records and reminders, not a medical assessment or recovery score.', 'ಇವು ನಿಮ್ಮ ದಾಖಲೆಗಳು ಮತ್ತು ನೆನಪುಗಳು ಮಾತ್ರ; ವೈದ್ಯಕೀಯ ಮೌಲ್ಯಮಾಪನ ಅಥವಾ ಚೇತರಿಕೆ ಅಂಕವಲ್ಲ.')}</p>
        <a className="button button--secondary" href="/mother/recovery">{text('View my care timeline', 'ನನ್ನ ಆರೈಕೆ ಸಮಯರೇಖೆ ನೋಡಿ')} <ArrowUpRight size={16} /></a>
      </section>

      <div className="workspace-grid mother-dashboard__top">
        <div className="grid-span-8"><div className="card card--wash home-talk"><div className="home-talk__orb"><span className="care-symbol" aria-hidden="true"><span /></span></div><div className="home-talk__content"><Badge tone="rose">{text('Talk anytime', 'ಯಾವಾಗ ಬೇಕಾದರೂ ಮಾತನಾಡಿ')}</Badge><h2>{text('Your AI Companion', 'ನಿಮ್ಮ AI ಸಂಗಾತಿ')}</h2><p>{text('Speak or type in English or Kannada. Audio replies are optional. MaaSaathi is not emergency or clinical care.', 'ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ. ಧ್ವನಿ ಉತ್ತರ ಐಚ್ಛಿಕ. MaaSaathi ತುರ್ತು ಅಥವಾ ವೈದ್ಯಕೀಯ ಆರೈಕೆ ಅಲ್ಲ.')}</p><div className="mother-dashboard__talk-actions"><a className="button button--primary" href="/mother/talk">{text('Start a conversation', 'ಸಂಭಾಷಣೆ ಆರಂಭಿಸಿ')} <ArrowUpRight size={16} /></a><a className="button button--secondary" href="/mother/talk"><Mic size={17} />{text('Use voice', 'ಧ್ವನಿ ಬಳಸಿ')}</a></div></div></div></div>
        <div className="grid-span-4"><div className="card card--peach mother-emergency"><div className="card-header"><div><h3>{text('Need urgent help?', 'ತುರ್ತು ಸಹಾಯ ಬೇಕೇ?')}</h3><p>{text('For immediate danger, call local emergency services.', 'ತಕ್ಷಣದ ಅಪಾಯವಿದ್ದರೆ ಸ್ಥಳೀಯ ತುರ್ತು ಸೇವೆಗೆ ಕರೆಮಾಡಿ.')}</p></div><CircleAlert size={22} color="var(--danger)" /></div><a className="button button--danger" href="tel:112"><PhoneCall size={17} />{text('Call emergency services · 112', 'ತುರ್ತು ಸೇವೆಗೆ ಕರೆ · 112')}</a><small>{text('MaaSaathi cannot contact responders for you.', 'MaaSaathi ನಿಮ್ಮ ಪರವಾಗಿ ತುರ್ತು ಸೇವೆಗೆ ಕರೆ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.')}</small></div></div>
      </div>

      <div className="workspace-grid">
        <div className="grid-span-6"><section className="card mother-dashboard__section"><div className="card-header"><div><h2>{text('Upcoming check-ins', 'ಮುಂದಿನ ಪರಿಶೀಲನೆಗಳು')}</h2><p>{text('Saved reminders only; no automatic call is made.', 'ಉಳಿಸಿದ ನೆನಪುಗಳು ಮಾತ್ರ; ಸ್ವಯಂಚಾಲಿತ ಕರೆ ಮಾಡುವುದಿಲ್ಲ.')}</p></div><CalendarDays size={21} color="var(--berry)" /></div>
          {checkinsLoading ? <p role="status">{text('Loading check-ins…', 'ಪರಿಶೀಲನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…')}</p>
            : checkinsError ? <Notice tone="danger">{checkinsError}</Notice>
              : upcoming.length === 0 ? <EmptyStateCard title={text('No upcoming check-ins', 'ಮುಂದಿನ ಪರಿಶೀಲನೆಗಳಿಲ್ಲ')} description={text('You can save a reminder when it feels useful.', 'ಉಪಯುಕ್ತವೆನಿಸಿದಾಗ ನೆನಪನ್ನು ಉಳಿಸಬಹುದು.')} action={<a className="button button--secondary" href="/mother/support">{text('Choose a time', 'ಸಮಯ ಆಯ್ಕೆಮಾಡಿ')}</a>} />
                : <div className="mother-list">{upcoming.slice(0, 3).map(item => <article className="mother-list__item" key={item.id}><span className="mother-list__icon"><CalendarDays size={18} /></span><div><strong>{new Date(item.scheduledFor).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</strong><small>{text('Reminder · ', 'ನೆನಪು · ')}{item.status.replaceAll('_', ' ')}</small></div><Badge>{item.language === 'kn' ? 'ಕನ್ನಡ' : 'English'}</Badge></article>)}</div>}
        </section></div>
        <div className="grid-span-6"><section className="card mother-dashboard__section"><div className="card-header"><div><h2>{text('Recent care updates', 'ಇತ್ತೀಚಿನ ಆರೈಕೆ ನವೀಕರಣಗಳು')}</h2><p>{text('Updates from your care timeline.', 'ನಿಮ್ಮ ಆರೈಕೆ ಸಮಯರೇಖೆಯ ನವೀಕರಣಗಳು.')}</p></div><Activity size={21} color="var(--berry)" /></div>
          {timelineLoading ? <p role="status">{text('Loading care updates…', 'ಆರೈಕೆ ನವೀಕರಣಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…')}</p>
            : timelineError ? <Notice tone="danger">{timelineError}</Notice>
              : recent.length === 0 ? <EmptyStateCard title={text('Your updates will appear here', 'ನಿಮ್ಮ ನವೀಕರಣಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ')} description={text('Start a conversation or add an optional report to begin your timeline.', 'ಸಂಭಾಷಣೆ ಆರಂಭಿಸಿ ಅಥವಾ ಐಚ್ಛಿಕ ವರದಿ ಸೇರಿಸಿ ನಿಮ್ಮ ಸಮಯರೇಖೆ ಆರಂಭಿಸಿ.')} />
                : <div className="mother-list">{recent.map(item => <article className="mother-list__item" key={item.id}><span className="mother-list__icon"><HeartHandshake size={18} /></span><div><strong>{item.label}</strong><small>{new Date(item.occurredAt).toLocaleDateString(locale, { dateStyle: 'medium' })}{item.detail ? ` · ${item.detail}` : ''}</small></div><Badge tone={item.status === 'pending_review' ? 'peach' : 'neutral'}>{item.status.replaceAll('_', ' ')}</Badge></article>)}</div>}
        </section></div>
      </div>
      <div className="home-actions"><ActionCard href="/mother/reports" tone="wash" icon={<FileText size={21} />} title={text('My reports', 'ನನ್ನ ವರದಿಗಳು')} description={text('Add a report only if useful to you.', 'ಉಪಯುಕ್ತವೆನಿಸಿದರೆ ಮಾತ್ರ ವರದಿ ಸೇರಿಸಿ.')} /><ActionCard href="/mother/feel-better" tone="peach" icon={<Leaf size={21} />} title={t('feelBetter')} description={text('Optional, gentle activities.', 'ಐಚ್ಛಿಕ, ಮೃದುವಾದ ಚಟುವಟಿಕೆಗಳು.')} /><ActionCard href="/mother/support" tone="white" icon={<HeartHandshake size={21} />} title={text('Human support', 'ಮಾನವ ಬೆಂಬಲ')} description={text('Request a care-team review or save a reminder.', 'ಆರೈಕೆ ತಂಡದ ಪರಿಶೀಲನೆ ಕೇಳಿ ಅಥವಾ ನೆನಪನ್ನು ಉಳಿಸಿ.')} /><ActionCard href="/mother/privacy" tone="white" icon={<ShieldCheck size={21} />} title={t('privacy')} description={text('Review your privacy and sharing choices.', 'ನಿಮ್ಮ ಗೌಪ್ಯತೆ ಮತ್ತು ಹಂಚಿಕೆ ಆಯ್ಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.')} /></div>
    </div>
  </WorkspaceShell>;
}

function RecoveryStat({ label, value }: { label: string; value: string }) {
  return <div className="mother-recovery-stat"><strong>{value}</strong><span>{label}</span></div>;
}

export { ConnectedReportsPage as ReportsPage, ConnectedRecoveryPage as RecoveryPage, ConnectedSupportPage as SupportPage } from './connected-mother';

export { ConnectedTalkPage as TalkPage } from './voice';

export function FeelBetterPage() {
  const { text } = useI18n();
  return <WorkspaceShell><PageTop backHref="/mother/home" eyebrow={text('Optional care', 'ಐಚ್ಛಿಕ ಆರೈಕೆ')} title={text('Feel a little better.', 'ಸ್ವಲ್ಪ ಆರಾಮವಾಗಿರಿ.')} description={text('Gentle activities can sit alongside care. They are optional and never a substitute for professional help.', 'ಮೃದುವಾದ ಚಟುವಟಿಕೆಗಳು ಆರೈಕೆಯ ಜೊತೆಗೆ ಇರಬಹುದು. ಅವು ಐಚ್ಛಿಕ, ವೃತ್ತಿಪರ ಸಹಾಯಕ್ಕೆ ಬದಲಾವಣೆ ಅಲ್ಲ.')} /><div className="card card--wash" style={{ marginBottom: 18 }}><Notice>{text('Choose an activity when you feel ready.', 'ನಿಮಗೆ ಅನುಕೂಲವಾದಾಗ ಚಟುವಟಿಕೆ ಆಯ್ಕೆಮಾಡಿ.')}</Notice></div><div className="activity-grid"><ActivityCard kind="rest" title={text('A moment to rest', 'ಸ್ವಲ್ಪ ವಿಶ್ರಾಂತಿ')} description={text('A short, quiet pause.', 'ಚಿಕ್ಕ, ಶಾಂತ ವಿರಾಮ.')} /><ActivityCard kind="breath" title={text('Gentle breaths', 'ಮೃದುವಾದ ಉಸಿರು')} description={text('A calm breathing activity.', 'ಶಾಂತ ಉಸಿರಾಟ ಚಟುವಟಿಕೆ.')} /><ActivityCard kind="care" title={text('Small self-care', 'ಚಿಕ್ಕ self-care')} description={text('A soft check-in with yourself.', 'ನಿಮ್ಮೊಂದಿಗೆ ಮೃದುವಾದ check-in.')} /></div></WorkspaceShell>;
}


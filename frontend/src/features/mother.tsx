import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowUpRight, Baby, CircleAlert, FileCheck2, FileText, HeartHandshake, HeartPulse, Leaf, Mic, MicOff, PhoneCall, Play, Plus, RefreshCw, ShieldCheck, Sparkles, Upload, UserRound, Volume2, Wind } from 'lucide-react';
import { WorkspaceShell, PageTop, useNavigate } from '../components/Shells';
import { useI18n } from '../i18n';
import { ActionCard, Badge, Button, Checkbox, EmptyStateCard, Field, Notice, SectionHeading, SelectField, TextareaField } from '../components/ui';
import { CallOrb } from '../components/CallOrb';
import { ActivityCard } from '../components/ActivityCard';
import { ServiceError, services } from '../integrations/api/services';

export function MotherHomePage() {
  const { t, text } = useI18n();
  const navigate = useNavigate();
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');
  useEffect(() => {
    let active = true;
    services.profile().then(profile => {
      if (!active) return;
      if (!profile.name.trim() || profile.age === null) {
        navigate('/mother/register');
        return;
      }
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
    return () => { active = false; };
  }, []);
  if (checkingProfile) return <WorkspaceShell><p>{text('Checking your profile…', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…')}</p></WorkspaceShell>;
  if (profileError) return <WorkspaceShell><Notice tone="danger">{profileError}</Notice></WorkspaceShell>;
  return <WorkspaceShell><PageTop eyebrow={text('Your care space', 'ನಿಮ್ಮ ಆರೈಕೆ ಸ್ಥಳ')} title={text('A little room for you.', 'ನಿಮಗಾಗಿ ಸ್ವಲ್ಪ ಸ್ಥಳ.')} description={text('Choose one gentle next step. Nothing here assumes how you feel today.', 'ಒಂದು ಮೃದುವಾದ ಮುಂದಿನ ಹೆಜ್ಜೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಇಂದು ನಿಮಗೆ ಹೇಗಿದೆ ಎಂದು ಇಲ್ಲಿ ಊಹಿಸಲಾಗುವುದಿಲ್ಲ.')} /><div className="workspace-grid"><div className="grid-span-8"><div className="card card--wash home-talk"><div className="home-talk__orb"><span className="care-symbol" aria-hidden="true"><span /></span></div><div className="home-talk__content"><Badge tone="rose">{text('Talk anytime', 'ಯಾವಾಗ ಬೇಕಾದರೂ ಮಾತನಾಡಿ')}</Badge><h2>{text('Talk to MaaSaathi', 'MaaSaathi ಜೊತೆ ಮಾತನಾಡಿ')}</h2><p>{text('Speak or type in English or Kannada, with optional audio replies.', 'ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ. ಧ್ವನಿ ಉತ್ತರಗಳೂ ಲಭ್ಯ.')}</p><a className="button button--primary" href="/mother/talk">{text('Open Talk', 'Talk ತೆರೆಯಿರಿ')} <ArrowUpRight size={16} /></a></div></div></div><div className="grid-span-4"><div className="card card--peach"><div className="card-header"><div><h3>{text('Your story', 'ನಿಮ್ಮ ಕಥೆ')}</h3><p>{text('Reports are optional.', 'ವರದಿಗಳು ಐಚ್ಛಿಕ.')}</p></div><FileText size={21} color="var(--berry)" /></div><a className="button button--secondary" href="/mother/reports">{text('View reports', 'ವರದಿಗಳನ್ನು ನೋಡಿ')} <ArrowUpRight size={16} /></a></div></div><div className="grid-span-12"><div className="home-actions"><ActionCard href="/mother/recovery" tone="white" icon={<HeartPulse size={21} />} title={t('recovery')} description={text('See your recovery timeline.', 'ನಿಮ್ಮ ಚೇತರಿಕೆ ಸಮಯರೇಖೆಯನ್ನು ನೋಡಿ.')} /><ActionCard href="/mother/reports" tone="wash" icon={<FileText size={21} />} title={text('My Reports', 'ನನ್ನ ವರದಿಗಳು')} description={text('Add one only if useful.', 'ಉಪಯುಕ್ತವೆನಿಸಿದರೆ ಮಾತ್ರ ಸೇರಿಸಿ.')} /><ActionCard href="/mother/feel-better" tone="peach" icon={<Leaf size={21} />} title={t('feelBetter')} description={text('Optional, gentle activities.', 'ಐಚ್ಛಿಕ, ಮೃದುವಾದ ಚಟುವಟಿಕೆಗಳು.')} /><ActionCard href="/mother/support" tone="white" icon={<HeartHandshake size={21} />} title={text('Human Support', 'ಮಾನವ ಬೆಂಬಲ')} description={text('Ask for a review path.', 'ಪರಿಶೀಲನಾ ದಾರಿ ಕೇಳಿ.')} /></div></div><div className="grid-span-12"><div className="schedule-card"><div><span className="schedule-card__label">{text('Next agreed check-in', 'ಮುಂದಿನ ಒಪ್ಪಿದ check-in')}</span><strong>{text('Check-ins saved in Support', 'ಸಮಯವನ್ನು ಬೆಂಬಲ ಪುಟದಲ್ಲಿ ಉಳಿಸಿ')}</strong></div><a className="button button--ghost" href="/mother/support">{text('Choose a time', 'ಸಮಯ ಆಯ್ಕೆಮಾಡಿ')} <ArrowUpRight size={16} /></a></div></div></div></WorkspaceShell>;
}

export { ConnectedReportsPage as ReportsPage, ConnectedRecoveryPage as RecoveryPage, ConnectedSupportPage as SupportPage } from './connected-mother';

export { ConnectedTalkPage as TalkPage } from './voice';

export function FeelBetterPage() {
  const { text } = useI18n();
  return <WorkspaceShell><PageTop backHref="/mother/home" eyebrow={text('Optional care', 'ಐಚ್ಛಿಕ ಆರೈಕೆ')} title={text('Feel a little better.', 'ಸ್ವಲ್ಪ ಆರಾಮವಾಗಿರಿ.')} description={text('Gentle activities can sit alongside care. They are optional and never a substitute for professional help.', 'ಮೃದುವಾದ ಚಟುವಟಿಕೆಗಳು ಆರೈಕೆಯ ಜೊತೆಗೆ ಇರಬಹುದು. ಅವು ಐಚ್ಛಿಕ, ವೃತ್ತಿಪರ ಸಹಾಯಕ್ಕೆ ಬದಲಾವಣೆ ಅಲ್ಲ.')} /><div className="card card--wash" style={{ marginBottom: 18 }}><Notice>{text('Choose an activity when you feel ready.', 'ನಿಮಗೆ ಅನುಕೂಲವಾದಾಗ ಚಟುವಟಿಕೆ ಆಯ್ಕೆಮಾಡಿ.')}</Notice></div><div className="activity-grid"><ActivityCard kind="rest" title={text('A moment to rest', 'ಸ್ವಲ್ಪ ವಿಶ್ರಾಂತಿ')} description={text('A short, quiet pause.', 'ಚಿಕ್ಕ, ಶಾಂತ ವಿರಾಮ.')} /><ActivityCard kind="breath" title={text('Gentle breaths', 'ಮೃದುವಾದ ಉಸಿರು')} description={text('A calm breathing activity.', 'ಶಾಂತ ಉಸಿರಾಟ ಚಟುವಟಿಕೆ.')} /><ActivityCard kind="care" title={text('Small self-care', 'ಚಿಕ್ಕ self-care')} description={text('A soft check-in with yourself.', 'ನಿಮ್ಮೊಂದಿಗೆ ಮೃದುವಾದ check-in.')} /></div></WorkspaceShell>;
}


import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CircleAlert, FileCheck2, FileText, HeartHandshake, HeartPulse, Plus, Upload } from 'lucide-react';
import { WorkspaceShell, PageTop } from '../components/Shells';
import { useI18n } from '../i18n';
import { Badge, Button, Checkbox, EmptyStateCard, Field, Notice, SelectField, SectionHeading, TextareaField } from '../components/ui';
import { services, type CheckinRecord, type RecoveryEvent } from '../integrations/api/services';

export { MotherReportsPage as ConnectedReportsPage } from './reports';

export function ConnectedRecoveryPage() {
  const { text } = useI18n();
  const [items, setItems] = useState<RecoveryEvent[]>([]);
  const [error, setError] = useState('');
  useEffect(() => { void services.timeline().then(setItems).catch((e: Error) => setError(e.message)); }, []);
  return <WorkspaceShell><PageTop backHref="/mother/home" eyebrow={text('Continuity, not scoring', 'ಮುಂದುವರಿಕೆ, ಅಂಕವಲ್ಲ')} title={text('My recovery', 'ನನ್ನ ಚೇತರಿಕೆ')} description={text('Your reports, conversations, and support requests over time.', 'ವರದಿಗಳು, ಸಂಭಾಷಣೆಗಳು ಮತ್ತು ಬೆಂಬಲ ವಿನಂತಿಗಳ ಸಮಯರೇಖೆ.')} /><div className="workspace-grid"><div className="grid-span-8">{error && <Notice tone="warning">{error}</Notice>}{items.length === 0 ? <EmptyStateCard icon={<HeartPulse size={23} />} title={text('Your timeline starts with you', 'ನಿಮ್ಮ ಕಥೆ ನಿಮ್ಮಿಂದಲೇ ಆರಂಭ')} description={text('Add a report or begin a conversation to build your timeline.', 'ವರದಿ ಸೇರಿಸಿ ಅಥವಾ ಸಂಭಾಷಣೆ ಆರಂಭಿಸಿ.')} action={<a className="button button--secondary" href="/mother/register">{text('Start profile', 'ಪ್ರೊಫೈಲ್ ಆರಂಭಿಸಿ')} <ArrowUpRight size={16} /></a>} /> : items.map(item => <div className="card" key={item.id} style={{ marginBottom: 14 }}><div className="card-header"><h3>{item.label}</h3><Badge tone={item.status === 'pending_review' ? 'rose' : 'neutral'}>{item.status.replaceAll('_', ' ')}</Badge></div><p style={{ fontSize: 12 }}>{new Date(item.occurredAt).toLocaleString()}</p><p>{item.detail}</p><Badge>{item.source.replaceAll('_', ' ')}</Badge></div>)}</div><div className="grid-span-4"><div className="card card--peach"><h3>{text('What each label means', 'ಪ್ರತಿ ಲೇಬಲ್ ಅರ್ಥ')}</h3><div className="status-row" style={{ marginTop: 18 }}><Badge>Mother reported</Badge><Badge>Uploaded record</Badge><Badge>Pending review</Badge></div><p style={{ fontSize: 13 }}>{text('AI-extracted information remains unverified until a professional reviews it.', 'ವೃತ್ತಿಪರ ಪರಿಶೀಲನೆಯವರೆಗೆ AI ದಾಖಲೆಯ ಮಾಹಿತಿ ದೃಢೀಕರಿಸಿಲ್ಲ.')}</p></div></div></div></WorkspaceShell>;
}

export function ConnectedSupportPage() {
  const { text, language } = useI18n();
  const [role, setRole] = useState('nurse');
  const [details, setDetails] = useState('');
  const [consent, setConsent] = useState(false);
  const [createdCase, setCreatedCase] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [when, setWhen] = useState('');
  const [checkin, setCheckin] = useState<CheckinRecord | null>(null);
  const request = async () => {
    if (!consent || busy) return;
    setBusy(true); setError('');
    try {
      // Reuses the EXISTING safety + handoff engine, not a second case-creation API.
      const session = await services.startVoice(language === 'kn' ? 'kn-IN' : 'en-IN');
      const result = await services.turn(session.session_id, `I want to speak to a ${role}. ${details.trim()}`);
      if (!result.case_id) throw new Error('The safety service did not confirm a case. No handoff was recorded.');
      setCreatedCase(result.case_id);
    } catch (e) { setError(e instanceof Error ? e.message : 'Human-support request failed.'); }
    finally { setBusy(false); }
  };
  const schedule = async () => {
    if (!when || busy) return;
    setBusy(true); setError('');
    try { const result = await services.scheduleCheckin(new Date(when).toISOString(), language); setCheckin(result); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to save check-in.'); }
    finally { setBusy(false); }
  };
  return <WorkspaceShell><PageTop backHref="/mother/home" eyebrow={text('Human support', 'ಮಾನವ ಬೆಂಬಲ')} title={text('You can ask for a person.', 'ನೀವು ಒಬ್ಬ ವ್ಯಕ್ತಿಯನ್ನು ಕೇಳಬಹುದು.')} description={text('Your request enters the care-team queue. A staff member must acknowledge it.', 'ನಿಮ್ಮ ವಿನಂತಿ ತಂಡದ ಪಟ್ಟಿಗೆ ಸೇರುತ್ತದೆ. ಸಿಬ್ಬಂದಿ ದೃಢೀಕರಿಸಬೇಕು.')} />
    <div className="workspace-grid"><div className="grid-span-7"><div className="card form-card">{createdCase ? <><h3>{text('Support request created', 'ಬೆಂಬಲ ವಿನಂತಿ ರಚಿಸಲಾಗಿದೆ')}</h3><Badge tone="rose">CREATED</Badge><p>{createdCase}</p><Notice tone="warning">{text('Saved to the care-team queue. Assignment or contact is not yet confirmed.', 'ವಿನಂತಿ ಉಳಿಸಲಾಗಿದೆ. ಸಿಬ್ಬಂದಿ ನಿಯೋಜನೆ ಅಥವಾ ಸಂಪರ್ಕ ಇನ್ನೂ ದೃಢಪಟ್ಟಿಲ್ಲ.')}</Notice></> : <div className="form-grid"><SelectField label={text('Who would you like to speak with?', 'ಯಾರೊಂದಿಗೆ ಮಾತನಾಡಲು ಬಯಸುತ್ತೀರಿ?')} value={role} onChange={e => setRole(e.target.value)}><option value="nurse">{text('Postpartum nurse', 'ಹೆರಿಗೆಯ ನಂತರದ ನರ್ಸ್')}</option><option value="counsellor">{text('Emotional-support professional', 'ಸಮಾಲೋಚಕರು')}</option><option value="person">{text('Care coordinator', 'ಆರೈಕೆ ಸಂಯೋಜಕ')}</option></SelectField><TextareaField label={text('Anything you want to share? (optional)', 'ನೀವು ಹಂಚಿಕೊಳ್ಳಲು ಬಯಸುತ್ತೀರಾ? (ಐಚ್ಛಿಕ)')} rows={3} value={details} onChange={e => setDetails(e.target.value)} /><Checkbox checked={consent} onChange={setConsent} label={text('I consent to requesting human support', 'ಮಾನವ ಬೆಂಬಲಕ್ಕಾಗಿ ವಿನಂತಿಸಲು ಒಪ್ಪುತ್ತೇನೆ')} /><Button disabled={!consent || busy} onClick={() => void request()} icon={<HeartHandshake size={16} />}>{busy ? 'Sending…' : text('Request human support', 'ಮಾನವ ಬೆಂಬಲ ಕೇಳಿ')}</Button></div>}{error && <Notice tone="danger">{error}</Notice>}</div>
      <div className="card" style={{ marginTop: 18 }}><SectionHeading title={text('Choose a check-in time', 'ಮತ್ತೆ ಮಾತನಾಡುವ ಸಮಯ')} description={text('A saved reminder only. Browser or phone will NOT ring automatically.', 'ಇದು ಕೇವಲ ನೆನಪಿನ ಸಮಯ. ಸ್ವಯಂಚಾಲಿತ ಕರೆ ಬರುವುದಿಲ್ಲ.')} /><div className="form-grid"><Field label={text('Preferred date and time', 'ದಿನಾಂಕ ಮತ್ತು ಸಮಯ')} type="datetime-local" value={when} onChange={e => setWhen(e.target.value)} /><Button variant="secondary" disabled={!when || busy} onClick={() => void schedule()}>{text('Save reminder', 'ಸಮಯ ಉಳಿಸಿ')}</Button>{checkin && <Notice tone="success">{text('Check-in scheduled:', 'ಸಮಯ ಉಳಿಸಲಾಗಿದೆ:')} {new Date(checkin.scheduledFor).toLocaleString()} · No automatic call</Notice>}</div></div>
    </div><div className="grid-span-5"><div className="card card--peach"><div className="card-header"><div><h3>{text('Need urgent help?', 'ತುರ್ತು ಸಹಾಯ ಬೇಕೇ?')}</h3><p>{text('MaaSaathi cannot call emergency responders.', 'ಮಾಸಾಥಿ ತುರ್ತು ಸೇವೆಗೆ ಕರೆ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.')}</p></div><CircleAlert size={22} color="var(--danger)" /></div><p>{text('For immediate danger, contact your local emergency services now.', 'ತಕ್ಷಣದ ಅಪಾಯವಿದ್ದರೆ ಈಗಲೇ ಸ್ಥಳೀಯ ತುರ್ತು ಸೇವೆಗೆ ಕರೆಮಾಡಿ.')}</p><a className="button button--danger" href="tel:112">{text('Emergency help (India 112)', 'ತುರ್ತು ಸಹಾಯ (ಭಾರತ 112)')}</a></div></div></div>
  </WorkspaceShell>;
}

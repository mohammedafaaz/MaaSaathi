import { useEffect, useState } from 'react';
import { ArrowUpRight, ClipboardList, HeartHandshake, LockKeyhole, ShieldCheck, UserPlus } from 'lucide-react';
import { WorkspaceShell, PageTop, PublicShell } from '../components/Shells';
import { useAuth } from '../components/AuthContext';
import { useI18n } from '../i18n';
import { publicStaffLinksVisible } from '../lib/access';
import { Badge, Button, Checkbox, EmptyStateCard, Field, LinkButton, Notice, SelectField, TextareaField } from '../components/ui';
import { CaseReportsPanel } from './case-reports';
import { services, casesWebSocket, type CaseAudit, type CaseDetail, type VoiceCase } from '../integrations/api/services';

function useCareCases() {
  const [cases, setCases] = useState<VoiceCase[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const refresh = () => services.cases().then(rows => { setCases(rows); setError(''); }).catch((e: Error) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => {
    void refresh();
    let socket: WebSocket | undefined;
    try {
      socket = casesWebSocket();
      socket.onmessage = (event: MessageEvent<string>) => {
        try {
          const payload = JSON.parse(event.data) as { type: string };
          if (payload.type === 'case_created' || payload.type === 'case_updated') void refresh();
        } catch { /* ignore irrelevant event */ }
      };
    } catch { /* polling fallback */ }
    // WebSocket is a notification only; GET remains authoritative.
    const interval = window.setInterval(() => void refresh(), 30000);
    return () => { window.clearInterval(interval); socket?.close(); };
  }, []);
  return { cases, error, loading, refresh };
}

export function ConnectedWorkerPage() {
  const { text } = useI18n();
  const { cases, error, loading } = useCareCases();
  return <WorkspaceShell role="worker"><PageTop eyebrow={text('Health-worker workspace', 'ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರ ಕೆಲಸದ ಸ್ಥಳ')} title={text('Keep the next step clear.', 'ಮುಂದಿನ ಹೆಜ್ಜೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿಡಿ.')} description={text('Only cases assigned to you are shown. Access requires an approved staff account.', 'ನಿಮಗೆ ನಿಯೋಜಿಸಿದ ಕೇಸ್‌ಗಳು ಮಾತ್ರ. ಅನುಮೋದಿತ ಸಿಬ್ಬಂದಿ ಖಾತೆ ಅಗತ್ಯ.')} /><div className="workspace-grid"><div className="grid-span-8"><div className="card"><h3>{text('Assigned support requests', 'ನಿಯೋಜಿತ ಬೆಂಬಲ ವಿನಂತಿಗಳು')}</h3>{error && <Notice tone="danger">{error}</Notice>}{loading && <p>Loading…</p>}{cases.length === 0 ? <EmptyStateCard icon={<ClipboardList size={23} />} title={text('No cases assigned yet', 'ಇನ್ನೂ ಕೇಸ್ ನಿಯೋಜಿಸಲಾಗಿಲ್ಲ')} description={text('Assigned support requests appear here.', 'ನಿಯೋಜಿತ ವಿನಂತಿಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.')} /> : cases.slice(0, 8).map(item => <div className="card" style={{ marginTop: 12 }} key={item.id}><div className="card-header"><h3>{item.id}</h3><Badge tone={item.priority === 'urgent' ? 'danger' : 'rose'}>{item.priority}</Badge></div><p>{item.reason} · {item.status}</p><a className="button button--secondary" href={`/care-team/case/${item.id}`}>{text('Open case', 'ಕೇಸ್ ತೆರೆಯಿರಿ')} <ArrowUpRight size={16} /></a></div>)}</div></div><div className="grid-span-4"><div className="card card--peach"><h3>{text('Assisted enrolment', 'ಸಹಾಯದ ನೋಂದಣಿ')}</h3><p>{text('Record an assisted enrolment request for identity verification.', 'ಗುರುತು ಪರಿಶೀಲನೆಗಾಗಿ ಸಹಾಯದ ನೋಂದಣಿ ವಿನಂತಿಯನ್ನು ದಾಖಲಿಸಿ.')}</p><a className="button button--secondary" href="/worker/enrol">{text('Open enrolment', 'ನೋಂದಣಿ ತೆರೆಯಿರಿ')} <UserPlus size={16} /></a></div></div></div></WorkspaceShell>;
}

export function PublicWorkerPage() {
  const { text } = useI18n();
  const { user, loading } = useAuth();
  return <PublicShell><main className="inner-public"><div className="container inner-public__grid">
    <div className="inner-public__copy">
      <PageTop eyebrow={text('For health workers', 'ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರಿಗಾಗಿ')} title={text('Support a mother’s next step.', 'ತಾಯಿಯ ಮುಂದಿನ ಹೆಜ್ಜೆಗೆ ಬೆಂಬಲ ನೀಡಿ.')} description={text('The case queue and enrolment tools are available to authorized workers.', 'ಅನುಮೋದಿತ ಸಿಬ್ಬಂದಿಗೆ ಕೇಸ್ ಮತ್ತು ನೋಂದಣಿ ಸಾಧನಗಳು ಲಭ್ಯ.')}/>
      {publicStaffLinksVisible(user, loading) && <div className="hero__actions"><LinkButton href="/worker/dashboard" variant="primary">{text('Open worker workspace', 'Worker workspace ತೆರೆಯಿರಿ')}</LinkButton><LinkButton href="/care-team/apply" variant="secondary">{text('Apply to join the care team', 'ಆರೈಕೆ ತಂಡಕ್ಕೆ ಅರ್ಜಿ ಹಾಕಿ')}</LinkButton></div>}
    </div>
    <aside className="side-note"><ShieldCheck size={22} color="var(--berry)" /><h2>{text('Care tools stay protected.', 'ಆರೈಕೆ ಸಾಧನಗಳು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ.')}</h2><p>{text('Staff sign-in and backend permissions protect care-team records.', 'ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶ ಮತ್ತು ಅನುಮತಿಗಳು ಆರೈಕೆ ತಂಡದ ದಾಖಲೆಗಳನ್ನು ರಕ್ಷಿಸುತ್ತವೆ.')}</p></aside>
  </div></main></PublicShell>;
}

export function ConnectedWorkerEnrolPage() {
  const { text } = useI18n();
  const [reference, setReference] = useState('');
  const [language, setLanguage] = useState<'en' | 'kn'>('kn');
  const [contactMethod, setContactMethod] = useState<'personal_phone' | 'shared_phone' | 'none'>('none');
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); if (!consent) return;
    setBusy(true); setError('');
    try {
      const item = await services.workerEnrolDraft({ reference, language, contact_method: contactMethod, consent });
      setResult(`${item.id} · ${item.status}`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to save draft.'); }
    finally { setBusy(false); }
  };
  return <WorkspaceShell role="worker"><PageTop backHref="/worker/dashboard" eyebrow={text('Assisted enrolment', 'ಸಹಾಯದ ನೋಂದಣಿ')} title={text('Enrol with consent first.', 'ಮೊದಲು ಸಮ್ಮತಿಯೊಂದಿಗೆ ನೋಂದಾಯಿಸಿ.')} description={text('Register an assisted enrolment request with the mother’s consent.', 'ತಾಯಿಯ ಒಪ್ಪಿಗೆಯೊಂದಿಗೆ ಸಹಾಯದ ನೋಂದಣಿ ವಿನಂತಿ ದಾಖಲಿಸಿ.')} /><div className="workspace-grid"><div className="grid-span-7"><div className="card form-card">{result ? <EmptyStateCard icon={<ShieldCheck size={23} />} title={text('Enrolment request saved', 'ನೋಂದಣಿ ವಿನಂತಿ ಉಳಿಸಲಾಗಿದೆ')} description={`${result}. Awaiting identity verification; no account assigned yet.`} action={<Button variant="secondary" onClick={() => { setReference(''); setConsent(false); setResult(''); }}>{text('Another draft', 'ಇನ್ನೊಂದು ಕರಡು')}</Button>} /> : <form className="form-grid" onSubmit={e => void save(e)}><Field label={text('Mother reference', 'ತಾಯಿಯ ಉಲ್ಲೇಖ')} value={reference} onChange={e => setReference(e.target.value)} required placeholder="Name or registration reference" /><SelectField label={text('Language', 'ಭಾಷೆ')} value={language} onChange={e => setLanguage(e.target.value as 'en' | 'kn')}><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></SelectField><SelectField label={text('Contact type (no number stored)', 'ಸಂಪರ್ಕದ ಪ್ರಕಾರ (ಸಂಖ್ಯೆ ಉಳಿಯುವುದಿಲ್ಲ)')} value={contactMethod} onChange={e => setContactMethod(e.target.value as 'personal_phone' | 'shared_phone' | 'none')}><option value="none">No phone</option><option value="shared_phone">Shared phone</option><option value="personal_phone">Personal phone</option></SelectField><Checkbox label={text('Mother has consented to assisted enrolment', 'ಸಹಾಯದ ನೋಂದಣಿಗೆ ತಾಯಿ ಒಪ್ಪಿದ್ದಾರೆ')} checked={consent} onChange={setConsent} /><Button type="submit" disabled={!consent || busy} icon={<UserPlus size={16} />}>{busy ? 'Saving…' : text('Submit enrolment request', 'ನೋಂದಣಿ ವಿನಂತಿ ಸಲ್ಲಿಸಿ')}</Button></form>}{error && <Notice tone="danger">{error}</Notice>}</div></div><div className="grid-span-5"><div className="card card--peach"><LockKeyhole size={21} color="var(--berry)" /><h3>{text('Shared phones need care', 'ಹಂಚಿದ ಫೋನ್‌ಗಳಿಗೆ ಎಚ್ಚರಿಕೆ')}</h3><p>{text('Private health details are not shared with the owner of a shared phone.', 'ಹಂಚಿಕೆಯ ಫೋನ್ ಮಾಲೀಕರಿಗೆ ಖಾಸಗಿ ಆರೋಗ್ಯ ಮಾಹಿತಿ ನೀಡುವುದಿಲ್ಲ.')}</p></div></div></div></WorkspaceShell>;
}

export function ConnectedCareTeamPage() {
  const { text } = useI18n();
  const { cases, error, loading, refresh } = useCareCases();
  return <WorkspaceShell role="care"><PageTop eyebrow={text('Care-team workspace', 'ಆರೈಕೆ ತಂಡದ ಸ್ಥಳ')} title={text('Review with care.', 'ಕಾಳಜಿಯಿಂದ ಪರಿಶೀಲಿಸಿ.')} description={text('Review recorded support cases and coordinate follow-up.', 'ಬೆಂಬಲ ವಿನಂತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮುಂದಿನ ಕ್ರಮ ನಿರ್ವಹಿಸಿ.')} /><div className="workspace-grid"><div className="grid-span-8"><div className="card"><div className="card-header"><div><h3>{text('Case queue', 'ಕೇಸ್ ಪಟ್ಟಿ')}</h3><p>{text('Live WebSocket alerts + server-confirmed status.', 'ಲೈವ್ ಸೂಚನೆಗಳು ಮತ್ತು ಸರ್ವರ್ ದೃಢಪಡಿಸಿದ ಸ್ಥಿತಿ.')}</p></div></div>{error && <Notice tone="danger">{error}</Notice>}{loading && <p>Loading…</p>}{cases.length === 0 ? <EmptyStateCard icon={<ClipboardList size={24} />} title={text('No handoffs yet', 'ಇನ್ನೂ ಹ್ಯಾಂಡಾಫ್ ಇಲ್ಲ')} description={text('Create one by asking for a human in the voice conversation.', 'ಧ್ವನಿ ಸಂಭಾಷಣೆಯಲ್ಲಿ ಮಾನವ ಸಹಾಯ ಕೇಳಿ.')} /> : cases.map(item => <article className="case-card" key={item.id}><span className="case-card__icon"><HeartHandshake size={20} /></span><div><h3>{item.id}</h3><p>{item.reason} · {item.status}</p><small>{new Date(item.created_at).toLocaleString()}</small></div><div className="case-card__side"><Badge tone={item.priority === 'urgent' ? 'danger' : 'rose'}>{item.priority}</Badge><a className="button button--ghost" href={`/care-team/case/${encodeURIComponent(item.id)}`}>Open <ArrowUpRight size={15} /></a></div></article>)}<Button variant="ghost" onClick={() => void refresh()}>{text('Refresh list', 'ಪಟ್ಟಿಯನ್ನು ನವೀಕರಿಸಿ')}</Button></div></div><div className="grid-span-4"><div className="card card--wash"><h3>{text('Status is not clinical care', 'ಸ್ಥಿತಿ ವೈದ್ಯಕೀಯ ಆರೈಕೆ ಅಲ್ಲ')}</h3><div className="form-grid" style={{ marginTop: 16 }}><Badge tone="rose">CREATED · awaiting assignment</Badge><Badge>ACKNOWLEDGED · staff acknowledged</Badge><Badge>CONTACT_ATTEMPTED · contact recorded</Badge><Badge tone="danger">ESCALATED · urgency flagged</Badge></div><Notice tone="warning">{text('Staff access requires administrator approval and is limited to assigned cases.', 'ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶಕ್ಕೆ ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆ ಅಗತ್ಯ; ನಿಯೋಜಿತ ಕೇಸ್‌ಗಳಿಗೆ ಮಾತ್ರ.')}</Notice></div></div></div></WorkspaceShell>;
}

export function ConnectedCareCasePage() {
  const { text } = useI18n();
  const auth = useAuth();
  const canAssign = !!auth.user?.permissions.includes('case.assign');
  const [staffOptions, setStaffOptions] = useState<Array<{ id: string; email: string; role: string }>>([]);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [assigning, setAssigning] = useState(false);
  const id = decodeURIComponent(window.location.pathname.split('/').pop() || '');
  const [item, setItem] = useState<CaseDetail | null>(null);
  const [audit, setAudit] = useState<CaseAudit[]>([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('ACKNOWLEDGED');
  const [detail, setDetail] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => {
    try {
      const detail = await services.caseDetail(id);
      setItem(detail);
      setStatus(current => detail.allowed_transitions.includes(current) ? current : detail.allowed_transitions[0] ?? '');
      setAudit(await services.caseAudit(id));
      setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load case.'); }
  };
  useEffect(() => { void load(); }, [id]);
  useEffect(() => { if (canAssign) void services.assignableStaff().then(setStaffOptions).catch(e => setError(e instanceof Error ? e.message : 'Could not load staff list.')); }, [canAssign]);
  const save = async () => {
    if (!item || busy) return;
    setBusy(true); setError('');
    if (!status || !item.allowed_transitions.includes(status)) return;
    try { await services.updateCaseVersioned(item.id, status, detail, item.version); await load(); setDetail(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Update failed.'); }
    finally { setBusy(false); }
  };
  return <WorkspaceShell role="care"><PageTop backHref="/care-team" eyebrow={item ? text('Support request', 'ಬೆಂಬಲ ವಿನಂತಿ') : text('Support request', 'ಬೆಂಬಲ ವಿನಂತಿ')} title={item ? item.id : text('Case detail', 'ಕೇಸ್ ವಿವರ')} description={text('Every status change is recorded. Updates do not place a telephone call.', 'ಪ್ರತಿ ಸ್ಥಿತಿ ಬದಲಾವಣೆ ದಾಖಲಾಗುತ್ತದೆ. ಸ್ವಯಂಚಾಲಿತ ಕರೆ ಮಾಡುವುದಿಲ್ಲ.')} /><div className="workspace-grid"><div className="grid-span-8"><div className="card">{error && <Notice tone="danger">{error}</Notice>}{!item ? <EmptyStateCard title={text('Case not found', 'ಕೇಸ್ ಸಿಕ್ಕಿಲ್ಲ')} description={text('Return to the queue to choose an existing case.', 'ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಕೇಸ್ ಆಯ್ಕೆ ಮಾಡಲು ಹಿಂದಿರುಗಿ.')} /> : <><div className="card-header"><h3>{item.reason}</h3><Badge tone={item.priority === 'urgent' ? 'danger' : 'rose'}>{item.priority}</Badge></div><p>{item.summary}</p><div className="status-row"><Badge tone="rose">{item.status}</Badge><Badge>{item.assigned_role}</Badge></div><p className="muted">{item.mother_id} · {new Date(item.created_at).toLocaleString()}</p>{canAssign && <div className="form-grid" style={{ marginTop: 20 }}>
            <SelectField label={text('Assign to approved care-team member', 'ಅನುಮೋದಿತ ಸಿಬ್ಬಂದಿಗೆ ನಿಯೋಜಿಸಿ')} value={selectedStaff} onChange={e => setSelectedStaff(e.target.value)}>
              <option value="">{text('Choose staff member', 'ಸಿಬ್ಬಂದಿಯನ್ನು ಆರಿಸಿ')}</option>
              {staffOptions.map(s => <option key={s.id} value={s.id}>{s.email} · {s.role}</option>)}
            </SelectField>
            <Button variant="secondary" disabled={!selectedStaff || assigning} onClick={() => { setAssigning(true); setError(''); void services.assignCase(id, selectedStaff).then(() => { setSelectedStaff(''); return load(); }).catch(e => setError(e instanceof Error ? e.message : 'Assignment failed.')).finally(() => setAssigning(false)); }}>{text('Assign case', 'ಕೇಸ್ ನಿಯೋಜಿಸಿ')}</Button>
          </div>}
          <div className="form-grid" style={{ marginTop: 20 }}>{item.allowed_transitions.length === 0 ? <Notice>{text('No status changes are available to you for this case.', 'ಈ ಕೇಸ್‌ಗೆ ನಿಮಗೆ ಯಾವುದೇ ಸ್ಥಿತಿ ಬದಲಾವಣೆ ಲಭ್ಯವಿಲ್ಲ.')}</Notice> : <SelectField label={text('Next status', 'ಮುಂದಿನ ಸ್ಥಿತಿ')} value={status} onChange={e => setStatus(e.target.value)}>{item.allowed_transitions.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}</SelectField>}<TextareaField label={text('Note for the audit log', 'ಕ್ರಿಯಾ ಟಿಪ್ಪಣಿ')} value={detail} onChange={e => setDetail(e.target.value)} rows={2} /><Button onClick={() => void save()} disabled={busy || !status}>{busy ? 'Saving…' : text('Save status', 'ಸ್ಥಿತಿ ಉಳಿಸಿ')}</Button></div></>}</div>{item && <CaseReportsPanel caseId={item.id} />}</div><div className="grid-span-4"><div className="card card--peach"><h3>{text('Audit history', 'ಕ್ರಿಯಾ ಇತಿಹಾಸ')}</h3>{audit.map((a, i) => <div key={`${i}-${a.created_at}`} style={{ marginTop: 14 }}><Badge>{a.action}</Badge><p style={{ fontSize: 12 }}>{a.actor} · {new Date(a.created_at).toLocaleString()}</p><p style={{ fontSize: 12 }}>{a.detail}</p></div>)}</div></div></div></WorkspaceShell>;
}

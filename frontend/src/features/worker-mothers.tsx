import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, CircleAlert, ClipboardList, Plus, Search, UserPlus, UsersRound } from 'lucide-react';
import { PageTop, WorkspaceShell } from '../components/Shells';
import { Badge, Button, EmptyStateCard, Field, Notice, SelectField, TextareaField } from '../components/ui';
import { useI18n } from '../i18n';
import {
  addDemoFollowUp,
  readDemoMothers,
  registerDemoMother,
  saveDemoMothers,
  updateDemoFollowUpStatus,
  validateMotherRegistration,
  type DemoMother,
  type FollowUpStatus,
  type MotherRegistrationInput,
} from '../lib/worker-demo';

type FollowUpFilter = 'all' | FollowUpStatus;

const localDate = (value: string, language: string) => new Date(`${value}T00:00:00`).toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN', { dateStyle: 'medium' });

export function WorkerMothersPage() {
  const { text, language } = useI18n();
  const pathname = window.location.pathname;
  const selectedId = pathname.startsWith('/worker/mothers/')
    ? decodeURIComponent(pathname.slice('/worker/mothers/'.length))
    : '';
  const [mothers, setMothers] = useState<DemoMother[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showRegistration, setShowRegistration] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FollowUpFilter>('all');

  const reload = () => {
    try {
      setMothers(readDemoMothers());
      setError('');
    } catch (e) {
      setError(translateDemoError(e instanceof Error ? e.message : '', text));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { reload(); }, []);

  const allFollowUps = mothers.flatMap(mother => mother.followUps);
  const pendingCount = allFollowUps.filter(item => item.status === 'pending').length;
  const completedCount = allFollowUps.filter(item => item.status === 'completed').length;
  const selectedMother = mothers.find(mother => mother.id === selectedId);
  const visibleMothers = useMemo(() => mothers.filter(mother => {
    const matchesText = `${mother.name} ${mother.id}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    const matchesFollowUp = filter === 'all' || mother.followUps.some(item => item.status === filter);
    return matchesText && matchesFollowUp;
  }), [mothers, query, filter]);

  const changeFollowUpStatus = (motherId: string, followUpId: string, status: FollowUpStatus) => {
    try {
      const updated = updateDemoFollowUpStatus(mothers, motherId, followUpId, status);
      saveDemoMothers(updated);
      setMothers(updated);
      setNotice(status === 'completed'
        ? text('Demo follow-up marked complete.', 'ಡೆಮೊ ಮುಂದಿನ ಭೇಟಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲಾಗಿದೆ.')
        : text('Demo follow-up reopened.', 'ಡೆಮೊ ಮುಂದಿನ ಭೇಟಿಯನ್ನು ಮತ್ತೆ ತೆರೆಯಲಾಗಿದೆ.'));
      setError('');
    } catch (e) {
      setError(translateDemoError(e instanceof Error ? e.message : '', text));
    }
  };

  const addFollowUp = (motherId: string, dueDate: string, note: string) => {
    try {
      setMothers(addDemoFollowUp(motherId, dueDate, note));
      setNotice(text('Demo follow-up added.', 'ಡೆಮೊ ಮುಂದಿನ ಭೇಟಿ ಸೇರಿಸಲಾಗಿದೆ.'));
      setError('');
      return true;
    } catch (e) {
      setError(translateDemoError(e instanceof Error ? e.message : '', text));
      return false;
    }
  };

  return <WorkspaceShell role="worker">
    {selectedId && loading ? <p role="status">{text('Loading demo profile…', 'ಡೆಮೊ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…')}</p> : selectedId ? <MotherRecordPage
      mother={selectedMother}
      language={language}
      error={error}
      notice={notice}
      onAddFollowUp={addFollowUp}
      onStatusChange={changeFollowUpStatus}
    /> : <>
      <PageTop eyebrow={text('ASHA worker workspace', 'ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯ ಕೆಲಸದ ಸ್ಥಳ')} title={text('Mother follow-ups', 'ತಾಯಂದಿರ ಮುಂದಿನ ಭೇಟಿಗಳು')} description={text('Register a demo record, find a mother, and keep follow-up status visible.', 'ಡೆಮೊ ದಾಖಲೆಯನ್ನು ಸೇರಿಸಿ, ತಾಯಿಯನ್ನು ಹುಡುಕಿ ಮತ್ತು ಮುಂದಿನ ಭೇಟಿಯ ಸ್ಥಿತಿಯನ್ನು ಗಮನಿಸಿ.')} />
      <Notice tone="warning">{text('Demo data only. These records are synthetic and saved in this browser; never enter real patient information.', 'ಡೆಮೊ ಮಾಹಿತಿ ಮಾತ್ರ. ಈ ಕೃತಕ ದಾಖಲೆಗಳು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತವೆ; ನಿಜವಾದ ರೋಗಿಯ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಬೇಡಿ.')}</Notice>
      {error && <Notice tone="danger">{error}</Notice>}
      {notice && <Notice tone="success">{notice}</Notice>}
      <div className="worker-stats" aria-label={text('Dashboard overview', 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಅವಲೋಕನ')}>
        <StatCard icon={<UsersRound size={20} />} label={text('Registered mothers', 'ನೋಂದಾಯಿತ ತಾಯಂದಿರು')} value={loading ? '…' : mothers.length} />
        <StatCard icon={<CalendarDays size={20} />} label={text('Pending follow-ups', 'ಬಾಕಿ ಮುಂದಿನ ಭೇಟಿಗಳು')} value={loading ? '…' : pendingCount} tone="peach" />
        <StatCard icon={<Check size={20} />} label={text('Completed follow-ups', 'ಪೂರ್ಣಗೊಂಡ ಮುಂದಿನ ಭೇಟಿಗಳು')} value={loading ? '…' : completedCount} tone="wash" />
      </div>
      <div className="worker-toolbar">
        <div className="worker-search"><Search size={18} aria-hidden="true" /><Field label={text('Search mothers', 'ತಾಯಂದಿರನ್ನು ಹುಡುಕಿ')} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={text('Search by demo name or ID', 'ಡೆಮೊ ಹೆಸರು ಅಥವಾ ID ಮೂಲಕ ಹುಡುಕಿ')} /></div>
        <SelectField label={text('Follow-up filter', 'ಮುಂದಿನ ಭೇಟಿ ಫಿಲ್ಟರ್')} value={filter} onChange={event => setFilter(event.target.value as FollowUpFilter)}>
          <option value="all">{text('All mothers', 'ಎಲ್ಲ ತಾಯಂದಿರು')}</option>
          <option value="pending">{text('Has pending follow-up', 'ಬಾಕಿ ಭೇಟಿ ಇದೆ')}</option>
          <option value="completed">{text('Has completed follow-up', 'ಪೂರ್ಣಗೊಂಡ ಭೇಟಿ ಇದೆ')}</option>
        </SelectField>
        <Button type="button" onClick={() => setShowRegistration(open => !open)} icon={showRegistration ? <ArrowLeft size={17} /> : <UserPlus size={17} />}>
          {showRegistration ? text('Close registration', 'ನೋಂದಣಿ ಮುಚ್ಚಿ') : text('Register a mother', 'ತಾಯಿಯನ್ನು ನೋಂದಾಯಿಸಿ')}
        </Button>
      </div>
      {showRegistration && <MotherRegistrationForm onSaved={mother => {
        setMothers(current => [mother, ...current]);
        setShowRegistration(false);
        setNotice(text('Demo mother record registered.', 'ಡೆಮೊ ತಾಯಿಯ ದಾಖಲೆ ನೋಂದಾಯಿಸಲಾಗಿದೆ.'));
        setError('');
      }} onError={setError} />}
      <section className="card worker-records" aria-labelledby="worker-mothers-heading">
        <div className="card-header"><div><h2 id="worker-mothers-heading">{text('Mother records', 'ತಾಯಿಯ ದಾಖಲೆಗಳು')}</h2><p>{text('All entries shown here are synthetic demo records.', 'ಇಲ್ಲಿ ತೋರಿಸಿರುವ ಎಲ್ಲ ದಾಖಲೆಗಳು ಕೃತಕ ಡೆಮೊ ದಾಖಲೆಗಳು.')}</p></div><ClipboardList size={22} color="var(--berry)" /></div>
        {loading ? <p role="status">{text('Loading demo records…', 'ಡೆಮೊ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…')}</p>
          : visibleMothers.length === 0 ? <EmptyStateCard icon={<CircleAlert size={22} />} title={text('No matching demo records', 'ಹೊಂದಾಣಿಕೆಯ ಡೆಮೊ ದಾಖಲೆಗಳಿಲ್ಲ')} description={text('Try a different search or filter, or register a synthetic demo record.', 'ಬೇರೆ ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್ ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ಕೃತಕ ಡೆಮೊ ದಾಖಲೆಯನ್ನು ಸೇರಿಸಿ.')} />
            : <div className="worker-record-list">{visibleMothers.map(mother => <MotherListItem key={mother.id} mother={mother} language={language} />)}</div>}
      </section>
    </>}
  </WorkspaceShell>;
}

function StatCard({ icon, label, value, tone = 'white' }: { icon: React.ReactNode; label: string; value: number | string; tone?: 'white' | 'peach' | 'wash' }) {
  return <article className={`worker-stat worker-stat--${tone}`}><span className="worker-stat__icon">{icon}</span><div><strong>{value}</strong><span>{label}</span></div></article>;
}

function MotherListItem({ mother, language }: { mother: DemoMother; language: string }) {
  const { text } = useI18n();
  const pending = mother.followUps.filter(item => item.status === 'pending').length;
  const completed = mother.followUps.filter(item => item.status === 'completed').length;
  return <article className="worker-record">
    <div className="worker-record__identity"><span className="worker-record__avatar"><UsersRound size={20} /></span><div><h3>{mother.name}</h3><p>{text('Demo ID', 'ಡೆಮೊ ID')}: {mother.id} · {mother.age} · {mother.language === 'kn' ? 'ಕನ್ನಡ' : 'English'}</p></div></div>
    <div className="worker-record__meta"><span>{text('Delivery date', 'ಹೆರಿಗೆಯ ದಿನಾಂಕ')}: {localDate(mother.deliveryDate, language)}</span><Badge tone={pending ? 'peach' : 'success'}>{pending ? `${pending} ${text('pending', 'ಬಾಕಿ')}` : text('No pending follow-up', 'ಬಾಕಿ ಭೇಟಿ ಇಲ್ಲ')}</Badge><small>{completed} {text('completed', 'ಪೂರ್ಣ')}</small></div>
    <a className="button button--secondary" href={`/worker/mothers/${encodeURIComponent(mother.id)}`}>{text('Open demo profile', 'ಡೆಮೊ ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ')} <ArrowUpRight size={16} /></a>
  </article>;
}

function MotherRegistrationForm({ onSaved, onError }: { onSaved: (mother: DemoMother) => void; onError: (message: string) => void }) {
  const { text } = useI18n();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [language, setLanguage] = useState<'en' | 'kn'>('kn');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const input: MotherRegistrationInput = { name, age: Number(age), language, deliveryDate };
    const errors = validateMotherRegistration(input);
    if (errors.length || !consent) {
      onError(errors.length
        ? errors.map(message => translateRegistrationError(message, text)).join(' ')
        : text('Confirm the demo-only notice before saving.', 'ಉಳಿಸುವ ಮೊದಲು ಡೆಮೊ ಸೂಚನೆಯನ್ನು ದೃಢಪಡಿಸಿ.'));
      return;
    }
    setBusy(true);
    try {
      onSaved(registerDemoMother(input));
    } catch (e) {
      onError(translateDemoError(e instanceof Error ? e.message : '', text));
    } finally {
      setBusy(false);
    }
  };

  return <form className="card form-card worker-registration" onSubmit={submit} noValidate>
    <h2>{text('Register a demo mother', 'ಡೆಮೊ ತಾಯಿಯನ್ನು ನೋಂದಾಯಿಸಿ')}</h2>
    <p>{text('Use synthetic details only. This demonstration does not create a backend patient record.', 'ಕೃತಕ ವಿವರಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ. ಈ ಡೆಮೊ ಬ್ಯಾಕೆಂಡ್ ರೋಗಿ ದಾಖಲೆಯನ್ನು ರಚಿಸುವುದಿಲ್ಲ.')}</p>
    <div className="form-grid">
      <Field label={text('Demo name', 'ಡೆಮೊ ಹೆಸರು')} value={name} onChange={event => setName(event.target.value)} maxLength={100} required />
      <Field label={text('Age', 'ವಯಸ್ಸು')} type="number" min={10} max={120} step={1} value={age} onChange={event => setAge(event.target.value)} required />
      <SelectField label={text('Preferred language', 'ಆದ್ಯತೆಯ ಭಾಷೆ')} value={language} onChange={event => setLanguage(event.target.value as 'en' | 'kn')}><option value="kn">ಕನ್ನಡ</option><option value="en">English</option></SelectField>
      <Field label={text('Delivery date', 'ಹೆರಿಗೆಯ ದಿನಾಂಕ')} type="date" value={deliveryDate} onChange={event => setDeliveryDate(event.target.value)} required />
      <label className="checkbox"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /><span className="checkbox__box"><Check size={14} /></span><span><strong>{text('I will use synthetic demo details only', 'ಕೃತಕ ಡೆಮೊ ವಿವರಗಳನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತೇನೆ')}</strong></span></label>
      <Button type="submit" disabled={busy || !consent} icon={<Plus size={17} />}>{busy ? text('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…') : text('Save demo record', 'ಡೆಮೊ ದಾಖಲೆಯನ್ನು ಉಳಿಸಿ')}</Button>
    </div>
  </form>;
}

function translateRegistrationError(message: string, text: (english: string, kannada: string) => string): string {
  if (message.includes('name')) return text('Enter the mother’s name.', 'ತಾಯಿಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.');
  if (message.includes('age')) return text('Enter an age from 10 to 120.', '10ರಿಂದ 120ರೊಳಗಿನ ವಯಸ್ಸನ್ನು ನಮೂದಿಸಿ.');
  if (message.includes('language')) return text('Choose a language.', 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
  if (message.includes('future')) return text('Delivery date cannot be in the future.', 'ಹೆರಿಗೆಯ ದಿನಾಂಕ ಭವಿಷ್ಯದಲ್ಲಿರಬಾರದು.');
  return text('Choose a valid delivery date.', 'ಸರಿಯಾದ ಹೆರಿಗೆಯ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
}

function translateDemoError(message: string, text: (english: string, kannada: string) => string): string {
  if (message.includes('Choose a valid follow-up date')) return text('Choose a valid follow-up date.', 'ಸರಿಯಾದ ಮುಂದಿನ ಭೇಟಿಯ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.');
  if (message.includes('cannot be in the past')) return text('Follow-up date cannot be in the past.', 'ಮುಂದಿನ ಭೇಟಿಯ ದಿನಾಂಕ ಹಿಂದಿನದಾಗಿರಬಾರದು.');
  if (message.includes('short follow-up note')) return text('Add a short follow-up note.', 'ಚಿಕ್ಕ ಮುಂದಿನ ಭೇಟಿ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ.');
  if (message.includes('Mother record was not found')) return text('Mother record was not found in the demo data.', 'ಡೆಮೊ ಮಾಹಿತಿಯಲ್ಲಿ ತಾಯಿಯ ದಾಖಲೆ ಸಿಗಲಿಲ್ಲ.');
  if (message.includes('Follow-up was not found')) return text('Follow-up was not found in the demo data.', 'ಡೆಮೊ ಮಾಹಿತಿಯಲ್ಲಿ ಮುಂದಿನ ಭೇಟಿ ಸಿಗಲಿಲ್ಲ.');
  if (message.includes('unsupported format')) return text('Demo records have an unsupported format. Clear this browser’s MaaSaathi demo data and try again.', 'ಡೆಮೊ ದಾಖಲೆಗಳ ಸ್ವರೂಪ ಸರಿಯಿಲ್ಲ. ಈ ಬ್ರೌಸರ್‌ನ MaaSaathi ಡೆಮೊ ಮಾಹಿತಿಯನ್ನು ತೆರವುಗೊಳಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
  if (message.includes('could not be read')) return text('Demo records could not be read. Clear this browser’s MaaSaathi demo data and try again.', 'ಡೆಮೊ ದಾಖಲೆಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಈ ಬ್ರೌಸರ್‌ನ MaaSaathi ಡೆಮೊ ಮಾಹಿತಿಯನ್ನು ತೆರವುಗೊಳಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.');
  return message || text('The demo action could not be completed.', 'ಡೆಮೊ ಕ್ರಿಯೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.');
}

function MotherRecordPage({ mother, language, error, notice, onAddFollowUp, onStatusChange }: {
  mother: DemoMother | undefined;
  language: string;
  error: string;
  notice: string;
  onAddFollowUp: (motherId: string, dueDate: string, note: string) => boolean;
  onStatusChange: (motherId: string, followUpId: string, status: FollowUpStatus) => void;
}) {
  const { text } = useI18n();
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  if (!mother) return <>
    <PageTop backHref="/worker/mothers" title={text('Demo profile not found', 'ಡೆಮೊ ಪ್ರೊಫೈಲ್ ಸಿಗಲಿಲ್ಲ')} />
    {error && <Notice tone="danger">{error}</Notice>}
    <EmptyStateCard title={text('This demo record is unavailable', 'ಈ ಡೆಮೊ ದಾಖಲೆ ಲಭ್ಯವಿಲ್ಲ')} description={text('Return to the mother list and choose an existing demo record.', 'ತಾಯಿಯ ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಿ ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಡೆಮೊ ದಾಖಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.')} />
  </>;

  const submitFollowUp = (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    if (onAddFollowUp(mother.id, dueDate, note)) {
      setDueDate('');
      setNote('');
    }
    setBusy(false);
  };

  return <>
    <PageTop backHref="/worker/mothers" eyebrow={text('Synthetic demo record', 'ಕೃತಕ ಡೆಮೊ ದಾಖಲೆ')} title={mother.name} description={text('This profile is stored only as local demo data. Do not treat it as a real patient record.', 'ಈ ಪ್ರೊಫೈಲ್ ಸ್ಥಳೀಯ ಡೆಮೊ ಮಾಹಿತಿಯಾಗಿ ಮಾತ್ರ ಉಳಿಸಲಾಗಿದೆ. ಇದನ್ನು ನಿಜವಾದ ರೋಗಿಯ ದಾಖಲೆ ಎಂದು ಪರಿಗಣಿಸಬೇಡಿ.')} />
    <Notice tone="warning">{text('Demo data only. No real patient information should be entered here.', 'ಡೆಮೊ ಮಾಹಿತಿ ಮಾತ್ರ. ಇಲ್ಲಿ ನಿಜವಾದ ರೋಗಿಯ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಬೇಡಿ.')}</Notice>
    {error && <Notice tone="danger">{error}</Notice>}
    {notice && <Notice tone="success">{notice}</Notice>}
    <section className="card worker-profile">
      <div className="card-header"><div><h2>{text('Demo mother details', 'ಡೆಮೊ ತಾಯಿಯ ವಿವರಗಳು')}</h2><p>{text('Demo ID', 'ಡೆಮೊ ID')}: {mother.id}</p></div><Badge tone="rose">{mother.language === 'kn' ? 'ಕನ್ನಡ' : 'English'}</Badge></div>
      <div className="worker-profile__facts"><p><strong>{text('Age', 'ವಯಸ್ಸು')}</strong>{mother.age}</p><p><strong>{text('Delivery date', 'ಹೆರಿಗೆಯ ದಿನಾಂಕ')}</strong>{localDate(mother.deliveryDate, language)}</p><p><strong>{text('Registered', 'ನೋಂದಾಯಿಸಿದ ದಿನಾಂಕ')}</strong>{new Date(mother.registeredAt).toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN', { dateStyle: 'medium' })}</p></div>
    </section>
    <section className="card worker-followups">
      <div className="card-header"><div><h2>{text('Follow-up history', 'ಮುಂದಿನ ಭೇಟಿಗಳ ಇತಿಹಾಸ')}</h2><p>{mother.followUps.length} {text('demo follow-ups', 'ಡೆಮೊ ಮುಂದಿನ ಭೇಟಿಗಳು')}</p></div><CalendarDays size={22} color="var(--berry)" /></div>
      {mother.followUps.length === 0 ? <EmptyStateCard icon={<CalendarDays size={22} />} title={text('No follow-ups recorded', 'ಮುಂದಿನ ಭೇಟಿ ದಾಖಲಾಗಿಲ್ಲ')} description={text('Add a demo follow-up below to begin tracking.', 'ಟ್ರ್ಯಾಕಿಂಗ್ ಆರಂಭಿಸಲು ಕೆಳಗೆ ಡೆಮೊ ಮುಂದಿನ ಭೇಟಿ ಸೇರಿಸಿ.')} />
        : <div className="worker-followup-list">{[...mother.followUps].sort((a, b) => b.dueDate.localeCompare(a.dueDate)).map(item => <article className="worker-followup" key={item.id}>
          <div><p>{item.note}</p><small>{text('Due', 'ನಿಗದಿತ ದಿನ')}: {localDate(item.dueDate, language)}{item.completedAt && ` · ${text('Completed', 'ಪೂರ್ಣಗೊಂಡಿದೆ')}: ${new Date(item.completedAt).toLocaleDateString(language === 'kn' ? 'kn-IN' : 'en-IN')}`}</small></div>
          <Badge tone={item.status === 'completed' ? 'success' : 'peach'}>{item.status === 'completed' ? text('Completed', 'ಪೂರ್ಣಗೊಂಡಿದೆ') : text('Pending', 'ಬಾಕಿ')}</Badge>
          <Button type="button" variant="secondary" onClick={() => onStatusChange(mother.id, item.id, item.status === 'pending' ? 'completed' : 'pending')}>{item.status === 'pending' ? text('Mark complete', 'ಪೂರ್ಣವೆಂದು ಗುರುತಿಸಿ') : text('Reopen', 'ಮತ್ತೆ ತೆರೆಯಿರಿ')}</Button>
        </article>)}</div>}
    </section>
    <form className="card form-card worker-add-followup" onSubmit={submitFollowUp}>
      <h2>{text('Add a follow-up', 'ಮುಂದಿನ ಭೇಟಿ ಸೇರಿಸಿ')}</h2>
      <p>{text('This reminder is saved to local demo data only.', 'ಈ ನೆನಪನ್ನು ಸ್ಥಳೀಯ ಡೆಮೊ ಮಾಹಿತಿಯಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ.')}</p>
      <div className="form-grid">
        <Field label={text('Follow-up date', 'ಮುಂದಿನ ಭೇಟಿಯ ದಿನಾಂಕ')} type="date" min={new Date().toISOString().slice(0, 10)} value={dueDate} onChange={event => setDueDate(event.target.value)} required />
        <TextareaField label={text('Follow-up note', 'ಮುಂದಿನ ಭೇಟಿಯ ಟಿಪ್ಪಣಿ')} value={note} onChange={event => setNote(event.target.value)} maxLength={300} rows={3} required />
        <Button type="submit" disabled={busy || !dueDate || !note.trim()} icon={<Plus size={17} />}>{text('Save demo follow-up', 'ಡೆಮೊ ಮುಂದಿನ ಭೇಟಿಯನ್ನು ಉಳಿಸಿ')}</Button>
      </div>
    </form>
  </>;
}

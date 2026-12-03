import { useEffect, useState } from 'react';
import { Clock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PageTop, PublicShell } from '../components/Shells';
import { Badge, Button, EmptyStateCard, Notice } from '../components/ui';
import { useI18n } from '../i18n';
import { services, type AuthUser } from '../integrations/api/services';
import { homeFor } from '../lib/access';

export function StaffStatusPage({ user }: { user: AuthUser | null }) {
  const { text } = useI18n();
  const status = user?.staff_status;
  const copy: Record<string, [string, string]> = {
    invited: [text('Invitation not yet accepted', 'ಆಹ್ವಾನವನ್ನು ಇನ್ನೂ ಸ್ವೀಕರಿಸಿಲ್ಲ'), text('Open the invitation link sent to the email address invited by your administrator.', 'ನಿರ್ವಾಹಕರು ಆಹ್ವಾನಿಸಿದ ಇಮೇಲ್ ವಿಳಾಸಕ್ಕೆ ಬಂದ ಲಿಂಕ್ ತೆರೆಯಿರಿ.')],
    pending_review: [text('Awaiting administrator approval', 'ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ'), text('You can’t see any mother or case information until an administrator approves your account. You’ll need to sign in again after approval.', 'ನಿರ್ವಾಹಕರು ಅನುಮೋದಿಸುವವರೆಗೆ ಯಾವುದೇ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ಅನುಮೋದನೆಯ ನಂತರ ಮತ್ತೆ sign in ಮಾಡಿ.')],
    approved: [text('Account approved', 'ಖಾತೆ ಅನುಮೋದಿತ'), text('Your workspace is ready.', 'ನಿಮ್ಮ workspace ಸಿದ್ಧವಾಗಿದೆ.')],
    suspended: [text('Staff access suspended', 'ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶ ಅಮಾನತುಗೊಂಡಿದೆ'), text('Protected care-team tools are unavailable. Contact your administrator for next steps.', 'ಸಂರಕ್ಷಿತ ಆರೈಕೆ ತಂಡದ ಸಾಧನಗಳು ಲಭ್ಯವಿಲ್ಲ. ಮುಂದಿನ ಹಂತಗಳಿಗಾಗಿ ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.')],
    revoked: [text('Staff access revoked', 'ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶ ರದ್ದಾಗಿದೆ'), text('This staff account cannot access protected care-team tools. Contact your administrator if you believe this is an error.', 'ಈ ಸಿಬ್ಬಂದಿ ಖಾತೆಗೆ ಸಂರಕ್ಷಿತ ಸಾಧನಗಳ ಪ್ರವೇಶವಿಲ್ಲ. ಇದು ತಪ್ಪೆಂದು ಭಾವಿಸಿದರೆ ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.')],
  };
  const needsIdentity = !!user?.identity_assurance_required;
  const [title, body] = needsIdentity
    ? [text('Organisation verification required', 'ಸಂಸ್ಥೆಯ ಪರಿಶೀಲನೆ ಅಗತ್ಯ'), text('This role needs the organisation identity verification configured by your administrator. Contact them for the required sign-in steps.', 'ಈ ಪಾತ್ರಕ್ಕೆ ನಿರ್ವಾಹಕರು ಹೊಂದಿಸಿದ ಸಂಸ್ಥೆಯ ಗುರುತು ಪರಿಶೀಲನೆ ಅಗತ್ಯ. ಸೈನ್ ಇನ್ ಹಂತಗಳಿಗಾಗಿ ಅವರನ್ನು ಸಂಪರ್ಕಿಸಿ.')]
    : copy[status ?? ''] ?? [text('No staff account', 'ಸಿಬ್ಬಂದಿ ಖಾತೆ ಇಲ್ಲ'), text('This account is not registered as care-team staff.', 'ಈ ಖಾತೆ ಆರೈಕೆ ತಂಡದ ಸಿಬ್ಬಂದಿಯಾಗಿ ನೋಂದಾಯಿಸಿಲ್ಲ.')];
  const ready = status === 'approved' && !needsIdentity;
  const statusLabel = needsIdentity
    ? text('Organisation verification required', 'ಸಂಸ್ಥೆಯ ಪರಿಶೀಲನೆ ಅಗತ್ಯ')
    : status?.replaceAll('_', ' ') ?? text('No staff application linked', 'ಸಿಬ್ಬಂದಿ ಅರ್ಜಿ ಲಿಂಕ್ ಆಗಿಲ್ಲ');
  return <PublicShell><main className="inner-public"><div className="container"><PageTop eyebrow={text('Staff access', 'ಸಿಬ್ಬಂದಿ ಪ್ರವೇಶ')} title={title} description={body} />
    <div className="card form-card staff-status-card">
      <div className="card-header"><div><h2>{text('Application and access overview', 'ಅರ್ಜಿ ಮತ್ತು ಪ್ರವೇಶದ ಅವಲೋಕನ')}</h2><p>{text('Your professional access details and current verification state.', 'ನಿಮ್ಮ ವೃತ್ತಿಪರ ಪ್ರವೇಶದ ವಿವರಗಳು ಮತ್ತು ಪ್ರಸ್ತುತ ಪರಿಶೀಲನಾ ಸ್ಥಿತಿ.')}</p></div>{ready ? <ShieldCheck size={24} color="var(--berry)" /> : status === 'pending_review' ? <Clock size={24} color="var(--berry)" /> : <ShieldAlert size={24} color="var(--berry)" />}</div>
      <div className="staff-status-card__state"><span>{text('Current status', 'ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ')}</span><Badge tone={ready ? 'success' : status === 'suspended' || status === 'revoked' ? 'danger' : 'peach'}>{statusLabel}</Badge></div>
      <dl className="care-application-details">
        <div><dt>{text('Professional', 'ವೃತ್ತಿಪರ')}</dt><dd>{user?.name || text('Not available', 'ಲಭ್ಯವಿಲ್ಲ')}</dd></div>
        <div><dt>{text('Account email', 'ಖಾತೆಯ ಇಮೇಲ್')}</dt><dd>{user?.email || text('Not available', 'ಲಭ್ಯವಿಲ್ಲ')}</dd></div>
        <div><dt>{text('Assigned staff role', 'ನಿಯೋಜಿತ ಸಿಬ್ಬಂದಿ ಪಾತ್ರ')}</dt><dd>{user?.staff_role?.replaceAll('_', ' ') || text('Not assigned', 'ನಿಯೋಜಿಸಿಲ್ಲ')}</dd></div>
        <div><dt>{text('Verification', 'ಪರಿಶೀಲನೆ')}</dt><dd>{needsIdentity ? text('Organisation identity check required', 'ಸಂಸ್ಥೆಯ ಗುರುತು ಪರಿಶೀಲನೆ ಅಗತ್ಯ') : status === 'approved' ? text('Administrator approved', 'ನಿರ್ವಾಹಕರು ಅನುಮೋದಿಸಿದ್ದಾರೆ') : status === 'pending_review' ? text('Awaiting administrator review', 'ನಿರ್ವಾಹಕರ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ') : text('Not verified', 'ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ')}</dd></div>
      </dl>
      {status === 'pending_review' && <Notice tone="warning">{text('Next steps: wait for an administrator to verify your role. Do not access or request mother records while approval is pending. Sign in again after approval.', 'ಮುಂದಿನ ಹಂತಗಳು: ನಿರ್ವಾಹಕರು ನಿಮ್ಮ ಪಾತ್ರವನ್ನು ಪರಿಶೀಲಿಸುವವರೆಗೆ ಕಾಯಿರಿ. ಅನುಮೋದನೆ ಬಾಕಿಯಿರುವಾಗ ತಾಯಿಯ ದಾಖಲೆಗಳನ್ನು ಪ್ರವೇಶಿಸಬೇಡಿ. ಅನುಮೋದನೆಯ ನಂತರ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.')}</Notice>}
      {status === 'invited' && <Notice tone="warning">{text('Next steps: open the invitation link while signed in with the invited account, then wait for administrator approval.', 'ಮುಂದಿನ ಹಂತಗಳು: ಆಹ್ವಾನಿತ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಆಗಿರುವಾಗ ಆಹ್ವಾನ ಲಿಂಕ್ ತೆರೆಯಿರಿ, ನಂತರ ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆಗಾಗಿ ಕಾಯಿರಿ.')}</Notice>}
      {needsIdentity && <Notice tone="warning">{text('Next steps: sign out, then use the required organisation account with 2-step verification. Protected workspace access remains blocked.', 'ಮುಂದಿನ ಹಂತಗಳು: ಸೈನ್ ಔಟ್ ಮಾಡಿ, ನಂತರ 2-ಹಂತದ ಪರಿಶೀಲನೆಯಿರುವ ಸಂಸ್ಥೆಯ ಖಾತೆ ಬಳಸಿ. ಸಂರಕ್ಷಿತ ಕಾರ್ಯಸ್ಥಳದ ಪ್ರವೇಶ ನಿರ್ಬಂಧಿತವಾಗಿರುತ್ತದೆ.')}</Notice>}
      {(status === 'suspended' || status === 'revoked') && <Notice tone="danger">{text('Next steps: contact your administrator. Do not attempt to open protected records.', 'ಮುಂದಿನ ಹಂತಗಳು: ನಿಮ್ಮ ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ. ಸಂರಕ್ಷಿತ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಲು ಪ್ರಯತ್ನಿಸಬೇಡಿ.')}</Notice>}
      {ready && <Notice tone="success">{text('Verification complete. Your approved workspace is available.', 'ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಂಡಿದೆ. ಅನುಮೋದಿತ ಕಾರ್ಯಸ್ಥಳ ಲಭ್ಯವಿದೆ.')}</Notice>}
      <div className="status-row">{ready
        ? <a className="button button--primary" href={homeFor(user)}>{text('Open workspace', 'Workspace ತೆರೆಯಿರಿ')}</a>
        : <Button variant="secondary" onClick={() => void services.logout().then(() => window.location.assign('/sign-in'))}>{text('Sign out', 'Sign out')}</Button>}</div>
    </div>
  </div></main></PublicShell>;
}

/** Invitation token travels in the URL fragment so it never reaches server logs or Referer headers. */
export function StaffAcceptPage({ user: _user }: { user: AuthUser | null }) {
  const { text } = useI18n();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState('');
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token') ?? '';
  useEffect(() => { if (token) window.history.replaceState({}, '', '/staff/accept'); }, [token]);
  const [heldToken] = useState(token);
  const accept = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 14 || password !== confirmed) { setState('error'); setMessage('Choose a matching password of at least 14 characters.'); return; }
    setState('busy');
    try { await services.acceptInvitation(heldToken, password); setState('done'); setPassword(''); setConfirmed(''); }
    catch (e) { setState('error'); setMessage(e instanceof Error ? e.message : 'Could not accept the invitation.'); }
  };
  return <PublicShell><main className="inner-public"><div className="container"><PageTop eyebrow={text('Care-team invitation', 'ಆರೈಕೆ ತಂಡದ ಆಹ್ವಾನ')} title={text('Accept your invitation', 'ಆಹ್ವಾನವನ್ನು ಸ್ವೀಕರಿಸಿ')} description={text('Set your staff password. Your administrator must approve your access before you can see case records.', 'ಸಿಬ್ಬಂದಿ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ. ಪ್ರಕರಣಗಳಿಗೆ ಪ್ರವೇಶಕ್ಕೆ ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆ ಅಗತ್ಯ.')} />
    <div className="card form-card">
      {!heldToken && <Notice tone="danger">{text('This link has no invitation token.', 'ಈ ಲಿಂಕ್‌ನಲ್ಲಿ ಆಹ್ವಾನ token ಇಲ್ಲ.')}</Notice>}
      {heldToken && state !== 'done' && <form className="form-grid" onSubmit={e => void accept(e)}>
        <label className="field"><span className="field__label">{text('Create password (14+ characters)', 'ಹೊಸ ಪಾಸ್‌ವರ್ಡ್')}</span><input className="input" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} required minLength={14} /></label>
        <label className="field"><span className="field__label">{text('Confirm password', 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢಪಡಿಸಿ')}</span><input className="input" type="password" autoComplete="new-password" value={confirmed} onChange={e => setConfirmed(e.target.value)} required minLength={14} /></label>
        <Button type="submit" disabled={state === 'busy'}>{state === 'busy' ? 'Saving…' : text('Accept invitation', 'ಆಹ್ವಾನ ಸ್ವೀಕರಿಸಿ')}</Button>
        {state === 'error' && <Notice tone="danger">{message}</Notice>}
      </form>}
      {state === 'done' && <Notice tone="success">{text('Password saved. Await administrator approval, then sign in using your staff credentials.', 'ಪಾಸ್‌ವರ್ಡ್ ಉಳಿಸಲಾಗಿದೆ. ಅನುಮೋದನೆ ನಂತರ ಸಿಬ್ಬಂದಿ ವಿವರಗಳಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ.')}</Notice>}
    </div></div></main></PublicShell>;
}

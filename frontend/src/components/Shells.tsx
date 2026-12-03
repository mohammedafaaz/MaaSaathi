import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, Globe2, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { Brand } from './Brand';
import { useI18n } from '../i18n';
import { services } from '../integrations/api/services';
import { ModeBadge } from './ModeBadge';
import { useAuth } from './AuthContext';
import { homeFor, publicStaffLinksVisible } from '../lib/access';

const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
  event.preventDefault();
  window.history.pushState({}, '', href);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

type Theme = 'light' | 'dark';
const THEME_KEY = 'maasaathi-theme';

function readTheme(): Theme {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function ThemeToggle() {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme>(readTheme);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage restrictions should not prevent changing the current theme.
    }
  }, [theme]);

  return <button className="theme-toggle" type="button" onClick={() => setTheme(nextTheme)} aria-label={t(nextTheme === 'dark' ? 'darkMode' : 'lightMode')} aria-pressed={theme === 'dark'} title={t(nextTheme === 'dark' ? 'darkMode' : 'lightMode')}><span className="theme-toggle__icon" aria-hidden="true">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</span></button>;
}

export function PublicNav() {
  const { language, setLanguage, t, text } = useI18n();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const showStaffLinks = publicStaffLinksVisible(user, loading);
  const links = [
    ['/how-it-works', t('howItWorks')],
    [user ? '/mother/register' : '/sign-up', t('forMothers')],
    ...(showStaffLinks ? [['/worker', t('forWorkers')], ['/care-team/apply', t('joinCare')]] : []),
  ];
  const workspaceLabel = !user ? '' : user.account_type === 'mother'
    ? text('Mother space', 'ತಾಯಿಯ ಸ್ಥಳ')
    : user.staff_status !== 'approved' || user.identity_assurance_required
      ? text('Staff status', 'ಸಿಬ್ಬಂದಿ ಸ್ಥಿತಿ')
      : user.role === 'worker'
        ? text('Worker workspace', 'ಕಾರ್ಯಕರ್ತರ ಸ್ಥಳ')
        : user.role === 'admin' || user.role === 'auditor'
          ? text('Administration', 'ಆಡಳಿತ')
          : text('Care-team workspace', 'ಆರೈಕೆ ತಂಡದ ಸ್ಥಳ');
  const signOut = async () => {
    try {
      await services.logout();
      window.location.assign('/');
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : 'Sign out failed.');
    }
  };
  return <header className="public-nav"><div className="container public-nav__inner"><a href="/" onClick={(e) => go(e, '/')}><Brand /></a><button className="icon-button public-nav__menu" aria-label={open ? t('close') : t('menu')} onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button><nav className={`public-nav__links ${open ? 'is-open' : ''}`} aria-label="Primary"><div className="public-nav__main">{links.map(([href, label]) => <a key={href} href={href} onClick={(e) => { setOpen(false); go(e, href); }}>{label}</a>)}</div><div className="public-nav__actions"><ModeBadge /><ThemeToggle /><div className="language-switch" aria-label={t('language')}><Globe2 size={15} /><button className={language === 'en' ? 'is-active' : ''} onClick={() => setLanguage('en')}>EN</button><span>/</span><button className={language === 'kn' ? 'is-active' : ''} onClick={() => setLanguage('kn')}>ಕನ್ನಡ</button></div>{!loading && (user ? <><a className="nav-signin" href={homeFor(user)} onClick={(e) => { setOpen(false); go(e, homeFor(user)); }}>{workspaceLabel}</a><button className="nav-signin nav-signout" type="button" onClick={() => void signOut()}>{text('Sign out', 'ಸೈನ್ ಔಟ್')}</button></> : <><a className="nav-signin" href="/sign-in" onClick={(e) => { setOpen(false); go(e, '/sign-in'); }}>{t('signIn')}</a><a className="nav-signin" href="/sign-up" onClick={(e) => { setOpen(false); go(e, '/sign-up'); }}>{text('Create account', 'ಖಾತೆ ರಚಿಸಿ')}</a></>)}</div></nav>{signOutError && <p className="field__error" role="alert">{signOutError}</p>}</div></header>;
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return <div className="site-shell"><PublicNav />{children}</div>;
}

const motherPrimaryLinks = [['/mother/home', 'Home'], ['/mother/talk', 'Talk'], ['/mother/recovery', 'My care'], ['/mother/support', 'Support'], ['/mother/privacy', 'Privacy']];
export function WorkspaceShell({ children, role = 'mother' }: { children: React.ReactNode; role?: 'mother' | 'worker' | 'care' | 'admin' }) {
  const { t, language, setLanguage, text } = useI18n();
  const { user } = useAuth();
  const perms = new Set(user?.permissions ?? []);
  const adminLink = perms.has('staff.manage') || perms.has('staff.applications.review') || perms.has('audit.read') ? [['/admin/staff', 'Staff admin']] : [];
  const caseLink = perms.has('case.read.all') || perms.has('case.read.assigned') ? [['/care-team', 'Case queue']] : [];
  const [open, setOpen] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const current = window.location.pathname;
  const motherCareLinks = [['/mother/feel-better', t('feelBetter')], ['/mother/guide', text('Care guide', 'ಆರೈಕೆ ಮಾರ್ಗದರ್ಶಿ')]];
  const links = role === 'mother' ? motherPrimaryLinks.map(([href, label]) => [href, label === 'Home' ? t('home') : label === 'Talk' ? t('talk') : label === 'My care' ? textForCare(t) : label === 'Support' ? t('support') : label === 'Reports' ? (language === 'kn' ? 'ವರದಿಗಳು' : 'Reports') : (language === 'kn' ? 'ಗೌಪ್ಯತೆ' : 'Privacy')]) : role === 'worker' ? [['/worker/dashboard', text('My work', 'ನನ್ನ ಕೆಲಸ')], ['/worker/mothers', text('Mother follow-ups', 'ತಾಯಿಯ ಮುಂದಿನ ಭೇಟಿಗಳು')], ['/worker/enrol', text('Assisted enrolment', 'ಸಹಾಯದ ನೋಂದಣಿ')]] : role === 'admin' ? [...caseLink, ...adminLink] : [['/care-team', 'Case queue'], ...adminLink, ['/care-team/apply', 'Join the team']];
  const roleName = role === 'mother' ? 'Mother space' : role === 'worker' ? 'Health worker space' : role === 'admin' ? 'Administration' : 'Care team space';
  const homeHref = role === 'mother' ? '/mother/home' : role === 'worker' ? '/worker/dashboard' : role === 'admin' ? '/admin/staff' : '/care-team';
  const signOut = async () => {
    try { await services.logout(); window.location.assign('/sign-in'); }
    catch (error) { setSignOutError(error instanceof Error ? error.message : 'Sign out failed.'); }
  };
  return (
    <div className="workspace">
      <header className="workspace__top">
        <div className="container workspace__top-inner">
          <a href={homeHref} onClick={(e) => go(e, homeHref)}><Brand /></a>
          <div className="workspace__role">{roleName}</div>
          <div className="workspace__top-actions">
            <ModeBadge />
            <ThemeToggle />
            <div className="language-switch">
              <Globe2 size={15} />
              <button className={language === 'en' ? 'is-active' : ''} onClick={() => setLanguage('en')}>EN</button>
              <span>/</span>
              <button className={language === 'kn' ? 'is-active' : ''} onClick={() => setLanguage('kn')}>ಕನ್ನಡ</button>
            </div>
            <button className="avatar-button workspace__logout" type="button" aria-label={text('Sign out', 'ಸೈನ್ ಔಟ್')} title={text('Sign out', 'ಸೈನ್ ಔಟ್')} onClick={() => void signOut()}>
              <LogOut size={17} />
              <span>{text('Sign out', 'ಸೈನ್ ಔಟ್')}</span>
            </button>
            <button className="icon-button workspace__menu" aria-label="Open workspace navigation" onClick={() => setOpen(!open)}>{open ? <X size={21} /> : <Menu size={21} />}</button>
          </div>
        </div>
      </header>
      {signOutError && <p className="field__error" role="alert">{signOutError}</p>}
      <div className="workspace__body container">
        <aside className={`workspace__sidebar ${open ? 'is-open' : ''}`}>
          <div className="sidebar__label">{roleName}</div>
          <nav>{links.map(([href, label]) => {
            const active = current === href || (href === '/mother/recovery' && current === '/mother/reports') || (href === '/worker/mothers' && current.startsWith('/worker/mothers/'));
            return <a key={href} className={active ? 'is-active' : ''} href={href} onClick={(e) => { setOpen(false); go(e, href); }} aria-current={current === href ? 'page' : undefined}>{label}<ChevronDown size={16} className="sidebar__chevron" /></a>;
          })}</nav>
          {role === 'mother' && <div className="sidebar__care"><div className="sidebar__section-label">{textForCare(t)}</div>{motherCareLinks.map(([href, label]) => <a key={href} href={href} className={current === href ? 'is-active' : ''} onClick={(e) => { setOpen(false); go(e, href); }}>{label}</a>)}</div>}
          <div className="sidebar__bottom"><a href="/" onClick={(e) => go(e, '/')}>{t('back')} to MaaSaathi</a></div>
        </aside>
        <main className="workspace__main">{children}</main>
      </div>
    </div>
  );
}

function textForCare(t: (key: string) => string) { return t('myCare') === 'myCare' ? 'My care' : t('myCare'); }

export function useNavigate() {
  return (href: string) => { window.history.pushState({}, '', href); window.dispatchEvent(new PopStateEvent('popstate')); };
}

export function PageTop({ eyebrow, title, description, backHref }: { eyebrow?: string; title: string; description?: string; backHref?: string }) {
  const navigate = useNavigate();
  return <div className="page-top">{backHref && <button className="back-link back-button" onClick={() => navigate(backHref)}><ArrowLeft size={15} /> Back</button>}{eyebrow && <p className="eyebrow eyebrow--text">{eyebrow}</p>}<h1>{title}</h1>{description && <p>{description}</p>}</div>;
}

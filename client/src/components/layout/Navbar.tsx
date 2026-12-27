import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { Menu, X, LogOut, Settings, UserRound, PenSquare } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { homeFor, useAuth } from '../../context/AuthContext';

export function Navbar({ transparent = false }: { transparent?: boolean }) {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const solid = !transparent || scrolled || mobileOpen;
  const links = [
    { to: '/explore', label: 'Explore Talent' },
    { to: '/#how-it-works', label: 'How It Works' },
    { to: '/#creatives', label: 'For Creatives' },
    { to: '/#opportunities', label: 'Opportunities' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header
      className={clsx(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500',
        solid ? 'border-b border-white/[0.06] bg-ink-900/80 backdrop-blur-xl' : 'border-b border-transparent bg-transparent',
      )}
    >
      <nav className="container-cinema flex h-[72px] items-center justify-between gap-6" aria-label="Primary">
        <Logo />
        <div className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                clsx('text-[0.82rem] tracking-wide transition hover:text-bone-50', isActive && !l.to.includes('#') ? 'text-gold-300' : 'text-bone-300')
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-3 rounded-full py-1 pl-1 pr-4 transition hover:bg-white/5" aria-haspopup="menu" aria-expanded={menuOpen}>
                <Avatar name={user.name} src={user.avatar?.url} size="sm" />
                <span className="text-sm text-bone-200">{user.name.split(' ')[0]}</span>
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    role="menu"
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-white/10 bg-ink-850/95 p-1.5 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="px-3 py-2.5">
                      <p className="truncate text-sm text-bone-100">{user.name}</p>
                      <p className="truncate text-xs text-bone-500">{user.email}</p>
                    </div>
                    <div className="hairline my-1" />
                    {user.onboardingComplete ? (
                      <>
                        <MenuItem to={homeFor(user)} icon={<UserRound className="size-4" />}>My profile</MenuItem>
                        <MenuItem to="/profile/edit" icon={<PenSquare className="size-4" />}>Edit profile</MenuItem>
                      </>
                    ) : (
                      <MenuItem to="/onboarding" icon={<PenSquare className="size-4" />}>Finish your profile</MenuItem>
                    )}
                    <MenuItem to="/settings" icon={<Settings className="size-4" />}>Account & security</MenuItem>
                    <div className="hairline my-1" />
                    <button role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-bone-300 transition hover:bg-white/5 hover:text-ember-300">
                      <LogOut className="size-4" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">
                Sign in
              </Button>
              <Button to="/signup" size="sm">
                Join Scene1Take2
              </Button>
            </>
          )}
        </div>
        <button className="rounded-full p-2 text-bone-200 lg:hidden" onClick={() => setMobileOpen((o) => !o)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
          {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/[0.06] lg:hidden">
            <div className="container-cinema flex flex-col gap-1 py-5">
              {links.map((l) => (
                <Link key={l.to} to={l.to} className="rounded-xl px-3 py-3 font-display text-2xl text-bone-100 hover:bg-white/5">
                  {l.label}
                </Link>
              ))}
              <div className="hairline my-3" />
              {user ? (
                <>
                  <Link to={homeFor(user)} className="rounded-xl px-3 py-3 text-bone-200 hover:bg-white/5">My profile</Link>
                  {user.onboardingComplete && <Link to="/profile/edit" className="rounded-xl px-3 py-3 text-bone-200 hover:bg-white/5">Edit profile</Link>}
                  <Link to="/settings" className="rounded-xl px-3 py-3 text-bone-200 hover:bg-white/5">Account & security</Link>
                  <button onClick={handleLogout} className="rounded-xl px-3 py-3 text-left text-ember-300 hover:bg-white/5">Sign out</button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button to="/login" variant="secondary">Sign in</Button>
                  <Button to="/signup">Join</Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MenuItem({ to, icon, children }: { to: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link role="menuitem" to={to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-bone-300 transition hover:bg-white/5 hover:text-bone-50">
      {icon}
      {children}
    </Link>
  );
}

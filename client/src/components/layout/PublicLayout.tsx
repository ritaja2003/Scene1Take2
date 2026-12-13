import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

/** Scrolls to top (or to the #hash target) on navigation. */
export function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 50);
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

export function PublicLayout({ transparentNav = false }: { transparentNav?: boolean }) {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar transparent={transparentNav} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

import { Link } from 'react-router';
import { InstagramIcon, YoutubeIcon, LinkedinIcon, XIcon } from '../ui/BrandIcons';
import { Logo } from '../ui/Logo';

const columns = [
  {
    title: 'Platform',
    links: [
      { to: '/explore', label: 'Explore Talent' },
      { to: '/signup', label: 'Create a Profile' },
      { to: '/#opportunities', label: 'Opportunities' },
      { to: '/login', label: 'Sign In' },
    ],
  },
  {
    title: 'For Creatives',
    links: [
      { to: '/explore?profession=actor', label: 'Actors' },
      { to: '/explore?profession=director', label: 'Directors' },
      { to: '/explore?profession=producer', label: 'Producers' },
      { to: '/explore?profession=writer', label: 'Writers' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About' },
      { to: '/contact', label: 'Contact' },
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms & Conditions' },
    ],
  },
];

// Replace with Scene1Take2's official handles once the accounts exist.
const socials = [
  { href: 'https://www.instagram.com/', label: 'Instagram', icon: InstagramIcon },
  { href: 'https://www.youtube.com/', label: 'YouTube', icon: YoutubeIcon },
  { href: 'https://www.linkedin.com/', label: 'LinkedIn', icon: LinkedinIcon },
  { href: 'https://x.com/', label: 'X (Twitter)', icon: XIcon },
];

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-ink-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgb(214_173_101/0.07),transparent_70%)]" />
      <div className="container-cinema relative grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-5">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-bone-400">
            The professional home for the people in front of and behind the camera. Every story deserves its spotlight.
          </p>
          <div className="flex gap-2">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center rounded-full border border-white/10 text-bone-400 transition hover:border-gold-400/60 hover:text-gold-300"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="eyebrow mb-5 font-sans text-bone-500">{col.title}</h3>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-bone-300 transition hover:text-gold-200">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/[0.04]">
        <div className="container-cinema flex flex-col items-center justify-between gap-3 py-6 text-xs text-bone-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Scene1Take2. All rights reserved.</p>
          <p className="font-display text-sm italic text-bone-400">Lights. Camera. Connect.</p>
        </div>
      </div>
    </footer>
  );
}

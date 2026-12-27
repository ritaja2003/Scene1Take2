import { Mail, ShieldAlert, Handshake } from 'lucide-react';
import { LegalPage } from './LegalPage';

const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'hello@scene1take2.com';

const channels = [
  { icon: Mail, title: 'General enquiries', text: 'Questions, feedback or help with your account.', subject: 'Hello Scene1Take2' },
  { icon: Handshake, title: 'Partnerships', text: 'Festivals, schools, studios and production companies.', subject: 'Partnership enquiry' },
  { icon: ShieldAlert, title: 'Trust & safety', text: 'Report a profile, content or a security concern.', subject: 'Trust & safety report' },
];

export default function Contact() {
  return (
    <LegalPage eyebrow="Contact" title="Let’s talk.">
      <p>We read every message. Choose the channel that fits and we’ll get back to you within two working days.</p>
      <div className="grid gap-4 pt-4 sm:grid-cols-3">
        {channels.map(({ icon: Icon, title, text, subject }) => (
          <a key={title} href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`} className="group rounded-2xl border border-white/[0.07] bg-ink-850 p-6 transition hover:border-gold-400/40">
            <Icon className="size-6 text-gold-300" />
            <h3 className="mt-4 font-display text-2xl text-bone-50">{title}</h3>
            <p className="mt-2 text-sm text-bone-400">{text}</p>
            <p className="mt-4 break-all text-sm text-gold-300 group-hover:text-gold-200">{CONTACT_EMAIL} →</p>
          </a>
        ))}
      </div>
    </LegalPage>
  );
}

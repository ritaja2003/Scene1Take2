import { Link } from 'react-router';
import { LegalPage } from './LegalPage';

export default function Privacy() {
  return (
    <LegalPage eyebrow="Legal" title="Privacy Policy" updated="December 2026">
      <p>This policy explains what information Scene1Take2 collects, why, and the choices you have. It is a plain-language summary for the MVP and should be reviewed by legal counsel before public launch.</p>
      <h2>Information we collect</h2>
      <ul>
        <li><strong>Account data:</strong> your name, email address and a securely hashed password (we never store your password in plain text).</li>
        <li><strong>Security data:</strong> an encrypted two-factor authentication secret and hashed recovery codes.</li>
        <li><strong>Profile data:</strong> details you choose to publish — age, profession, location, bio, photos, showreels, portfolio, experience and availability.</li>
        <li><strong>Media:</strong> images, videos and documents you upload, stored with our media provider (Cloudinary).</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To operate your account and keep it secure.</li>
        <li>To display your professional profile to other signed-in members, and limited directory details publicly.</li>
        <li>To improve and protect the service.</li>
      </ul>
      <p>We do not sell your personal information.</p>
      <h2>Your choices</h2>
      <ul>
        <li>Edit or remove profile information at any time from Edit Profile.</li>
        <li>Delete portfolio items, showreels and uploaded media at any time.</li>
        <li>Contact us to request a copy or deletion of your account data.</li>
      </ul>
      <h2>Cookies</h2>
      <p>We use a single essential, httpOnly session cookie to keep you signed in. We do not use advertising cookies.</p>
      <h2>Contact</h2>
      <p>Questions? Reach us via the <Link to="/contact">contact page</Link>.</p>
    </LegalPage>
  );
}

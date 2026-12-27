import { LegalPage } from './LegalPage';

export default function Terms() {
  return (
    <LegalPage eyebrow="Legal" title="Terms & Conditions" updated="December 2026">
      <p>By creating an account or using Scene1Take2 you agree to these terms. This summary is provided for the MVP and should be reviewed by legal counsel before public launch.</p>
      <h2>Your account</h2>
      <ul>
        <li>You must be at least 13 years old, and provide accurate information.</li>
        <li>You are responsible for keeping your password, authenticator device and recovery codes secure.</li>
      </ul>
      <h2>Your content</h2>
      <ul>
        <li>You keep ownership of everything you upload. You grant Scene1Take2 a licence to host and display it as part of your profile.</li>
        <li>Only upload work you own or have permission to share. Respect the copyright of productions, studios and fellow creatives.</li>
        <li>Do not upload unlawful, misleading, hateful or explicit content, or impersonate anyone.</li>
      </ul>
      <h2>Using the platform</h2>
      <ul>
        <li>No scraping, spamming, or attempts to access accounts or data that aren’t yours.</li>
        <li>We may remove content or suspend accounts that break these terms.</li>
      </ul>
      <h2>Liability</h2>
      <p>Scene1Take2 connects professionals but is not a party to agreements made between members. The service is provided “as is” during this early stage.</p>
      <h2>Changes</h2>
      <p>We may update these terms; we’ll notify members of significant changes.</p>
    </LegalPage>
  );
}

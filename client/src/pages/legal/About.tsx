import { Button } from '../../components/ui/Button';
import { LegalPage } from './LegalPage';

export default function About() {
  return (
    <LegalPage eyebrow="About Scene1Take2" title="Every story deserves its spotlight.">
      <p className="font-display text-2xl italic text-bone-100">Scene1Take2 is the professional home for the people in front of and behind the camera.</p>
      <p>
        Talent in film, television and theatre is still discovered through scattered links, PDFs and word of mouth. We are building one place where actors,
        directors, producers and writers can present their work the way the industry actually evaluates it — reels first, credits clear, availability honest.
      </p>
      <h2>What we believe</h2>
      <ul>
        <li>Your work should speak before your résumé does.</li>
        <li>Every craft deserves a portfolio designed for it, not a generic template.</li>
        <li>Security matters: every account is protected with two-factor authentication from day one.</li>
        <li>Opportunity should be visible — to everyone, not just the well-connected.</li>
      </ul>
      <h2>Where we’re going</h2>
      <p>Our first chapter is profiles and portfolios. Next come an opportunities board, messaging, verified credits and collaboration tools for productions of every size.</p>
      <div className="pt-6">
        <Button to="/signup">Join Scene1Take2</Button>
      </div>
    </LegalPage>
  );
}

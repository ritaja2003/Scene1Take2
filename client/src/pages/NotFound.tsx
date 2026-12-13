import { Button } from '../components/ui/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Not found');
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(214_173_101/0.08),transparent_60%)]" />
      <p className="font-mono text-xs uppercase tracking-[0.4em] text-bone-500">Scene 404 · Take ∞</p>
      <h1 className="mt-6 text-6xl text-bone-50 sm:text-8xl">Cut!</h1>
      <p className="mt-4 max-w-md text-bone-400">This scene didn’t make the final edit. Let’s get you back on set.</p>
      <div className="mt-10 flex gap-3">
        <Button to="/">Back to home</Button>
        <Button to="/explore" variant="secondary">Explore talent</Button>
      </div>
    </div>
  );
}

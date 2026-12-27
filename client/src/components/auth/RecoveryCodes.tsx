import { useState } from 'react';
import { Copy, Download, Check, KeyRound } from 'lucide-react';
import { Button } from '../ui/Button';

/** Shows freshly generated recovery codes once, with copy/download, and asks for confirmation. */
export function RecoveryCodes({ codes, onContinue, continueLabel = 'Continue' }: { codes: string[]; onContinue?: () => void; continueLabel?: string }) {
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const text = `Scene1Take2 recovery codes\nGenerated ${new Date().toLocaleString()}\nEach code can be used once.\n\n${codes.join('\n')}\n`;

  const copy = async () => {
    await navigator.clipboard.writeText(codes.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scene1take2-recovery-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="rounded-2xl border border-gold-400/20 bg-gold-400/[0.04] p-5">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 size-5 shrink-0 text-gold-300" />
          <p className="text-sm leading-relaxed text-bone-300">
            If you lose your phone, these one-time codes are the only way to sign in or reset your password. Store them somewhere safe — you won’t see them again.
          </p>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-2 font-mono text-[0.85rem] tracking-wider text-bone-100" aria-label="Recovery codes">
          {codes.map((c) => (
            <li key={c} className="rounded-lg border border-white/[0.06] bg-ink-900/80 px-3 py-2 text-center">
              {c}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" size="sm" onClick={copy} icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />}>
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button variant="secondary" size="sm" onClick={download} icon={<Download className="size-4" />}>
            Download
          </Button>
        </div>
      </div>
      {onContinue && (
        <>
          <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-bone-300">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-gold-400)]" />
            I’ve saved my recovery codes in a safe place.
          </label>
          <Button block size="lg" className="mt-6" disabled={!confirmed} onClick={onContinue}>
            {continueLabel}
          </Button>
        </>
      )}
    </div>
  );
}

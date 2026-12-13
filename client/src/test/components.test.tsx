import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { OtpInput } from '../components/ui/OtpInput';
import { PasswordInput } from '../components/ui/PasswordInput';
import { PasswordStrength } from '../components/ui/PasswordStrength';

function OtpHarness({ onComplete }: { onComplete: (v: string) => void }) {
  const [v, setV] = useState('');
  return <OtpInput value={v} onChange={setV} onComplete={onComplete} />;
}

describe('OtpInput', () => {
  it('auto-advances and fires onComplete after six digits', async () => {
    const done = vi.fn();
    render(<OtpHarness onComplete={done} />);
    await userEvent.click(screen.getByLabelText('Digit 1'));
    await userEvent.keyboard('123456');
    expect(done).toHaveBeenCalledWith('123456');
  });
  it('accepts a pasted code', () => {
    const done = vi.fn();
    render(<OtpHarness onComplete={done} />);
    fireEvent.paste(screen.getByLabelText('Digit 1'), { clipboardData: { getData: () => '654 321' } });
    expect(done).toHaveBeenCalledWith('654321');
  });
});

describe('PasswordInput', () => {
  it('toggles visibility', async () => {
    render(<PasswordInput label="Password" />);
    const input = screen.getByLabelText('Password', { selector: 'input' });
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });
});

describe('PasswordStrength', () => {
  it('shows requirement checks', () => {
    render(<PasswordStrength password="abc" />);
    expect(screen.getByText('At least 8 characters')).toBeInTheDocument();
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '1');
  });
});

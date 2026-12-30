import { useState, type ReactNode } from 'react';

/** A button that must be pressed twice, for things that can't be brought back. */
export function Confirm({ children, label, sure, className, onConfirm }: { children: ReactNode; label: string; sure: string; className: string; onConfirm: () => void }) {
  const [asked, setAsked] = useState(false);
  return (
    <button
      className={className}
      aria-label={asked ? sure : label}
      title={asked ? sure : label}
      onBlur={() => setAsked(false)}
      onClick={(e) => {
        // Safari does not focus a clicked button, and blur is what calls the question off.
        e.currentTarget.focus();
        if (asked) onConfirm();
        setAsked(!asked);
      }}
    >
      {asked ? sure : children}
    </button>
  );
}

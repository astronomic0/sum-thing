import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** A panel over the screen. A modal dialog keeps focus inside it and the rest out of reach. */
export function Sheet({ name, onClose, children }: { name: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const box = dialog.current!;
    box.showModal();
    box.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    // Closing before it goes hands focus back to where it was.
    return () => box.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="scrim"
      aria-label={name}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="sheet">{children}</div>
    </dialog>
  );
}

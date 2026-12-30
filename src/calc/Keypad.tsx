import { sounds } from '../lib/sound';

export interface Key {
  face: string;
  label: string;
  press: () => void;
  kind?: 'op' | 'tool' | 'equals';
}

export function Keypad({ keys, name = 'Keypad', className = '' }: { keys: Key[]; name?: string; className?: string }) {
  return (
    <div className={`keypad ${className}`} role="group" aria-label={name}>
      {keys.map((key) => (
        <button
          key={key.label}
          className={`key ${key.kind ?? ''}`}
          aria-label={key.label}
          title={key.label}
          // Keeps the caret where it is, and phones from opening their keyboard.
          onMouseDown={(e) => e.preventDefault()}
          onPointerDown={sounds.press}
          onPointerUp={sounds.release}
          onClick={(e) => {
            // A click made with the keyboard has no pointer press to sound.
            if (e.detail === 0) sounds.tap();
            key.press();
          }}
        >
          {key.face}
        </button>
      ))}
    </div>
  );
}

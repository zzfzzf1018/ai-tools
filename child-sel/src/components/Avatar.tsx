export const AVATARS: readonly string[] = [
  '🦊',
  '🐼',
  '🐯',
  '🐰',
  '🐨',
  '🦉',
  '🐬',
  '🐢',
  '🦁',
  '🐧',
  '🐳',
  '🦄',
];

export function Avatar({ emoji, size = 'medium' }: { emoji: string; size?: 'small' | 'medium' }) {
  return (
    <span className={`avatar avatar-${size}`} aria-hidden="true">
      {emoji}
    </span>
  );
}

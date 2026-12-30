interface LogoMedallionProps {
  variant?: 'mark' | 'full';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  alt?: string;
}

const MARK_SIZE_CLASSES: Record<NonNullable<LogoMedallionProps['size']>, string> = {
  sm: 'h-10 w-10',
  md: 'h-16 w-16',
  lg: 'h-24 w-24',
};

const FULL_SIZE_CLASSES: Record<NonNullable<LogoMedallionProps['size']>, string> = {
  sm: 'w-28',
  md: 'w-36 sm:w-40',
  lg: 'w-44 sm:w-48',
};

/**
 * Renders the exact supplied Samatva Yoga logo from sparkle-free cropped
 * derivatives of `public/logo.jpeg` (original file kept untouched).
 * Original colors and aspect ratio are preserved without redrawing or recoloring.
 */
export function LogoMedallion({
  variant = 'mark',
  size = 'sm',
  className = '',
  alt = 'Samatva Yoga logo',
}: LogoMedallionProps) {
  if (variant === 'full') {
    return (
      <span
        className={`inline-block shrink-0 overflow-hidden bg-samatva-burgundy-deep ${FULL_SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src="/logo-full.png"
          alt={alt}
          width={1330}
          height={1006}
          decoding="async"
          className="block h-auto w-full select-none object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-block shrink-0 overflow-hidden rounded-full bg-samatva-burgundy-deep ring-1 ring-samatva-gold/55 ${MARK_SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src="/logo-mark.png"
        alt={alt}
        width={680}
        height={680}
        decoding="async"
        className="block h-full w-full select-none object-cover"
      />
    </span>
  );
}

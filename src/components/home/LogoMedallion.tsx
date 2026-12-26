interface LogoMedallionProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<NonNullable<LogoMedallionProps['size']>, string> = {
  sm: 'h-10 w-10 sm:h-11 sm:w-11',
  md: 'h-16 w-16',
  lg: 'h-24 w-24',
};

/**
 * Displays strictly the circular lotus-yogini medallion cropped mathematically
 * from public/logo.jpeg (1600×1600, medallion centered at 50%×42.38%, r≈329px;
 * wordmark starts at y=1031px). Using absolute sizing guarantees exact crop on
 * square containers (zero clipped letters, zero bottom-right watermark).
 */
export function LogoMedallion({
  size = 'sm',
  className = '',
  alt = 'Samatva Yoga lotus emblem',
}: LogoMedallionProps) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-samatva-burgundy-deep ring-1 ring-samatva-gold/55 shadow-medallion ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src="/logo.jpeg"
        alt={alt}
        width={1600}
        height={1600}
        decoding="async"
        className="pointer-events-none absolute max-w-none select-none"
        style={{
          width: '236%',
          height: '236%',
          left: '-68%',
          top: '-50%',
        }}
      />
    </span>
  );
}

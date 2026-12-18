interface LogoProps {
  className?: string;
  variant?: 'solid' | 'outline';
  dark?: boolean;
}

export function CondotelLogo({ className = '', variant = 'solid', dark = false }: LogoProps) {
  if (variant === 'outline') {
    return (
      <div className={`inline-flex items-center gap-3 select-none ${className}`}>
        <span
          className="font-sans text-[clamp(2.5rem,7.2vw,6.2rem)] font-extrabold tracking-[-0.04em] text-transparent"
          style={{
            WebkitTextStroke: '2px rgba(255,255,255,0.92)',
          }}
        >
          CONDOTEL
        </span>
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] shadow-[0_0_20px_-4px_rgba(37,99,235,0.55)]">
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" aria-hidden="true">
          <path d="M7 5H11.5L18.5 12L11.5 19H7L14 12L7 5Z" fill="currentColor" />
        </svg>
      </span>
      <span
        className={`font-sans text-[1.05rem] font-extrabold tracking-[-0.03em] uppercase ${
          dark ? 'text-white' : 'text-[#0F172A]'
        }`}
      >
        CONDOTEL
      </span>
    </span>
  );
}

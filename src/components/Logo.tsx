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
      {/* Made from Brand-Assets/image.png by scripts/sync-brand.mjs */}
      <img src="/images/logo.png" alt="" width={32} height={32} className="-my-0.5 h-8 w-8" />
      <span
        className={`font-sans text-[1.05rem] font-extrabold tracking-[-0.03em] uppercase transition-colors duration-300 ${
          dark ? 'text-white' : 'text-[#0F172A]'
        }`}
      >
        CONDOTEL
      </span>
    </span>
  );
}

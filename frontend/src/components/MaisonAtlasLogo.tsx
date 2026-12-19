interface MaisonAtlasLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function MaisonAtlasLogo({ variant = 'light', compact = false }: MaisonAtlasLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-atlas-navy';
  const subColor = variant === 'light' ? 'text-atlas-goldSoft' : 'text-atlas-muted';

  return (
    <div className={`inline-flex flex-col items-center select-none ${compact ? 'gap-0.5' : 'gap-1'}`}>
      <svg
        viewBox="0 0 120 44"
        className={compact ? 'h-6 w-auto' : 'h-10 w-auto'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="maGold" x1="0" y1="0" x2="120" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6C96E" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#B89425" />
          </linearGradient>
        </defs>
        {/* Double Atlas Mountain Peak / MA Monogram */}
        <path
          d="M22 33 L44 6 L58 27 L72 6 L92 33"
          stroke="url(#maGold)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner peak highlight */}
        <path
          d="M50 30 L58 18 L66 30"
          stroke="url(#maGold)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Curved golden horizon swoosh */}
        <path
          d="M16 33 Q60 19 106 32"
          stroke="url(#maGold)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col items-center leading-none">
        <span
          className={`font-serif-display font-semibold tracking-[0.18em] uppercase ${textColor} ${
            compact ? 'text-[13px]' : 'text-xl'
          }`}
        >
          MAISON ATLAS
        </span>
        <div className="flex items-center gap-1.5 mt-1 w-full justify-center">
          <span className="h-px bg-atlas-gold/70 flex-1 max-w-[18px]" />
          <span
            className={`uppercase font-medium tracking-[0.28em] whitespace-nowrap ${subColor} ${
              compact ? 'text-[7px]' : 'text-[9px]'
            }`}
          >
            Hotels &amp; Resorts
          </span>
          <span className="h-px bg-atlas-gold/70 flex-1 max-w-[18px]" />
        </div>
      </div>
    </div>
  );
}

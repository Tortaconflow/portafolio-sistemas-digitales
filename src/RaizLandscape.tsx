import { useId } from "react";
import { content as c } from "./content.ts";

export function RaizLandscape() {
  const id = useId();
  const sky = `${id}-cielo`;
  const lettering = `${id}-letras`;
  const silhouette = `${id}-silueta`;

  return (
    <svg viewBox="0 0 890 245" role="img" aria-label={c.raiz.hero.imageAlt}>
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--rz-cielo-claro)" />
          <stop offset=".62" stopColor="var(--rz-peje-claro)" />
          <stop offset="1" stopColor="var(--rz-oro)" />
        </linearGradient>
        <text
          id={lettering}
          x="445"
          y="203"
          textAnchor="middle"
          fontFamily="Space Grotesk, Manrope Variable, sans-serif"
          fontWeight="700"
          fontSize="205"
          letterSpacing="-13"
        >
          {c.raiz.hero.wordmark}
        </text>
        <clipPath id={silhouette}><use href={`#${lettering}`} /></clipPath>
      </defs>
      <g clipPath={`url(#${silhouette})`} aria-hidden="true">
        <rect width="890" height="245" fill={`url(#${sky})`} />
        <path d="M0 157 50 129l33 3 58-38 43 17 37-10 30 12 58-24 27 6 39-16 40 23 36 3 72-24 66 10 44-29 27 17 35 2 35 25 46-17 27 12 35-31 52 4v156H0Z" fill="var(--rz-sierra-clara)" />
        <path d="M0 169c42-7 79-34 137-38l72-7 62 17 61-15 75 19 70-20 85 17 86-27 61 17 79-21 102 33v101H0Z" fill="var(--rz-sierra)" />
        <path d="M0 184c83 7 160-18 245-16 82 2 146 25 238 18 120-9 252-44 407-22v81H0Z" fill="var(--rz-sierra-oscura)" />
        <path d="M0 193c148-7 263-6 407 1 163 8 288-16 483-11v62H0Z" fill="var(--rz-llanura)" />
        <path d="M0 186c148-7 263-6 407 1 163 8 288-16 483-11" fill="none" stroke="var(--rz-oro)" strokeWidth="5" />
      </g>
      <use href={`#${lettering}`} fill="none" stroke="var(--rz-noche)" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true" />
    </svg>
  );
}

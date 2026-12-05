import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...rest }: P) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const ChevronLeft = (p: P) => (
  <Base {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Base>
);

export const ChevronRight = (p: P) => (
  <Base {...p}>
    <path d="M9 5l7 7-7 7" />
  </Base>
);

export const Close = (p: P) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Base>
);

export const Check = (p: P) => (
  <Base strokeWidth={2.5} {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Base>
);

export const Star = ({ filled, ...p }: P & { filled?: boolean }) => (
  <Base {...p}>
    <path
      d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"
      fill={filled ? 'currentColor' : 'none'}
    />
  </Base>
);

export const Play = (p: P) => (
  <Base {...p}>
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />
  </Base>
);

export const Pause = (p: P) => (
  <Base {...p}>
    <path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth={2.75} />
  </Base>
);

export const SkipNext = (p: P) => (
  <Base {...p}>
    <path d="M6 6l8.5 6L6 18z" fill="currentColor" stroke="none" />
    <path d="M18 6v12" strokeWidth={2.25} />
  </Base>
);

export const SkipPrev = (p: P) => (
  <Base {...p}>
    <path d="M18 6l-8.5 6L18 18z" fill="currentColor" stroke="none" />
    <path d="M6 6v12" strokeWidth={2.25} />
  </Base>
);

export const Alert = (p: P) => (
  <Base {...p}>
    <path d="M12 4.2L21 19.5H3z" />
    <path d="M12 10v4.2" />
    <path d="M12 16.9v.1" strokeWidth={2.4} />
  </Base>
);

/** Escudo, para o atalho de segurança. */
export const Safety = (p: P) => (
  <Base {...p}>
    <path d="M12 3.5l7 2.6v5.4c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.1z" />
    <path d="M12 8.5v4.2" />
    <path d="M12 15.6v.1" strokeWidth={2.4} />
  </Base>
);

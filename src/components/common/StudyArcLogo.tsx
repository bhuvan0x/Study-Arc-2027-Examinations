import React, { useId } from 'react';

interface StudyArcLogoProps {
  size?: number;
  className?: string;
  monochrome?: boolean;
}

export const StudyArcLogo: React.FC<StudyArcLogoProps> = ({
  size = 28,
  className = '',
  monochrome = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sa-bg-${uid}`;
  const arcId = `sa-arc-${uid}`;
  const apexId = `sa-apex-${uid}`;
  const glowId = `sa-glow-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={monochrome ? '#171717' : '#16192c'} />
          <stop offset="100%" stopColor={monochrome ? '#080808' : '#090a10'} />
        </linearGradient>
        <linearGradient id={arcId} x1="92" y1="320" x2="420" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={monochrome ? '#a3a3a3' : '#818cf8'} />
          <stop offset="55%" stopColor={monochrome ? '#e5e5e5' : '#a78bfa'} />
          <stop offset="100%" stopColor={monochrome ? '#ffffff' : '#38bdf8'} />
        </linearGradient>
        <linearGradient id={apexId} x1="168" y1="364" x2="344" y2="164" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="38%" r="52%">
          <stop offset="0%" stopColor={monochrome ? '#ffffff' : '#8b5cf6'} stopOpacity={monochrome ? '0.12' : '0.3'} />
          <stop offset="100%" stopColor={monochrome ? '#ffffff' : '#8b5cf6'} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect
        x="16"
        y="16"
        width="480"
        height="480"
        rx="116"
        fill={`url(#${bgId})`}
        stroke="#ffffff"
        strokeOpacity="0.14"
        strokeWidth="8"
      />
      <rect x="16" y="16" width="480" height="480" rx="116" fill={`url(#${glowId})`} />

      {/* Subtle Orbital Ring */}
      <circle
        cx="256"
        cy="272"
        r="168"
        stroke={monochrome ? '#a3a3a3' : '#8b5cf6'}
        strokeOpacity="0.2"
        strokeWidth="5"
        strokeDasharray="12 16"
      />

      {/* Ascending Study Arc */}
      <path
        d="M 104 316 A 164 164 0 0 1 408 212"
        stroke={`url(#${arcId})`}
        strokeWidth="28"
        strokeLinecap="round"
      />

      {/* Apex 'A' Structure */}
      <path
        d="M 164 366 L 256 176 L 348 366"
        stroke={`url(#${apexId})`}
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Open Book Crossbar Arc */}
      <path
        d="M 192 316 Q 256 286 320 316"
        stroke={`url(#${arcId})`}
        strokeWidth="24"
        strokeLinecap="round"
      />

      {/* Peak Orbital Node */}
      <circle cx="408" cy="212" r="20" fill={monochrome ? '#ffffff' : '#38bdf8'} />
      <circle
        cx="408"
        cy="212"
        r="34"
        stroke={monochrome ? '#ffffff' : '#38bdf8'}
        strokeOpacity="0.35"
        strokeWidth="6"
      />
    </svg>
  );
};

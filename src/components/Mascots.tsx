// ============================================================================
// LOCKED SVG MASCOTS — DO NOT MODIFY PATHS, PROPORTIONS, OR COLORS
// Protected by .antigravity/rules.md (Section 2: Mascotas SVG Bloqueadas)
// ============================================================================

import React from "react";

export interface MascotProps {
  className?: string;
  size?: number;
}

/**
 * Pipo — Level 1 (Explorer) Mascot
 * Cheerful explorer puppy with a yellow adventure cap.
 */
export function PipoMascot({ className = "", size = 56 }: MascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Ears */}
      <ellipse cx="28" cy="58" rx="14" ry="24" transform="rotate(-14 28 58)" fill="#D97706" stroke="#1E293B" strokeWidth="4" />
      <ellipse cx="92" cy="58" rx="14" ry="24" transform="rotate(14 92 58)" fill="#D97706" stroke="#1E293B" strokeWidth="4" />
      {/* Head */}
      <circle cx="60" cy="64" r="36" fill="#FDE68A" stroke="#1E293B" strokeWidth="4" />
      {/* Cap */}
      <path d="M28 46C32 24 88 24 92 46H28Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      <path d="M22 46H98C98 51 92 54 60 54C28 54 22 51 22 46Z" fill="#FBBF24" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      {/* Eyes */}
      <circle cx="46" cy="66" r="5" fill="#1E293B" />
      <circle cx="74" cy="66" r="5" fill="#1E293B" />
      <circle cx="44.5" cy="64.5" r="1.8" fill="#FFFFFF" />
      <circle cx="72.5" cy="64.5" r="1.8" fill="#FFFFFF" />
      {/* Snout & Nose */}
      <ellipse cx="60" cy="80" rx="14" ry="10" fill="#FFFBEB" stroke="#1E293B" strokeWidth="3" />
      <ellipse cx="60" cy="76" rx="5.5" ry="4" fill="#1E293B" />
      <path d="M54 83C57 87 63 87 66 83" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      {/* Cheeks */}
      <circle cx="37" cy="76" r="4.5" fill="#FCA5A5" />
      <circle cx="83" cy="76" r="4.5" fill="#FCA5A5" />
    </svg>
  );
}

/**
 * Koko — Level 2 (Apprentice) Mascot
 * Curious owl apprentice with round teal studio glasses.
 */
export function KokoMascot({ className = "", size = 56 }: MascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Ear Tufts */}
      <path d="M28 38L20 18L42 28Z" fill="#0EA5E9" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      <path d="M92 38L100 18L78 28Z" fill="#0EA5E9" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      {/* Head */}
      <circle cx="60" cy="64" r="36" fill="#38BDF8" stroke="#1E293B" strokeWidth="4" />
      {/* Belly / Face Mask */}
      <ellipse cx="60" cy="72" rx="26" ry="22" fill="#E0F2FE" />
      {/* Glasses */}
      <circle cx="44" cy="60" r="13" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
      <circle cx="76" cy="60" r="13" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4" />
      <line x1="57" y1="60" x2="63" y2="60" stroke="#1E293B" strokeWidth="4" />
      {/* Pupils */}
      <circle cx="45" cy="60" r="5" fill="#1E293B" />
      <circle cx="75" cy="60" r="5" fill="#1E293B" />
      <circle cx="43.5" cy="58.5" r="1.8" fill="#FFFFFF" />
      <circle cx="73.5" cy="58.5" r="1.8" fill="#FFFFFF" />
      {/* Beak */}
      <path d="M54 68H66L60 79Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
      {/* Cheeks */}
      <circle cx="32" cy="74" r="4" fill="#FDBA74" />
      <circle cx="88" cy="74" r="4" fill="#FDBA74" />
    </svg>
  );
}

/**
 * Miro — Level 3 (Studio) Mascot
 * Artistic cat painter wearing a crimson beret.
 */
export function MiroMascot({ className = "", size = 56 }: MascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Cat Ears */}
      <path d="M27 50L24 22L48 36Z" fill="#DDD6FE" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      <path d="M93 50L96 22L72 36Z" fill="#DDD6FE" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      {/* Head */}
      <circle cx="60" cy="66" r="35" fill="#EDE9FE" stroke="#1E293B" strokeWidth="4" />
      {/* Beret */}
      <ellipse cx="64" cy="30" rx="28" ry="12" transform="rotate(-8 64 30)" fill="#E11D48" stroke="#1E293B" strokeWidth="4" />
      <path d="M62 18L66 12" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
      {/* Eyes */}
      <circle cx="46" cy="64" r="5" fill="#1E293B" />
      <circle cx="74" cy="64" r="5" fill="#1E293B" />
      <circle cx="44.5" cy="62.5" r="1.8" fill="#FFFFFF" />
      <circle cx="72.5" cy="62.5" r="1.8" fill="#FFFFFF" />
      {/* Nose & Whiskers */}
      <path d="M56 74H64L60 79Z" fill="#F43F5E" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M52 83C56 86 64 86 68 83" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      <line x1="22" y1="70" x2="36" y2="72" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      <line x1="22" y1="79" x2="36" y2="78" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      <line x1="98" y1="70" x2="84" y2="72" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      <line x1="98" y1="79" x2="84" y2="78" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

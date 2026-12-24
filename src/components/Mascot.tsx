// 랜더스타임 캐릭터 — 회색 강아지와 뼈다귀. 구단 마스코트(랜디·배티)를 참고한 비공식 팬아트.
const INK = "#1F2937";
const RED = "var(--color-landers-red)";
const GRAY = "#6B7079";
const GRAY_LIGHT = "#A3A7AE";
const BONE = "#FBFAF6";
const BLUSH = "#F59EAE";

export default function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 136" className={className} role="img" aria-label="랜더스타임 강아지 캐릭터">
      {/* 몸통(흰 유니폼, 빨간 카라) */}
      <path d="M32 134 Q32 102 62 100 Q92 102 92 134 Z" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M48 102 L62 114 L76 102" fill="none" stroke={RED} strokeWidth="4" strokeLinejoin="round" />
      <path d="M35 118 L35 134 M89 118 L89 134" stroke={RED} strokeWidth="3" />

      {/* 초시계 든 팔 */}
      <path d="M86 118 Q98 114 102 106" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M86 118 Q98 114 102 106" fill="none" stroke={GRAY} strokeWidth="5" strokeLinecap="round" />
      <rect x="104" y="80" width="6" height="6" rx="1.5" fill={INK} />
      <circle cx="107" cy="98" r="13" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M107 98 L107 90 M107 98 L113 101" stroke={RED} strokeWidth="2.5" strokeLinecap="round" />

      {/* 쫑긋 선 귀 */}
      <path d="M36 48 L28 6 Q44 14 54 36 Z" fill={GRAY} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M88 48 L96 6 Q80 14 70 36 Z" fill={GRAY} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M36 38 L32 14 Q42 20 46 32 Z" fill={GRAY_LIGHT} opacity=".6" />
      <path d="M88 38 L92 14 Q82 20 78 32 Z" fill={GRAY_LIGHT} opacity=".6" />

      {/* 머리 */}
      <ellipse cx="62" cy="68" rx="36" ry="32" fill={GRAY} stroke={INK} strokeWidth="3" />
      <ellipse cx="62" cy="84" rx="17" ry="12" fill={GRAY_LIGHT} />

      {/* 빨간 캡 */}
      <path d="M34 52 Q34 24 62 24 Q90 24 90 52 Z" fill={RED} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="62" cy="24" r="3" fill="#fff" stroke={INK} strokeWidth="2" />
      <path d="M56.5 32.5 H62.5 M59.5 32.5 V44.5 H67 V41" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M32 52 Q62 46 92 52 Q94 58 88 58 Q62 54 36 58 Q30 58 32 52 Z" fill={RED} stroke={INK} strokeWidth="3" strokeLinejoin="round" />

      {/* 얼굴: 진지한 눈썹 + 발그레 볼 */}
      <path d="M42 62 L55 66 M82 62 L69 66" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="50" cy="71" rx="3.5" ry="4.5" fill={INK} />
      <ellipse cx="74" cy="71" rx="3.5" ry="4.5" fill={INK} />
      <ellipse cx="62" cy="79" rx="6.5" ry="4.5" fill={INK} />
      <path d="M62 84 L62 88 M55 88 Q62 93 69 88" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="38" cy="80" rx="5" ry="3" fill={BLUSH} opacity=".75" />
      <ellipse cx="86" cy="80" rx="5" ry="3" fill={BLUSH} opacity=".75" />
    </svg>
  );
}

export function Bone({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 124" className={className} role="img" aria-label="랜더스타임 뼈다귀 캐릭터">
      {/* 가는 팔 */}
      <path d="M16 56 Q6 62 6 72 M48 56 Q58 62 58 72" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />

      {/* 세로로 선 뼈 */}
      <path
        d="M20 30 C6 26 6 4 22 4 C28 4 31 8 32 11 C33 8 36 4 42 4 C58 4 58 26 44 30 L44 84 C58 88 58 110 42 110 C36 110 33 106 32 103 C31 106 28 110 22 110 C6 110 6 88 20 84 Z"
        fill={BONE}
        stroke={INK}
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* 유니폼 */}
      <path d="M16 46 Q32 42 48 46 L49 70 L15 70 Z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M26 44 L32 50 L38 44" fill="none" stroke={RED} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M17 66 L48 66" stroke={RED} strokeWidth="2.5" />

      {/* 동그란 눈 */}
      <circle cx="24" cy="21" r="6" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="40" cy="21" r="6" fill="#fff" stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="21" r="2.6" fill={INK} />
      <circle cx="40" cy="21" r="2.6" fill={INK} />
      <path d="M30 32 L34 32" stroke={INK} strokeWidth="2" strokeLinecap="round" />

      {/* 빨간 운동화 */}
      <ellipse cx="20" cy="116" rx="9" ry="5" fill={RED} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="44" cy="116" rx="9" ry="5" fill={RED} stroke={INK} strokeWidth="2.5" />
    </svg>
  );
}

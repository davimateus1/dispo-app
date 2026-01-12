export interface Avatar {
  id: string;
  name: string;
  svg: string;
}

export const AVATARS: Avatar[] = [
  {
    id: "avatar_1",
    name: "Furacão",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <defs>
        <path id="hurricane" d="M 100,50 Q 130,60 140,85 Q 145,100 130,125 Q 110,145 85,140 Q 60,135 55,110 Q 50,85 70,65 Q 85,55 100,50"/>
      </defs>
      <path d="M 100 40 Q 140 50 155 90 Q 160 115 145 145 Q 115 165 75 160 Q 45 155 40 120 Q 35 80 65 55 Q 80 45 100 40" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2"/>
      <path d="M 100 55 Q 130 62 142 88 Q 147 105 135 130 Q 118 150 95 148 Q 75 145 68 125 Q 62 105 78 75 Q 90 60 100 55" fill="#E2E8F0" opacity="0.7"/>
      <path d="M 100 70 Q 125 76 135 98 Q 140 115 128 135 Q 112 150 95 148 Q 80 145 75 130" fill="#94A3B8" stroke="#64748B" stroke-width="1.5" opacity="0.8"/>
      <circle cx="100" cy="105" r="12" fill="#FFFFFF"/>
      <circle cx="100" cy="105" r="8" fill="#0EA5E9" opacity="0.6"/>
    </svg>`,
  },
  {
    id: "avatar_2",
    name: "Sol",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <circle cx="100" cy="100" r="40" fill="#FBBF24"/>
      <path d="M 100 35 L 105 60 L 95 60 Z" fill="#F59E0B"/>
      <path d="M 100 165 L 105 140 L 95 140 Z" fill="#F59E0B"/>
      <path d="M 35 100 L 60 95 L 60 105 Z" fill="#F59E0B"/>
      <path d="M 165 100 L 140 95 L 140 105 Z" fill="#F59E0B"/>
      <path d="M 55 55 L 72 72 L 65 79 Z" fill="#F59E0B"/>
      <path d="M 145 145 L 128 128 L 135 121 Z" fill="#F59E0B"/>
      <path d="M 145 55 L 128 72 L 121 65 Z" fill="#F59E0B"/>
      <path d="M 55 145 L 72 128 L 79 135 Z" fill="#F59E0B"/>
    </svg>`,
  },
  {
    id: "avatar_3",
    name: "Bateria",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#D1FAE5"/>
      <rect x="55" y="60" width="90" height="75" rx="10" fill="none" stroke="#10B981" stroke-width="5"/>
      <rect x="145" y="90" width="12" height="25" rx="3" fill="#10B981"/>
      <g clip-path="url(#clip)">
        <rect x="62" y="67" width="76" height="61" fill="#10B981" rx="6"/>
      </g>
      <defs>
        <clipPath id="clip">
          <rect x="55" y="60" width="90" height="75" rx="10"/>
        </clipPath>
      </defs>
      <circle cx="75" cy="80" r="3" fill="#FFFFFF" opacity="0.6"/>
      <circle cx="100" cy="85" r="3" fill="#FFFFFF" opacity="0.6"/>
      <circle cx="125" cy="83" r="3" fill="#FFFFFF" opacity="0.6"/>
    </svg>`,
  },
  {
    id: "avatar_4",
    name: "Estrela",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <path d="M 100 45 L 112 80 L 150 85 L 120 110 L 130 148 L 100 128 L 70 148 L 80 110 L 50 85 L 88 80 Z" fill="#FBBF24" stroke="#F59E0B" stroke-width="3"/>
      <circle cx="75" cy="75" r="6" fill="#FDE047" opacity="0.7"/>
      <circle cx="125" cy="75" r="6" fill="#FDE047" opacity="0.7"/>
      <circle cx="75" cy="125" r="6" fill="#FDE047" opacity="0.7"/>
      <circle cx="125" cy="125" r="6" fill="#FDE047" opacity="0.7"/>
    </svg>`,
  },
  {
    id: "avatar_5",
    name: "Foguete",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#DBEAFE"/>
      <path d="M 100 40 L 120 110 L 105 110 L 105 140 L 95 140 L 95 110 L 80 110 Z" fill="#EF4444"/>
      <ellipse cx="100" cy="60" rx="12" ry="15" fill="#FEE2E2"/>
      <path d="M 80 110 L 70 130 L 85 115 Z" fill="#F97316"/>
      <path d="M 120 110 L 130 130 L 115 115 Z" fill="#F97316"/>
      <rect x="92" y="145" width="16" height="15" fill="#3B82F6"/>
      <path d="M 92 160 L 85 175 L 100 165 L 115 175 L 108 160 Z" fill="#FBBF24"/>
    </svg>`,
  },
  {
    id: "avatar_6",
    name: "Lâmpada",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <circle cx="100" cy="85" r="35" fill="#FDE047"/>
      <path d="M 75 110 Q 75 130 85 140 L 115 140 Q 125 130 125 110 Z" fill="#D4D4D4"/>
      <rect x="88" y="140" width="24" height="8" rx="2" fill="#A3A3A3"/>
      <rect x="92" y="148" width="16" height="4" rx="2" fill="#737373"/>
      <line x1="65" y1="70" x2="55" y2="60" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
      <line x1="135" y1="70" x2="145" y2="60" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
      <line x1="70" y1="95" x2="55" y2="95" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
      <line x1="130" y1="95" x2="145" y2="95" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "avatar_7",
    name: "Explosão",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <g opacity="0.5">
        <path d="M 100 35 L 105 55 L 95 55 Z" fill="#FCD34D"/>
        <path d="M 135 55 L 145 70 L 125 65 Z" fill="#FCD34D"/>
        <path d="M 165 100 L 155 105 L 150 90 Z" fill="#FCD34D"/>
        <path d="M 135 145 L 145 130 L 125 135 Z" fill="#FCD34D"/>
        <path d="M 100 165 L 95 145 L 105 145 Z" fill="#FCD34D"/>
        <path d="M 65 145 L 55 130 L 75 135 Z" fill="#FCD34D"/>
        <path d="M 35 100 L 45 105 L 50 90 Z" fill="#FCD34D"/>
        <path d="M 65 55 L 55 70 L 75 65 Z" fill="#FCD34D"/>
      </g>
      <circle cx="100" cy="100" r="50" fill="#F97316" stroke="#EA580C" stroke-width="2"/>
      <circle cx="100" cy="100" r="38" fill="#FCD34D"/>
      <circle cx="100" cy="100" r="26" fill="#FDE047"/>
      <circle cx="100" cy="100" r="14" fill="#FFFFFF" opacity="0.8"/>
      <path d="M 75 85 L 70 75" stroke="#FCD34D" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      <path d="M 125 85 L 130 75" stroke="#FCD34D" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      <path d="M 75 115 L 70 125" stroke="#FCD34D" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      <path d="M 125 115 L 130 125" stroke="#FCD34D" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    </svg>`,
  },
  {
    id: "avatar_8",
    name: "Café",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <path d="M 70 80 L 75 140 Q 75 150 85 150 L 115 150 Q 125 150 125 140 L 130 80 Z" fill="#FFFFFF" stroke="#92400E" stroke-width="3"/>
      <ellipse cx="100" cy="80" rx="30" ry="10" fill="#6B4423"/>
      <path d="M 130 95 Q 145 95 150 105 Q 150 115 145 120 Q 140 122 130 120" fill="none" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>
      <rect x="65" y="150" width="70" height="8" rx="4" fill="#92400E"/>
      <path d="M 80 55 Q 78 48 82 45" stroke="#92400E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M 100 50 Q 98 43 102 40" stroke="#92400E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M 120 55 Q 118 48 122 45" stroke="#92400E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "avatar_9",
    name: "Montanha",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#DBEAFE"/>
      <path d="M 40 140 L 80 70 L 120 140 Z" fill="#6B7280"/>
      <path d="M 80 140 L 120 60 L 160 140 Z" fill="#9CA3AF"/>
      <path d="M 105 70 L 120 60 L 135 85 L 125 85 Z" fill="#F3F4F6"/>
      <circle cx="140" cy="60" r="15" fill="#FCD34D"/>
      <path d="M 100 110 L 105 105 L 105 115 Z" fill="#DC2626"/>
    </svg>`,
  },
  {
    id: "avatar_10",
    name: "Coroa",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <path d="M 60 110 L 70 80 L 100 95 L 130 80 L 140 110 L 130 120 L 70 120 Z" fill="#FBBF24" stroke="#F59E0B" stroke-width="3"/>
      <circle cx="70" cy="80" r="8" fill="#EF4444"/>
      <circle cx="100" cy="95" r="8" fill="#EF4444"/>
      <circle cx="130" cy="80" r="8" fill="#EF4444"/>
      <rect x="75" y="110" width="10" height="10" fill="#F59E0B"/>
      <rect x="95" y="110" width="10" height="10" fill="#F59E0B"/>
      <rect x="115" y="110" width="10" height="10" fill="#F59E0B"/>
    </svg>`,
  },
  {
    id: "avatar_11",
    name: "Diamante",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#EDE9FE"/>
      <path d="M 100 45 L 75 80 L 60 95 L 100 155 Z" fill="#C4B5FD"/>
      <path d="M 100 45 L 125 80 L 140 95 L 100 155 Z" fill="#A78BFA"/>
      <path d="M 60 95 L 100 155 L 140 95 Z" fill="#8B5CF6"/>
      <path d="M 75 80 L 60 95 L 140 95 L 125 80 Z" fill="#DDD6FE"/>
      <path d="M 100 45 L 75 80 L 125 80 Z" fill="#E9D5FF"/>
      <path d="M 100 45 L 100 155 M 60 95 L 140 95 M 75 80 L 125 80" stroke="#7C3AED" stroke-width="2" opacity="0.6"/>
      <circle cx="85" cy="75" r="4" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="115" cy="100" r="3" fill="#FFFFFF" opacity="0.8"/>
    </svg>`,
  },
  {
    id: "avatar_12",
    name: "Coração",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEE2E2"/>
      <path d="M 100 140 Q 65 110 65 85 Q 65 65 80 65 Q 90 65 100 75 Q 110 65 120 65 Q 135 65 135 85 Q 135 110 100 140 Z" fill="#EF4444" stroke="#DC2626" stroke-width="3"/>
      <path d="M 90 80 Q 85 75 85 73 Q 85 70 88 70 Q 91 70 93 75" fill="#FCA5A5" opacity="0.6"/>
      <path d="M 95 110 L 100 105 L 105 110" stroke="#FBBF24" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: "avatar_13",
    name: "Lua",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#1E293B"/>
      <path d="M 100 45 Q 85 50 75 65 Q 60 85 60 100 Q 60 115 75 135 Q 85 150 100 155 Q 90 150 82 140 Q 70 120 70 100 Q 70 80 82 60 Q 90 50 100 45 Z" fill="#FDE047"/>
      <circle cx="90" cy="80" r="6" fill="#CBD5E1" opacity="0.4"/>
      <circle cx="85" cy="105" r="8" fill="#CBD5E1" opacity="0.3"/>
      <circle cx="95" cy="130" r="5" fill="#CBD5E1" opacity="0.4"/>
      <circle cx="140" cy="60" r="2" fill="#FDE047"/>
      <circle cx="135" cy="75" r="2" fill="#FDE047"/>
      <circle cx="145" cy="90" r="2" fill="#FDE047"/>
    </svg>`,
  },
  {
    id: "avatar_14",
    name: "Átomo",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#DBEAFE"/>
      <ellipse cx="100" cy="100" rx="60" ry="20" fill="none" stroke="#3B82F6" stroke-width="3"/>
      <ellipse cx="100" cy="100" rx="20" ry="60" fill="none" stroke="#3B82F6" stroke-width="3"/>
      <ellipse cx="100" cy="100" rx="50" ry="35" fill="none" stroke="#60A5FA" stroke-width="2" transform="rotate(60 100 100)"/>
      <circle cx="100" cy="100" r="10" fill="#1E3A8A"/>
      <circle cx="160" cy="100" r="6" fill="#EF4444"/>
      <circle cx="40" cy="100" r="6" fill="#10B981"/>
      <circle cx="100" cy="40" r="6" fill="#FBBF24"/>
      <circle cx="100" cy="160" r="6" fill="#A78BFA"/>
    </svg>`,
  },
  {
    id: "avatar_15",
    name: "Vento",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#DBEAFE"/>
      <path d="M 40 75 Q 50 70 120 70 Q 140 70 145 80 Q 150 90 140 95 Q 130 100 120 95" stroke="#06B6D4" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M 55 100 Q 65 95 115 95 Q 130 95 133 103 Q 136 111 128 115 Q 120 119 112 115" stroke="#0EA5E9" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M 40 125 Q 50 120 130 120 Q 150 120 155 130 Q 160 140 148 145 Q 136 150 128 145" stroke="#0284C7" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="145" cy="80" r="4" fill="#67E8F9" opacity="0.8"/>
      <circle cx="133" cy="103" r="3" fill="#67E8F9" opacity="0.8"/>
      <circle cx="155" cy="130" r="4" fill="#67E8F9" opacity="0.8"/>
    </svg>`,
  },
  {
    id: "avatar_16",
    name: "Onda",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#DBEAFE"/>
      <path d="M 30 100 Q 50 70 70 100 Q 90 130 110 100 Q 130 70 150 100 Q 160 115 170 100" stroke="#0EA5E9" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M 30 120 Q 50 95 70 120 Q 90 145 110 120 Q 130 95 150 120 Q 160 132 170 120" stroke="#06B6D4" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M 30 80 Q 50 60 70 80 Q 90 100 110 80 Q 130 60 150 80 Q 160 90 170 80" stroke="#67E8F9" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.5"/>
    </svg>`,
  },
  {
    id: "avatar_17",
    name: "Planta",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#ECFDF5"/>
      <path d="M 100 140 L 100 80" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
      <path d="M 100 100 Q 80 90 75 75 Q 73 65 80 60 Q 88 58 95 65 Q 100 72 100 80" fill="#22C55E"/>
      <path d="M 100 110 Q 120 100 125 85 Q 127 75 120 70 Q 112 68 105 75 Q 100 82 100 90" fill="#16A34A"/>
      <path d="M 100 95 Q 85 88 82 78 Q 81 72 85 68 Q 90 66 95 72 Q 100 78 100 85" fill="#4ADE80"/>
      <ellipse cx="100" cy="145" rx="25" ry="10" fill="#92400E"/>
    </svg>`,
  },
  {
    id: "avatar_18",
    name: "Engrenagem",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#F3F4F6"/>
      <circle cx="100" cy="100" r="50" fill="#6B7280"/>
      <rect x="90" y="40" width="20" height="25" fill="#6B7280"/>
      <rect x="90" y="135" width="20" height="25" fill="#6B7280"/>
      <rect x="40" y="90" width="25" height="20" fill="#6B7280"/>
      <rect x="135" y="90" width="25" height="20" fill="#6B7280"/>
      <rect x="55" y="55" width="20" height="20" fill="#6B7280" transform="rotate(45 65 65)"/>
      <rect x="125" y="55" width="20" height="20" fill="#6B7280" transform="rotate(-45 135 65)"/>
      <rect x="55" y="125" width="20" height="20" fill="#6B7280" transform="rotate(-45 65 135)"/>
      <rect x="125" y="125" width="20" height="20" fill="#6B7280" transform="rotate(45 135 135)"/>
      <circle cx="100" cy="100" r="25" fill="#D1D5DB"/>
    </svg>`,
  },
  {
    id: "avatar_19",
    name: "Alvo",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEE2E2"/>
      <circle cx="100" cy="100" r="60" fill="#FCA5A5" stroke="#EF4444" stroke-width="3"/>
      <circle cx="100" cy="100" r="40" fill="#F87171" stroke="#DC2626" stroke-width="3"/>
      <circle cx="100" cy="100" r="20" fill="#EF4444" stroke="#B91C1C" stroke-width="3"/>
      <circle cx="100" cy="100" r="8" fill="#7F1D1D"/>
      <path d="M 100 30 L 105 55 L 95 55 Z" fill="#DC2626"/>
      <path d="M 100 170 L 105 145 L 95 145 Z" fill="#DC2626"/>
      <path d="M 30 100 L 55 95 L 55 105 Z" fill="#DC2626"/>
      <path d="M 170 100 L 145 95 L 145 105 Z" fill="#DC2626"/>
    </svg>`,
  },
  {
    id: "avatar_20",
    name: "Troféu",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <path d="M 70 60 L 70 90 Q 70 105 85 110 L 85 130 L 75 130 L 75 145 L 125 145 L 125 130 L 115 130 L 115 110 Q 130 105 130 90 L 130 60 Z" fill="#FBBF24" stroke="#F59E0B" stroke-width="3"/>
      <rect x="65" y="55" width="70" height="10" rx="2" fill="#F59E0B"/>
      <path d="M 65 75 L 55 75 Q 45 75 45 85 Q 45 95 55 95 L 65 95" fill="none" stroke="#F59E0B" stroke-width="3"/>
      <path d="M 135 75 L 145 75 Q 155 75 155 85 Q 155 95 145 95 L 135 95" fill="none" stroke="#F59E0B" stroke-width="3"/>
      <rect x="75" y="140" width="50" height="5" rx="2" fill="#D97706"/>
      <circle cx="100" cy="80" r="8" fill="#FBBF24"/>
      <path d="M 100 72 L 103 78 L 109 78 L 104 82 L 106 88 L 100 84 L 94 88 L 96 82 L 91 78 L 97 78 Z" fill="#EF4444"/>
    </svg>`,
  },
  {
    id: "avatar_21",
    name: "Plasma",
    svg: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <circle cx="100" cy="100" r="90" fill="#FEF3C7"/>
      <defs>
        <radialGradient id="plasmaGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style="stop-color:#EC4899;stop-opacity:1" />
          <stop offset="70%" style="stop-color:#8B5CF6;stop-opacity:0.8" />
          <stop offset="100%" style="stop-color:#3B82F6;stop-opacity:0.6" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="45" fill="url(#plasmaGrad)" opacity="0.9"/>
      <circle cx="85" cy="85" r="8" fill="#EC4899" opacity="0.8"/>
      <circle cx="115" cy="90" r="6" fill="#A855F7" opacity="0.8"/>
      <circle cx="95" cy="110" r="7" fill="#EC4899" opacity="0.7"/>
      <circle cx="120" cy="105" r="5" fill="#3B82F6" opacity="0.7"/>
      <circle cx="100" cy="70" r="4" fill="#A855F7" opacity="0.9"/>
      <circle cx="75" cy="100" r="5" fill="#3B82F6" opacity="0.8"/>
      <circle cx="110" cy="75" r="4" fill="#EC4899" opacity="0.8"/>
      <circle cx="100" cy="100" r="25" fill="none" stroke="#EC4899" stroke-width="2" opacity="0.5"/>
    </svg>`,
  },
];

import type { Player } from '@hansu/shared'

const HEART = 'M0 3 C0 -1 5 -2 6 2 C7 -2 12 -1 12 3 C12 7 6 10 6 12 C6 10 0 7 0 3 Z'
const SPARKLE = 'M0 0 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 Z'

export default function Celebration({ winner, className }: { winner: Player; className?: string }) {
  const white = winner === -1
  const stone = white ? { fill: '#fbfaf4', stroke: '#26292b', strokeWidth: 5 } : { fill: '#26292b' }
  return (
    <svg
      className={className}
      viewBox="0 0 160 170"
      role="img"
      aria-label={white ? '기뻐하는 백돌' : '기뻐하는 흑돌'}
    >
      <path transform="translate(14 30) rotate(-30)" d={SPARKLE} fill="#e2893f" />
      <path transform="translate(144 46) rotate(15) scale(0.75)" d={SPARKLE} fill="#9cc285" />
      <path transform="translate(136 12) scale(0.55)" d={SPARKLE} fill="#e2893f" />
      <ellipse cx="80" cy="160" rx="44" ry="6" fill="#26292b" fillOpacity="0.12" />
      <circle cx="80" cy="88" r="64" {...stone} />
      <path
        d="M38 66 A48 48 0 0 1 60 42"
        stroke={white ? '#26292b' : '#ffffff'}
        strokeOpacity={white ? 0.15 : 0.5}
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path transform="translate(48 70) scale(1.5)" d={HEART} fill="#f08a8a" />
      <path transform="translate(94 70) scale(1.5)" d={HEART} fill="#f08a8a" />
      <ellipse cx="44" cy="104" rx="9" ry="5.5" fill="#e9a07a" />
      <ellipse cx="116" cy="104" rx="9" ry="5.5" fill="#e9a07a" />
      <path d="M66 102 q14 18 28 0 Z" fill="#e9a07a" />
    </svg>
  )
}

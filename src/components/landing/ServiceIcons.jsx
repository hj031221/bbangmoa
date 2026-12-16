// 서비스 소개 그림은 로고의 식빵 실루엣과 사이트의 강조색을 공유한다.
const gold = 'var(--bm-gold)'
const coral = 'var(--bm-accent)'
const brown = 'var(--brown)'
const cream = '#FFE2AD'

function Icon({ children }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

function Loaf({ fill = gold }) {
  return <path fill={fill} d="M-15 6V-3a5.3 5.3 0 0 1 10-2.5 5.6 5.6 0 0 1 10 0A5.3 5.3 0 0 1 15-3V6q0 4-4 4h-22q-4 0-4-4Z" />
}

function Heart() {
  return <path fill={coral} d="M0-6C-6-15-22-5-2 9Q0 10.5 2 9C22-5 6-15 0-6Z" />
}

export function BreadSearchIcon() {
  return (
    <Icon>
      <path d="M41 41l13 13" stroke={brown} strokeWidth="9" />
      <circle cx="27" cy="27" r="20" stroke={brown} strokeWidth="5" />
      <g transform="translate(27 27) scale(.88)"><Loaf /></g>
    </Icon>
  )
}

export function BakeryMapIcon() {
  return (
    <Icon>
      <path fill={gold} d="M5 25q0-3 3-4l14-5v34L9 55q-4 1-4-3ZM40 22l15-5q4-1 4 3v26q0 3-3 4l-16 6Z" />
      <path fill={cream} d="M22 16l18 6v34l-18-6Z" />
      <path fill={coral} d="M37 5a15 15 0 0 0-13 22l10 16q3 5 6 0l10-16A15 15 0 0 0 37 5Z" />
      <g transform="translate(37 20) scale(.56)"><Loaf fill="#fff" /></g>
    </Icon>
  )
}

export function CameraIcon() {
  return (
    <Icon>
      <path fill={brown} d="M18 20l4-8q1-3 5-3h10q4 0 5 3l4 8Z" />
      <rect x="5" y="17" width="54" height="36" rx="8" fill={coral} />
      <circle cx="32" cy="35" r="13" fill="#fff" />
      <circle cx="32" cy="35" r="8" fill={brown} />
      <path d="M48 24h4" stroke="#fff" strokeWidth="3.5" />
    </Icon>
  )
}

export function DayTripIcon() {
  return (
    <Icon>
      <path d="M4 34h7M7 42h4" stroke={coral} strokeWidth="4" />
      <path fill={gold} d="M14 34l8-15q2-5 8-5h10q6 0 8 5l5 12q8 2 8 10v4q0 4-4 4H18q-5 0-5-5v-5Z" />
      <path fill="#fff" d="M22 31l5-9q1-2 4-2h3v11Zm16-11h2q2 0 3 2l4 9h-9Z" />
      <circle cx="25" cy="48" r="6.5" fill={brown} />
      <circle cx="50" cy="48" r="6.5" fill={brown} />
    </Icon>
  )
}

export function SavedBookIcon() {
  return (
    <Icon>
      <rect x="11" y="7" width="42" height="50" rx="7" fill={gold} />
      <path d="M9 19h7M9 32h7M9 45h7" stroke={brown} strokeWidth="4.5" />
      <path d="M25 20h18M25 29h12" stroke="#fff" strokeWidth="4" />
      <g transform="translate(47 47) scale(1.25)" stroke="#fff" strokeWidth="3" paintOrder="stroke">
        <Heart />
      </g>
    </Icon>
  )
}

export function BreadFriendsIcon() {
  return (
    <Icon>
      <path fill={coral} d="M27 22h25q8 0 8 8v11q0 3-2 6l4 9-13-4H34q-7 0-7-7Z" />
      <g transform="translate(25 26) scale(1.43)" stroke="#fff" strokeWidth="4" paintOrder="stroke">
        <Loaf />
      </g>
      <path d="M6 32l-3 14 15-6" fill={gold} />
      <path d="M15 27h.1M25 27h.1M35 27h.1" stroke="#fff" strokeWidth="5" />
    </Icon>
  )
}

export function AreaIcon() {
  return (
    <Icon>
      <path fill={coral} d="M32 5a20 20 0 0 0-17 31l13 20q4 6 8 0l13-20A20 20 0 0 0 32 5Z" />
      <circle cx="32" cy="25" r="8" fill="white" />
    </Icon>
  )
}

export function QuestionIcon() {
  return (
    <Icon>
      <path fill={gold} d="M7 23q0-13 13-13h24q13 0 13 13v11q0 13-13 13H31L16 57l2-10Q7 46 7 34Z" />
      <path d="M20 29h.1M32 29h.1M44 29h.1" stroke="#fff" strokeWidth="6" />
    </Icon>
  )
}

export function MatchIcon() {
  return (
    <Icon>
      <g transform="translate(32 31) scale(1.65 2.05)"><Loaf /></g>
      <path d="M21 32l8 8 14-16" stroke="#fff" strokeWidth="5.5" />
    </Icon>
  )
}

export function FavoriteIcon() {
  return (
    <Icon>
      <g transform="translate(32 33) scale(2.3)"><Heart /></g>
    </Icon>
  )
}

export function RouteIcon() {
  return (
    <Icon>
      <path d="M12 51h32a7.5 7.5 0 0 0 0-15H22a7.5 7.5 0 0 1 0-15h12" stroke={brown} strokeWidth="5" />
      <circle cx="12" cy="51" r="7" fill={gold} />
      <path d="M34 21V8" stroke={brown} strokeWidth="5" />
      <path d="M32 6h24q3 0 1 3l-5 6 5 6q2 3-1 3H32Z" fill={coral} />
    </Icon>
  )
}

export function BakeryIcon() {
  return (
    <Icon>
      <rect x="10" y="22" width="44" height="33" rx="4" fill={cream} />
      <path d="M36 55V41a6 6 0 0 1 12 0v14Z" fill={brown} />
      <rect x="16" y="35" width="14" height="11" rx="2" fill="#fff" />
      <path fill={coral} d="M12 10h40l6 14a5.2 6 0 0 1-10.4 0H16.4A5.2 6 0 0 1 6 24Z" />
      <path fill="#FFF4DC" d="M20 10h24l3.6 14a5.2 6 0 0 1-10.4 0H26.8a5.2 6 0 0 1-10.4 0Z" />
      <path fill={coral} d="M28 10h8l1.2 14a5.2 6 0 0 1-10.4 0Z" />
    </Icon>
  )
}

export function SuitcaseIcon() {
  return (
    <Icon>
      <path d="M24 18v-7q0-3 3-3h10q3 0 3 3v7M18 51v5M46 51v5" stroke={brown} strokeWidth="5" />
      <rect x="6" y="16" width="52" height="36" rx="8" fill={gold} />
      <path d="M18 16v36M46 16v36" stroke={cream} strokeWidth="5" strokeLinecap="butt" />
      <rect x="26" y="25" width="15" height="10" rx="2.5" transform="rotate(-15 33 30)" fill={coral} />
    </Icon>
  )
}

export function DayPlanIcon() {
  return (
    <Icon>
      <rect x="6" y="11" width="45" height="41" rx="7" fill={cream} />
      <path fill={coral} d="M6 24v-6q0-7 7-7h31q7 0 7 7v6Z" />
      <path d="M18 7v9M39 7v9" stroke={brown} strokeWidth="5" />
      <circle cx="44" cy="43" r="16" fill={gold} stroke="#fff" strokeWidth="3" />
      <path d="M44 35v8l6 3" stroke={brown} strokeWidth="3.5" />
    </Icon>
  )
}

export function GroupIcon() {
  return (
    <Icon>
      <g fill={gold}>
        <circle cx="16" cy="24" r="8" />
        <circle cx="48" cy="24" r="8" />
        <path d="M4 46a12 12 0 0 1 24 0v3H7q-3 0-3-3ZM36 46a12 12 0 0 1 24 0q0 3-3 3H36Z" />
      </g>
      <g fill={coral} stroke="#fff" strokeWidth="3">
        <circle cx="32" cy="20" r="11" />
        <path d="M14 50a18 17 0 0 1 36 0q0 5-5 5H19q-5 0-5-5Z" />
      </g>
    </Icon>
  )
}

import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="9" cy="9" r="5.75" />
      <path d="M13.5 13.5L17 17" strokeLinecap="round" />
    </svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path
        d="M10 17.25s5.25-4.3 5.25-8.75a5.25 5.25 0 1 0-10.5 0c0 4.45 5.25 8.75 5.25 8.75Z"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="8.5" r="1.75" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
      <path d="M6.5 2.75v3M13.5 2.75v3M3 8.25h14" strokeLinecap="round" />
    </svg>
  );
}

export function TicketIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path
        d="M3.25 6.5A1.5 1.5 0 0 1 4.75 5h10.5a1.5 1.5 0 0 1 1.5 1.5v1.75a1.75 1.75 0 0 0 0 3.5v1.75a1.5 1.5 0 0 1-1.5 1.5H4.75a1.5 1.5 0 0 1-1.5-1.5v-1.75a1.75 1.75 0 0 0 0-3.5V6.5Z"
        strokeLinejoin="round"
      />
      <path d="M8.5 5.5v9" strokeDasharray="2 2" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.9} aria-hidden="true" {...props}>
      <path d="M4.5 10h11m-4.25-4.25L15.5 10l-4.25 4.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MusicIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path d="M8 14.5V5.5l8-1.75v9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6" cy="14.5" r="2" />
      <circle cx="14" cy="12.75" r="2" />
    </svg>
  );
}

export function ConferenceIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="7.5" cy="7" r="2.25" />
      <path d="M3.25 15.25a4.25 4.25 0 0 1 8.5 0" strokeLinecap="round" />
      <circle cx="13.75" cy="7.75" r="1.75" />
      <path d="M12.5 11.75a3.5 3.5 0 0 1 4.25 3.5" strokeLinecap="round" />
    </svg>
  );
}

export function SportsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="6.75" />
      <path d="M10 3.25v13.5M3.25 10h13.5" strokeLinecap="round" />
    </svg>
  );
}

export function TheatreIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path
        d="M4 4.5h12v5.25c0 3.45-2.7 6-6 6s-6-2.55-6-6V4.5Z"
        strokeLinejoin="round"
      />
      <path d="M7.5 8.5h.01M12.5 8.5h.01M7.75 11.75c.65.65 1.4.95 2.25.95s1.6-.3 2.25-.95" strokeLinecap="round" />
    </svg>
  );
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="7.25" />
      <path d="m7 10.25 2 2 4-4.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6.25V10l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BanIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="m5.25 5.25 9.5 9.5" strokeLinecap="round" />
    </svg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path
        d="M13.75 3.75a1.75 1.75 0 0 1 2.5 2.5L7 15.5l-3.5 1 1-3.5 9.25-9.25Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path d="M4.5 5.75h11M8 5.75V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.75" strokeLinecap="round" />
      <path
        d="M6 5.75l.65 9.5a1.5 1.5 0 0 0 1.5 1.4h3.7a1.5 1.5 0 0 0 1.5-1.4l.65-9.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <rect x="3" y="4.75" width="14" height="10.5" rx="2" />
      <path d="m3.75 6.25 6.25 4.5 6.25-4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <rect x="4.5" y="8.75" width="11" height="7.75" rx="2" />
      <path d="M7 8.75V6.5a3 3 0 0 1 6 0v2.25" strokeLinecap="round" />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <circle cx="10" cy="6.75" r="3" />
      <path d="M4.25 16.25a5.75 5.75 0 0 1 11.5 0" strokeLinecap="round" />
    </svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path
        d="M2.5 10s2.75-4.75 7.5-4.75S17.5 10 17.5 10s-2.75 4.75-7.5 4.75S2.5 10 2.5 10Z"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.25" />
    </svg>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" {...props}>
      <path d="m3.5 3.5 13 13" strokeLinecap="round" />
      <path
        d="M8.4 5.45A7.6 7.6 0 0 1 10 5.25c4.75 0 7.5 4.75 7.5 4.75a12.8 12.8 0 0 1-2.55 3.1M12.2 14.3A7.5 7.5 0 0 1 10 14.75C5.25 14.75 2.5 10 2.5 10a12.7 12.7 0 0 1 3.35-3.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

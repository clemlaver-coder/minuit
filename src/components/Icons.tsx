import type { ComponentType, ReactNode, SVGProps } from 'react';
import type { Category } from '../types';

export type IconProps = SVGProps<SVGSVGElement> & { size?: number };

interface SvgProps extends IconProps {
  children: ReactNode;
}

function Svg({ size = 20, children, ...props }: SvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function SparklesIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path
        d="M11 3.5l1.7 4.6 4.6 1.7-4.6 1.7L11 16.1l-1.7-4.6-4.6-1.7 4.6-1.7L11 3.5z"
        fill="currentColor"
        stroke="none"
      />
      <path
        d="M18.5 14.5l.8 2.1 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.1z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M5.5 2.5v3M4 4h3" />
    </Svg>
  );
}

export function BirthdayIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M4.5 20.5h15" />
      <path d="M6 20.5v-5.2A2.3 2.3 0 0 1 8.3 13h7.4a2.3 2.3 0 0 1 2.3 2.3v5.2" />
      <path d="M6 16.7c1.5 1.5 3 1.5 4.5 0s3-1.5 4.5 0 2.2 1.4 3 1.1" />
      <path d="M8.5 13V9.2M12 13V9.2M15.5 13V9.2" />
      <path
        d="M8.5 6.6c.7-.8.7-1.7 0-2.8-.7 1.1-.7 2 0 2.8z"
        fill="currentColor"
        stroke="none"
      />
      <path
        d="M12 6.6c.7-.8.7-1.7 0-2.8-.7 1.1-.7 2 0 2.8z"
        fill="currentColor"
        stroke="none"
      />
      <path
        d="M15.5 6.6c.7-.8.7-1.7 0-2.8-.7 1.1-.7 2 0 2.8z"
        fill="currentColor"
        stroke="none"
      />
    </Svg>
  );
}

export function VacationIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="12" cy="8.8" r="3.6" />
      <path d="M12 2.2v1.4M12 13.8v1.4M4.2 8.8h1.4M18.4 8.8h1.4" />
      <path d="M6.5 3.3l1 1M16.5 13.3l1 1M17.5 3.3l-1 1M7.5 13.3l-1 1" />
      <path d="M3 19.4c1.6 0 1.8-1.3 3.5-1.3s1.9 1.3 3.5 1.3 1.8-1.3 3.5-1.3 1.9 1.3 3.5 1.3 1.8-1.3 3.5-1.3" />
    </Svg>
  );
}

export function CalendarIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </Svg>
  );
}

export function ClockIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </Svg>
  );
}

export function PencilIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </Svg>
  );
}

export function TrashIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" />
    </Svg>
  );
}

export function PlusIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function ArrowRightIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowDownIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </Svg>
  );
}

export function CheckIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function LockIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <rect x="4.5" y="10.5" width="15" height="10.5" rx="3" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
    </Svg>
  );
}

export function AlertIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5" />
      <circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export const CATEGORY_ICONS: Record<Category, ComponentType<IconProps>> = {
  anniversaire: BirthdayIcon,
  vacances: VacationIcon,
  autre: SparklesIcon,
};

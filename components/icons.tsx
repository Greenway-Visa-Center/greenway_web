import type { SVGProps } from "react";

// Stroke icons taken from the design. Decorative by default (aria-hidden).
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function make(paths: React.ReactNode, defaults: { strokeWidth?: number; fill?: boolean } = {}) {
  function Icon({ size = 20, strokeWidth, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={defaults.fill ? "currentColor" : "none"}
        stroke={defaults.fill ? "none" : "currentColor"}
        strokeWidth={strokeWidth ?? defaults.strokeWidth ?? 2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className="shrink-0"
        {...props}
      >
        {paths}
      </svg>
    );
  }
  return Icon;
}

export const GlobeIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></>, { strokeWidth: 1.8 });
export const CloseIcon = make(<path d="M6 6l12 12M18 6L6 18" />);
export const MenuIcon = make(<path d="M4 7h16M4 12h16M4 17h16" />);
export const ChevronDownIcon = make(<path d="M6 9l6 6 6-6" />);
export const ChevronLeftIcon = make(<path d="M15 6l-6 6 6 6" />);
export const ChevronRightIcon = make(<path d="M9 6l6 6-6 6" />);
export const ArrowRightIcon = make(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowUpRightIcon = make(<path d="M7 17L17 7M9 7h8v8" />);
export const CheckIcon = make(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const NewspaperIcon = make(<><path d="M5 4h11v15a1 1 0 001 1H6a2 2 0 01-2-2V5a1 1 0 011-1z" /><path d="M16 8h3a1 1 0 011 1v9a2 2 0 01-2 2M8 8h4M8 12h4M8 16h4" /></>, { strokeWidth: 1.8 });
export const PlayIcon = make(<path d="M8 5.5v13l10.5-6.5z" />, { fill: true });
export const PauseIcon = make(<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />, { fill: true });
export const StarIcon = make(<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" />);
export const ShieldCheckIcon = make(<><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>);
export const IdCardIcon = make(<><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M9 16h6" /></>, { strokeWidth: 1.8 });
export const GraduationIcon = make(<path d="M2 9l10-5 10 5-10 5z M6 11v5c3 2.5 9 2.5 12 0v-5" />, { strokeWidth: 1.7 });
export const FamilyIcon = make(<path d="M9 7a3 3 0 100 .1 M17 9a2.5 2.5 0 100 .1 M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M14 20c0-2.2 1.3-4 3-4s3 1.8 3 4" />, { strokeWidth: 1.7 });
export const SchoolIcon = make(<path d="M4 20V9l8-5 8 5v11 M9 20v-6h6v6" />, { strokeWidth: 1.7 });
export const SendIcon = make(<path d="M3 12l18-8-6 18-3-7z" />, { strokeWidth: 1.7 });
export const FlagIcon = make(<path d="M4 21V4 M4 4h12l-2 4 2 4H4" />, { strokeWidth: 1.7 });
export const ClipboardCheckIcon = make(<><path d="M9 4h6M9 4a1 1 0 00-1 1v1h8V5a1 1 0 00-1-1M8 6H6v15h12V6h-2" /><path d="M9 13l2 2 4-4" /></>, { strokeWidth: 1.7 });
export const PhoneIcon = make(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />);
export const WhatsAppIcon = make(<path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-3.9-1z" />);
export const MailIcon = make(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>, { strokeWidth: 1.8 });
export const MapPinIcon = make(<><path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></>, { strokeWidth: 1.8 });
export const MapPinSolidIcon = make(<path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1112 6.5a2.5 2.5 0 010 5z" />, { fill: true });
export const ClockIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, { strokeWidth: 1.8 });
export const FacebookIcon = make(<path d="M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />);
export const TikTokIcon = make(<path d="M14 3v11.5a3.5 3.5 0 11-3.5-3.5M14 3c.4 2.6 2.4 4.6 5 5" />);
export const InstagramIcon = make(<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></>);
export const AlertCircleIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></>);
export const AlertTriangleIcon = make(<><path d="M12 3l9 16H3z" /><path d="M12 10v4M12 17h.01" /></>);
export const SpinnerIcon = make(<path d="M12 3a9 9 0 109 9" />, { strokeWidth: 2.5 });
export const SearchIcon = make(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>);
export const InboxIcon = make(<path d="M4 4h16v12H8l-4 4z" />);
export const CalendarIcon = make(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>);
export const BuildingIcon = make(<><path d="M4 19V6l8-3 8 3v13" /><path d="M9 21v-6h6v6" /></>);
export const PenIcon = make(<path d="M4 20h4L19 9l-4-4L4 16z" />);
/** Lucide "plane" (ISC licence, lucide.dev). Drawn on a 24×24 grid, nose pointing up-right. */
export const PLANE_PATH =
  "M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z";
export const PlaneIcon = make(<path d={PLANE_PATH} />);
export const MoreIcon = make(<><circle cx="5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="19" cy="12" r="1.4" /></>, { fill: true });

export const GridIcon = make(<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>, { strokeWidth: 1.8 });
export const UsersIcon = make(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5" /><path d="M16 4.6a3.5 3.5 0 010 6.8M18 13.8c2.1.8 3.5 3 3.5 6.2" /></>, { strokeWidth: 1.8 });
export const LogOutIcon = make(<><path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3" /><path d="M10 17l-5-5 5-5M5 12h11" /></>, { strokeWidth: 1.8 });
export const KeyIcon = make(<><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M17 6l3 3M14.5 8.5l2 2" /></>, { strokeWidth: 1.8 });
export const CopyIcon = make(<><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" /></>, { strokeWidth: 1.8 });
export const ActivityIcon = make(<path d="M3 12h4l3-8 4 16 3-8h4" />, { strokeWidth: 1.8 });
export const MegaphoneIcon = make(<><path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1z" /><path d="M15 8.5a4 4 0 010 7M18 6a7 7 0 010 12" /></>, { strokeWidth: 1.8 });
export const SparkleIcon = make(<><path d="M10 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z" /><path d="M18 14c.3 1.8 1.2 2.7 3 3-1.8.3-2.7 1.2-3 3-.3-1.8-1.2-2.7-3-3 1.8-.3 2.7-1.2 3-3z" /></>, { strokeWidth: 1.7 });
export const SlidersIcon = make(<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4" />, { strokeWidth: 1.8 });
export const ServerIcon = make(<><rect x="4" y="4" width="16" height="7" rx="2" /><rect x="4" y="13" width="16" height="7" rx="2" /><path d="M8 7.5h.01M8 16.5h.01" /></>, { strokeWidth: 1.8 });

export const BookIcon = make(<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 21V5M8 7h7" />, { strokeWidth: 1.7 });
export const CompassIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></>, { strokeWidth: 1.7 });

export const categoryIcons = {
  graduation: GraduationIcon,
  family: FamilyIcon,
  school: SchoolIcon,
  send: SendIcon,
  flag: FlagIcon,
  book: BookIcon,
  compass: CompassIcon,
  plane: PlaneIcon,
} as const;

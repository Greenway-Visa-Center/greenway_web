import type { ComponentType } from "react";

/** `motion`: false when the visitor switched effects off or prefers reduced motion (decorations stay, still). */
export type ThemePart = ComponentType<{ motion: boolean }>;

/**
 * What a festival theme module (components/festive/themes/*) provides. Each part is optional; the
 * festival's entry in lib/festivals.ts lists the effects staff can switch on, which should match.
 */
export type FestiveTheme = {
  /** Small icon for the greeting bar and the effects button */
  Icon: ComponentType<{ className?: string }>;
  /** What the effects button turns on and off, e.g. "snow" */
  motionLabel: string;
  /** Falls over every page (fixed, behind the header) */
  falling?: ThemePart;
  /** Hangs under the header */
  lights?: ThemePart;
  /** Along the top of the footer */
  footer?: ThemePart;
  /** On the logo mark in the header */
  logo?: ThemePart;
  /** Clickable surprise in the home page's top section */
  surprise?: ThemePart;
  /** Background sparkle in the home page's top section */
  stars?: ThemePart;
  /** Added to the "Received" stamp after an enquiry */
  stamp?: { Decoration: ComponentType; note: string };
};

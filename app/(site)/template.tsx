import { ViewTransition } from "react";

/*
 * Re-mounts on every navigation: a soft crossfade between pages, done by the browser's View Transitions API
 * (React <ViewTransition>), together with the destination photo morph (components/motion/photo-transition.tsx).
 *
 * This used to be a Motion fade-in starting at opacity 0. That clashes with view transitions: the browser
 * snapshots the new page immediately, so it captured a blank page under the morph. Doing the fade here too
 * keeps both in one animation.
 *
 * enter/exit only (default="none"): no fade on in-page updates such as form submissions.
 * Browsers without View Transitions change page without a fade; reduced motion is handled in globals.css.
 */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      {children}
    </ViewTransition>
  );
}

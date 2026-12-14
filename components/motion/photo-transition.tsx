import { ViewTransition } from "react";
import { destinationPhotoName } from "@/lib/site";

/*
 * Card-to-page morph (Dec 2026). Wrap a destination's card photo and its page's header photo in this, with
 * the same slug: when a visitor clicks the card, the browser grows the card photo into the header photo
 * (React <ViewTransition>, the browser's View Transitions API; no configuration needed in Next.js 16.4).
 * Going back reverses it. Browsers without View Transitions just change page as before.
 *
 * share="morph" + default="none": only the matched pair morphs, never on unrelated updates. Both are
 * needed together (with default="none" and no share, the pair silently stops morphing).
 * The look (duration, slight blur mid-flight) and reduced-motion handling are in app/globals.css.
 */
export function DestinationPhotoTransition({ slug, named = true, children }: { slug: string; named?: boolean; children: React.ReactNode }) {
  // A name may appear only once per page; a destination listed twice is named in one place only
  if (!named) return <>{children}</>;
  return (
    // enter/exit: a photo with no partner on the other page (every card you didn't click) fades with the
    // page instead of staying frozen on screen until the morph ends
    <ViewTransition name={destinationPhotoName(slug)} share="morph" enter="page-fade" exit="page-fade" default="none">
      {children}
    </ViewTransition>
  );
}

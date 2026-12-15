"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ActivityIcon, BookIcon, CompassIcon, MailIcon, MegaphoneIcon, NewspaperIcon, PenIcon, GridIcon, IdCardIcon, InboxIcon, LogOutIcon, MenuIcon, CloseIcon, ServerIcon, SlidersIcon, SparkleIcon, UsersIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";
import { BrandMark } from "@/components/site/brand";
import { ROLE_LABELS, type Role } from "@/lib/roles";
import { cn } from "@/lib/utils";

const ICONS = { grid: GridIcon, inbox: InboxIcon, book: BookIcon, compass: CompassIcon, megaphone: MegaphoneIcon, pen: PenIcon, newspaper: NewspaperIcon, sparkle: SparkleIcon, mail: MailIcon, sliders: SlidersIcon, users: UsersIcon, activity: ActivityIcon, server: ServerIcon } as const;

export type NavItem = { label: string; href: string; icon: keyof typeof ICONS };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

export function AdminSidebar({
  nav,
  user,
  setupRequired,
}: {
  nav: NavItem[];
  user: { name: string; email: string; role: Role };
  setupRequired: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const signOut = async () => {
    setSigningOut(true);
    await authClient.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const linkClass = (active: boolean) =>
    cn(
      "flex min-h-11 items-center gap-2.5 rounded-[10px] px-3 text-sm text-on-deep-muted no-underline hover:bg-white/6 hover:text-white",
      active && "bg-white/10 font-semibold text-white",
    );

  return (
    <aside aria-label="Console navigation" className="bg-deep text-on-deep-muted md:sticky md:top-0 md:flex md:h-dvh md:w-[248px] md:shrink-0 md:flex-col">
      {/* Brand + mobile menu toggle */}
      <div className="flex items-center justify-between gap-2.5 px-4 py-3.5 md:px-5 md:pt-6 md:pb-5">
        <Link href="/admin" className="flex items-center gap-2.5 no-underline">
          <BrandMark size={36} onDark />
          <span className="flex flex-col leading-[1.1]">
            <strong className="font-display text-base text-white">Greenway</strong>
            <span className="text-xs text-on-deep-muted">Staff console</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="console-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex size-11 items-center justify-center rounded-[10px] border border-white/20 text-white md:hidden"
        >
          {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      <div id="console-nav" className={cn("flex-1 flex-col gap-1.5 px-3 pb-4 md:flex md:px-3.5", open ? "flex" : "hidden")}>
        <nav aria-label="Console" className="flex flex-col gap-1">
          {nav.map(({ label, href, icon }) => {
            const Icon = ICONS[icon];
            const active = isActive(href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={linkClass(active)}>
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
          {setupRequired && <p className="px-3 py-2 text-[13px] leading-snug text-on-deep-soft">Finish setting up your account to open the console.</p>}
        </nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-white/10 pt-3">
          <Link href="/admin/account" aria-current={isActive("/admin/account") ? "page" : undefined} onClick={() => setOpen(false)} className={linkClass(isActive("/admin/account"))}>
            <IdCardIcon size={18} />
            My account
          </Link>
          <button type="button" onClick={signOut} disabled={signingOut} className={cn(linkClass(false), "w-full text-left disabled:opacity-60")}>
            <LogOutIcon size={18} />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
          <div className="mt-2 flex items-center gap-2.5 px-2 py-2">
            <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-white">
              {initials(user.name)}
            </span>
            <span className="min-w-0 text-[13px] leading-[1.3]">
              <strong className="block truncate text-white">{user.name}</strong>
              {ROLE_LABELS[user.role]}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

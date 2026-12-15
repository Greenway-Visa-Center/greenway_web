import { AdminSidebar, type NavItem } from "@/components/admin/admin-sidebar";
import { SessionExpiry } from "@/components/admin/session-expiry";
import { pendingSetup, requireStaff } from "@/lib/auth-guard";
import { can } from "@/lib/roles";

/*
 * Signed-in console shell. Every page below this layout must still call requireStaff /
 * requirePermission itself (layouts don't re-run on every navigation), and every action
 * must call assertPermission.
 */
export default async function ConsoleLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const staff = await requireStaff({ allowSetup: true });
  const setup = pendingSetup(staff);
  const setupRequired = setup.password || setup.twoFactor;

  // Every console area; System extras (retention, maintenance) arrive in Phase 8.
  const nav: NavItem[] = setupRequired
    ? []
    : ([
        { label: "Dashboard", href: "/admin", icon: "grid", show: can(staff.role, "dashboard.view") },
        { label: "Inquiries", href: "/admin/inquiries", icon: "inbox", show: can(staff.role, "inquiries.view") },
        { label: "IELTS batches", href: "/admin/ielts", icon: "book", show: can(staff.role, "ielts.manage") || can(staff.role, "ielts.registrations") },
        { label: "Eligibility check", href: "/admin/eligibility", icon: "compass", show: can(staff.role, "eligibility.edit") },
        { label: "Promotions", href: "/admin/promotions", icon: "megaphone", show: can(staff.role, "content.manage") },
        { label: "Festival themes", href: "/admin/festivals", icon: "sparkle", show: can(staff.role, "content.manage") },
        { label: "Website content", href: "/admin/content", icon: "pen", show: can(staff.role, "content.manage") },
        { label: "Blog", href: "/admin/blog", icon: "newspaper", show: can(staff.role, "content.manage") },
        { label: "Newsletter", href: "/admin/newsletter", icon: "mail", show: can(staff.role, "newsletter.view") },
        { label: "Site settings", href: "/admin/settings", icon: "sliders", show: can(staff.role, "settings.manage") },
        { label: "Staff", href: "/admin/staff", icon: "users", show: can(staff.role, "staff.manage") },
        { label: "Activity log", href: "/admin/activity", icon: "activity", show: can(staff.role, "activity.view") },
        { label: "System", href: "/admin/system", icon: "server", show: can(staff.role, "system.manage") },
      ] satisfies (NavItem & { show: boolean })[]).filter((i) => i.show);

  return (
    <div className="flex min-h-dvh flex-col bg-[#F6F5F1] text-ink md:flex-row">
      <AdminSidebar nav={nav} user={{ name: staff.name, email: staff.email, role: staff.role }} setupRequired={setupRequired} />
      <main id="main" className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-6 md:px-8 md:py-7">
        <SessionExpiry expiresAt={staff.sessionExpiresAt.toISOString()} />
        {children}
      </main>
    </div>
  );
}

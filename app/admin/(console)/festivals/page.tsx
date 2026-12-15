import type { Metadata } from "next";
import { FestivalForms } from "@/components/admin/festival-forms";
import { PageHeader } from "@/components/admin/ui";
import { requirePermission } from "@/lib/auth-guard";
import { colomboToday } from "@/lib/festivals";
import { loadSettingsFresh } from "@/lib/settings";

export const metadata: Metadata = { title: "Festival themes" };

export default async function FestivalsPage() {
  await requirePermission("content.manage");
  const settings = await loadSettingsFresh();

  return (
    <>
      <PageHeader
        title="Festival themes"
        description="Seasonal decorations for the website. Each theme switches on and off by itself between its dates, every year (Sri Lanka time). Only one shows at a time."
      />
      <FestivalForms initial={settings.festivals} today={colomboToday().monthDay} />
    </>
  );
}

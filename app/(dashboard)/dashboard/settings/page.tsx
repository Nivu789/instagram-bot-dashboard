import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";

import { SettingsContent } from
  "@/components/settings/settings-content";

export default async function SettingsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <SettingsContent email={session.email} />
  );
}
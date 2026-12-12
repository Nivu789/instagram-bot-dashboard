import { redirect } from "next/navigation";

import { CreateAutomation } from
  "@/components/automations/create-automation";

interface PageProps {
  searchParams: Promise<{
    mediaId?: string | string[];
  }>;
}

export default async function CreateAutomationPage({
  searchParams,
}: PageProps) {
  const { mediaId } = await searchParams;

  if (
    typeof mediaId !== "string" ||
    !/^\d+$/.test(mediaId)
  ) {
    redirect("/dashboard/posts");
  }

  return <CreateAutomation mediaId={mediaId} />;
}
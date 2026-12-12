import { notFound } from "next/navigation";

import { EditAutomation } from
  "@/components/automations/edit-automation";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditAutomationPage({
  params,
}: PageProps) {
  const { id } = await params;

  if (!/^[a-f\d]{24}$/i.test(id)) {
    notFound();
  }

  return <EditAutomation id={id} />;
}
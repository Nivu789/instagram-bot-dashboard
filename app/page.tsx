import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <SessionRedirect />
    </Suspense>
  );
}

async function SessionRedirect() {
  const session = await getSession();

  return redirect(session ? "/dashboard" : "/login");
}
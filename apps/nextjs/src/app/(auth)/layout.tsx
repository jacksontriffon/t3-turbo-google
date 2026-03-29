import { redirect } from "next/navigation";

import { getSession } from "~/auth/server";

export default async function AuthLayout(props: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return props.children;
}

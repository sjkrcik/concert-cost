import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/AppHeader";
import { AppNav } from "@/components/AppNav";
import { getProfile } from "@/lib/profiles";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const { profile } = await getProfile(user.id);

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-0">
      <AppHeader
        email={user.email ?? "Logged in"}
        profileImageUrl={profile?.profile_image_url ?? null}
      />
      <AppNav />
      <main className="flex-1 page-container py-6">{children}</main>
    </div>
  );
}

import { ProfileForm } from "@/components/ProfileForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getProfile } from "@/lib/profiles";
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { profile } = await getProfile(user.id);

  return (
    <div className="page-section">
      <PageHeader
        title="My Profile"
        subtitle="Your photo, favorite genre, and home address — private to your account."
      />
      <ProfileForm
        userId={user.id}
        email={user.email ?? "Logged in"}
        initial={profile}
      />
    </div>
  );
}

import { useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/AuthContext";
import ProfileForm from "@/components/custom/ProfileForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return null;

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-10">
      <div className="mb-6">
        <Badge>Account</Badge>
        <h1 className="mt-2 text-2xl font-bold">Profile</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Left: who you are */}
        <aside className="flex flex-col items-center rounded-3xl border border-sky-500/20 bg-background bg-[radial-gradient(circle_at_0%_0%,rgba(56,189,248,0.18),transparent_60%)] p-6 text-center shadow-xl shadow-blue-900/10">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary text-4xl font-semibold uppercase text-primary-foreground shadow-lg">
            {user.username.charAt(0)}
          </div>
          <h2 className="mt-4 w-full truncate text-xl font-semibold">
            {user.username}
          </h2>
          <p className="w-full truncate text-sm text-muted-foreground">
            {user.email}
          </p>
        </aside>

        {/* Right: view mode or edit mode */}
        <div className="rounded-3xl border bg-background p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {isEditing ? "Edit profile" : "Profile details"}
            </h2>
            {!isEditing && (
              <Button variant="default" onClick={() => setIsEditing(true)}>
                <Pencil /> Edit profile
              </Button>
            )}
          </div>

          {isEditing ? (
            <ProfileForm
              user={user}
              onCancel={() => setIsEditing(false)}
              onUpdated={(updated) => {
                updateUser(updated);
                setIsEditing(false);
                toast.add({
                  type: "success",
                  title: "Profile updated successfully",
                });
              }}
            />
          ) : (
            <dl className="space-y-5">
              <div>
                <dt className="text-sm text-muted-foreground">Username</dt>
                <dd className="mt-1 break-all font-medium">{user.username}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Email</dt>
                <dd className="mt-1 break-all font-medium">{user.email}</dd>
              </div>
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

import { useState, type FormEvent } from "react";
import { userService } from "@/services/userService";
import type { UserProfile } from "@/types/user/user.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { getErrorMessage } from "@/lib/notify";

type Props = {
  user: UserProfile;
  onUpdated: (user: UserProfile) => void;
  onCancel: () => void;
};

export default function ProfileForm({ user, onUpdated, onCancel }: Props) {
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const trimmedUsername = username.trim();
  const trimmedEmail = email.trim();
  const hasChanges =
    trimmedUsername !== user.username || trimmedEmail !== user.email;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (trimmedUsername.length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }

    // Send only what changed
    const changes: { username?: string; email?: string } = {};
    if (trimmedUsername !== user.username) changes.username = trimmedUsername;
    if (trimmedEmail !== user.email) changes.email = trimmedEmail;

    try {
      setSaving(true);
      const response = await userService.updateProfile(changes);
      onUpdated(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={saving || !hasChanges}
          className="w-auto"
        >
          {saving && <Loader2 className="animate-spin" />}
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

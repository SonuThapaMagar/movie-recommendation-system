import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { notify } from "@/lib/notify";

export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
    notify.info("You've been logged out successfully");
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Account menu"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-base font-semibold uppercase text-primary outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white/70"
        >
          {user.username.charAt(0)}
        </DropdownMenuTrigger>
        <div className="py-1.5">
          <p className="truncate text-sm font-semibold">{user.username}</p>
          <p className="truncate text-xs">{user.email}</p>
        </div>

        <DropdownMenuContent align="end" className="w-56 text-center">
          <DropdownMenuItem onClick={() => navigate("/profile")}>
            <UserIcon /> Profile
          </DropdownMenuItem>
          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setConfirmOpen(true)}
            className="text-destructive"
          >
            <LogOut /> Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Outside the dropdown, so it stays mounted when the menu closes */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Log out of WatchNext?</AlertDialogTitle>
            <AlertDialogDescription>
              You'll need to sign in again to see your favorites, watchlist and
              recommendations.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout}>Logout</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

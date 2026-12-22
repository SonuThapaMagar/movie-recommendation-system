import HeaderLayout from "./HeaderLayout";
import FooterLayout from "./FooterLayout";
import { Outlet } from "react-router-dom";
import BackToTopButton from "@/components/common/BackToTopButton";
import VoiceAssistant from "@/components/custom/VoiceAssistant";
import { Toaster } from "@/components/ui/toast";

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Website header */}
      <HeaderLayout />

      {/* Page content */}
      <main className="w-full flex-1">
        <Outlet />
      </main>

      {/* Website footer */}
      <FooterLayout />
      <VoiceAssistant />
      <BackToTopButton />
      <Toaster />
    </div>
  );
}

export default MainLayout;

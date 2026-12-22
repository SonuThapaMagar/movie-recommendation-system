import HeaderLayout from "./HeaderLayout";
import FooterLayout from "./FooterLayout";
import { Outlet } from "react-router-dom";
import BackToTopButton from "@/components/common/BackToTopButton";
import Assistant from "@/components/custom/Assistant";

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
      <Assistant />
      <BackToTopButton />
    </div>
  );
}

export default MainLayout;

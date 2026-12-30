import { Header } from "@/components/sidebar/header";
import { NavUser } from "@/components/sidebar/nav-user";
import { TagAccordion } from "@/components/sidebar/tag-accordion";
import { MainViews } from "@/components/sidebar/views";

export function SidebarContent() {
  return (
    <>
      <MainViews />
      <TagAccordion />
      <NavUser />
    </>
  );
}

export function Sidebar() {
  return (
    <aside className="flex flex-col bg-background-tertiary max-w-64 w-full shrink-0 h-screen border-r p-4 max-md:hidden">
      <Header />
      <SidebarContent />
    </aside>
  );
}

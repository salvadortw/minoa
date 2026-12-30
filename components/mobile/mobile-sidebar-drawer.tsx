"use client";

import { SidebarContent } from "@/components/sidebar/sidebar";
import { useNoteStore } from "@/store/note";
import { Drawer } from "@heroui/react";

export function MobileSidebarDrawer() {
  const open = useNoteStore((s) => s.mobileDrawerOpen);
  const setMobileDrawerOpen = useNoteStore((s) => s.setMobileDrawerOpen);

  return (
    <Drawer isOpen={open} onOpenChange={setMobileDrawerOpen}>
      <Drawer.Backdrop>
        <Drawer.Content placement="left">
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading className="text-xl">
                <span className="text-accent">m</span>inoa
              </Drawer.Heading>
            </Drawer.Header>
            <Drawer.Body className="flex flex-col min-h-full overflow-y-auto p-4">
              <SidebarContent />
            </Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}

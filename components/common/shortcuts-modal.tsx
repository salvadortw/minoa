"use client";

import { SHORTCUTS_LIST } from "@/keyboard/shortcuts";
import { Kbd, Modal } from "@heroui/react";

interface ShortcutsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShortcutsModal({ open, onOpenChange }: ShortcutsModalProps) {
  if (!open) return null;
  return (
    <Modal>
      <Modal.Backdrop isOpen={open} onOpenChange={onOpenChange}>
        <Modal.Container size="sm">
          <Modal.Dialog>
            <Modal.CloseTrigger onPress={() => onOpenChange(false)} />
            <Modal.Header>
              <Modal.Heading className="text-xl">Atajos</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <section>
                <ul className="flex flex-col gap-2 text-foreground">
                  {SHORTCUTS_LIST.map((shortcut) => {
                    return (
                      <div
                        key={shortcut.id}
                        className="flex gap-1 items-center"
                      >
                        <span>{shortcut.description}: </span>
                        <Kbd>
                          {shortcut.meta && <Kbd.Abbr keyValue="command" />}
                          {shortcut.shift && <Kbd.Abbr keyValue="shift" />}
                          {shortcut.ctrl && <Kbd.Abbr keyValue="ctrl" />}
                          {shortcut.alt && <Kbd.Abbr keyValue="alt" />}
                          <Kbd.Content>
                            {shortcut.key.toLocaleUpperCase()}
                          </Kbd.Content>
                        </Kbd>
                      </div>
                    );
                  })}
                </ul>
              </section>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

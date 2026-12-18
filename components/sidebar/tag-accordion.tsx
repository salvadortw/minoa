"use client";

import { CreateTagModal } from "@/components/sidebar/create-tag-modal";
import { TagList } from "@/components/sidebar/tag-list";
import { useShortcut } from "@/keyboard/use-shortcut";
import { useNoteStore } from "@/store/note";
import { Accordion, Button } from "@heroui/react";
import { ChevronDown, Plus, Tag as TagIcon } from "lucide-react";
import { useEffect, useState } from "react";

export function TagAccordion() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const loadTags = useNoteStore((s) => s.loadTags);
  const isTagMutationPending = useNoteStore(
    (s) =>
      s.actionStatus.createTag.pending ||
      s.actionStatus.updateTag.pending ||
      s.actionStatus.deleteTag.pending,
  );

  useShortcut("create-tag-modal.open", () => {
    setIsModalOpen(true);
  });

  useEffect(() => {
    void loadTags();
  }, [loadTags]);

  return (
    <div className="flex justify-between items-stretch">
      <Accordion>
        <Accordion.Item>
          <Accordion.Heading>
            <Accordion.Trigger>
              <div className="flex gap-2 items-center">
                <TagIcon size={14} />
                <span className="text-sm">Etiquetas</span>
              </div>
              <Accordion.Indicator>
                <ChevronDown size={16} />
              </Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body className="max-h-52 overflow-y-auto">
              <TagList />
            </Accordion.Body>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>

      <Button
        isIconOnly
        size="sm"
        aria-label="Agregar etiqueta"
        variant="ghost"
        className="my-2.5"
        isDisabled={isTagMutationPending}
        onClick={() => {
          if (isTagMutationPending) return;
          setIsModalOpen(true);
        }}
      >
        <Plus />
      </Button>

      <CreateTagModal
        open={isModalOpen}
        onOpenChange={() => {
          if (isModalOpen) {
            setIsModalOpen(false);
          }
        }}
        mode="create"
      />
    </div>
  );
}

"use client";

import { ShortcutsModal } from "@/components/common/shortcuts-modal";
import { ThemeSwitcher } from "@/components/common/theme-switcher";
import { useShortcut } from "@/keyboard/use-shortcut";
import { useNoteStore } from "@/store/note";
import {
  Avatar,
  Button,
  Dropdown,
  Input,
  Label,
  Modal,
  TextField,
} from "@heroui/react";
import {
  ChevronsUpDown,
  CircleQuestionMark,
  LogIn,
  LogOut,
  UserPen,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function NavUser() {
  const router = useRouter();
  const profile = useNoteStore((s) => s.profile);
  const loadProfile = useNoteStore((s) => s.loadProfile);
  const updateProfile = useNoteStore((s) => s.updateProfile);
  const logout = useNoteStore((s) => s.logout);
  const isUpdating = useNoteStore((s) => s.actionStatus.updateProfile.pending);
  const isLoggingOut = useNoteStore((s) => s.actionStatus.logout.pending);
  const actionError = useNoteStore((s) => s.actionStatus.updateProfile.error);

  const [open, setOpen] = useState(false);
  const [shortcutsModalOpen, setShorcutsModalOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = profile !== null;
  const displayName = profile?.username ?? "Invitado";

  useShortcut("shortcut-modal.open", () => {
    setShorcutsModalOpen(true);
  });

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isUpdating || !isAuthenticated) return;

    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError("El nombre de usuario es obligatorio");
      return;
    }

    setError(null);
    const saved = await updateProfile({ username: trimmedUsername });
    if (saved) setOpen(false);
  };

  return (
    <section className="flex justify-between items-center mt-auto">
      <div className="flex gap-2 items-center">
        <Avatar size="sm">
          <Avatar.Fallback>
            {displayName.slice(0, 2).toUpperCase()}
          </Avatar.Fallback>
        </Avatar>

        <span className="max-md:max-w-36 max-md:truncate">{displayName}</span>
      </div>

      <Dropdown>
        <Button
          aria-label="Menu"
          variant="ghost"
          isIconOnly
          size="sm"
          isDisabled={isLoggingOut}
        >
          <ChevronsUpDown size={16} />
        </Button>
        <Dropdown.Popover>
          <Dropdown.Menu>
            {isAuthenticated ? (
              <Dropdown.Item
                textValue="Editar perfil"
                isDisabled={isLoggingOut}
                onPress={() => {
                  if (isLoggingOut) return;
                  setUsername(profile?.username ?? "");
                  setError(null);
                  setOpen(true);
                }}
              >
                <UserPen className="size-4 shrink-0 text-muted" />
                <Label>Editar perfil</Label>
              </Dropdown.Item>
            ) : (
              <Dropdown.Item
                textValue="Iniciar sesión"
                onPress={() => {
                  router.push("/signin");
                }}
              >
                <LogIn className="size-4 shrink-0 text-muted" />
                <Label>Iniciar sesión</Label>
              </Dropdown.Item>
            )}

            <Dropdown.Item
              textValue="Abrir atajos"
              onPress={() => setShorcutsModalOpen(true)}
            >
              <CircleQuestionMark className="size-4 shrink-0 text-muted" />
              <Label>Atajos</Label>
            </Dropdown.Item>

            <ThemeSwitcher />

            {isAuthenticated && (
              <Dropdown.Item
                textValue="Cerrar sesión"
                variant="danger"
                isDisabled={isLoggingOut}
                onPress={async () => {
                  if (isLoggingOut) return;
                  const ok = await logout();
                  if (ok) router.push("/signin");
                }}
              >
                <LogOut className="size-4 shrink-0 text-danger" />
                <Label>{isLoggingOut ? "Cerrando..." : "Cerrar sesión"}</Label>
              </Dropdown.Item>
            )}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>

      <Modal>
        <Modal.Backdrop
          isOpen={open}
          onOpenChange={(nextOpen) => {
            if (!isUpdating) setOpen(nextOpen);
          }}
        >
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-md max-md:w-[calc(100vw-2rem)]">
              <Modal.CloseTrigger isDisabled={isUpdating} />
              <Modal.Header>
                <Modal.Heading>Editar perfil</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <form
                  id="profile-form"
                  className="flex flex-col gap-4"
                  onSubmit={(event) => void handleSubmit(event)}
                >
                  <TextField
                    className="w-full"
                    name="username"
                    value={username}
                    onChange={(value) => {
                      setUsername(value);
                      setError(null);
                    }}
                    type="text"
                    variant="secondary"
                  >
                    <Label>Nombre de usuario</Label>
                    <Input placeholder="J Dilla" />
                  </TextField>

                  {(error || actionError) && (
                    <p role="alert" className="text-sm text-danger">
                      {error ?? actionError}
                    </p>
                  )}
                </form>
              </Modal.Body>
              <Modal.Footer>
                <Button
                  slot="close"
                  type="button"
                  variant="secondary"
                  isDisabled={isUpdating}
                >
                  Cancelar
                </Button>
                <Button
                  form="profile-form"
                  isPending={isUpdating}
                  type="submit"
                  variant="primary"
                >
                  Guardar cambios
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>

      <ShortcutsModal
        open={shortcutsModalOpen}
        onOpenChange={setShorcutsModalOpen}
      />
    </section>
  );
}

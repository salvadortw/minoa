"use client";

import { Dropdown, Label } from "@heroui/react";
import { Check, Laptop, Moon, Palette, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(true);
  const { resolvedTheme, setTheme, theme } = useTheme();

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const activeTheme = theme === "system" ? resolvedTheme : theme;

  if (!mounted) return null;
  return (
    <Dropdown.SubmenuTrigger>
      <Dropdown.Item id="share" textValue="Share">
        <Palette className="size-4 shrink-0 text-muted" />
        <Label>Tema</Label>
        <Dropdown.SubmenuIndicator />
      </Dropdown.Item>
      <Dropdown.Popover>
        <Dropdown.Menu>
          <Dropdown.Item
            id="light"
            textValue="Claro"
            onPress={() => setTheme("light")}
          >
            <Sun className="size-4 shrink-0 text-muted" />
            <Label>Claro</Label>

            {activeTheme === "light" && theme === "light" && (
              <Check className="size-4 shrink-0 text-muted ml-auto" />
            )}
          </Dropdown.Item>
          <Dropdown.Item
            id="dark"
            textValue="Oscuro"
            onPress={() => setTheme("dark")}
          >
            <Moon className="size-4 shrink-0 text-muted" />
            <Label>Oscuro</Label>

            {activeTheme === "dark" && theme === "dark" && (
              <Check className="size-4 shrink-0 text-muted ml-auto" />
            )}
          </Dropdown.Item>
          <Dropdown.Item
            id="system"
            textValue="Sistema"
            onPress={() => setTheme("system")}
          >
            <Laptop className="size-4 shrink-0 text-muted" />
            <Label>Sistema</Label>

            {theme === "system" && (
              <Check className="size-4 shrink-0 text-muted ml-auto" />
            )}
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown.SubmenuTrigger>
  );
}

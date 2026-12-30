"use client";

import { Toast } from "@heroui/react";
import { useIsMobile } from "./use-is-mobile";

export function ResponsiveToastProvider() {
  const isMobile = useIsMobile();

  return (
    <Toast.Provider
      width={isMobile ? "calc(100vw - 2rem)" : 350}
      placement="bottom end"
    />
  );
}

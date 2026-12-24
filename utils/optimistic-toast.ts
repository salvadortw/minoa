import { toast, type ButtonProps } from "@heroui/react";

export type OptimisticToastSuccess =
  | string
  | {
      message: string;
      timeout?: number;
      actionProps?: ButtonProps;
    }
  | ((
      toastKey: string,
    ) => string | { message: string; timeout?: number; actionProps?: ButtonProps });

export function startOptimisticToast(message: string): string {
  return toast(message, { isLoading: true, timeout: 0 });
}

export function finishOptimisticToast(
  key: string,
  success: OptimisticToastSuccess,
): void {
  const content = typeof success === "function" ? success(key) : success;
  const message = typeof content === "string" ? content : content.message;
  const timeout = typeof content === "string" ? 4000 : (content.timeout ?? 4000);
  const actionProps = typeof content === "string" ? undefined : content.actionProps;

  toast.update(key, message, {
    variant: "success",
    isLoading: false,
    timeout,
    ...(actionProps ? { actionProps } : {}),
  });
}

export function failOptimisticToast(key: string, message: string): void {
  toast.update(key, message, {
    variant: "danger",
    isLoading: false,
    timeout: 6000,
  });
}

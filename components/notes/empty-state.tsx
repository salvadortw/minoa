import { Button } from "@heroui/react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateAction {
  label: string;
  onPress: () => void;
  isDisabled?: boolean;
}

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: EmptyStateAction;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <section className="flex flex-col gap-2 justify-center text-center items-center py-12 h-[60vh] max-md:h-auto max-md:min-h-[45vh]">
      <div className="bg-background-tertiary p-2 rounded-full">
        {Icon && <Icon size={20} />}
      </div>

      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted">{description}</p>
      </div>

      {action && (
        <Button
          size="sm"
          variant="secondary"
          isDisabled={action.isDisabled}
          onPress={action.onPress}
        >
          {action.label}
        </Button>
      )}
    </section>
  );
}

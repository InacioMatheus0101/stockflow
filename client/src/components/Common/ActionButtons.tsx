import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Eye, Edit, Trash2, MoreHorizontal } from "lucide-react";

export interface ActionConfig {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "destructive";
  show?: boolean;
}

interface ActionButtonsProps {
  actions: ActionConfig[];
  compact?: boolean;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  actions,
  compact = true,
}) => {
  const visibleActions = actions.filter((a) => a.show !== false);

  if (!compact && visibleActions.length <= 3) {
    return (
      <div className="flex items-center gap-2">
        {visibleActions.map((action, idx) => (
          <Button
            key={idx}
            variant={action.variant === "destructive" ? "destructive" : "outline"}
            size="sm"
            onClick={action.onClick}
            className="gap-1"
          >
            {action.icon}
            {action.label}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {visibleActions.map((action, idx) => (
          <DropdownMenuItem
            key={idx}
            onClick={action.onClick}
            className={action.variant === "destructive" ? "text-red-600" : ""}
          >
            {action.icon}
            <span className="ml-2">{action.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Preset action builders
export const createViewAction = (onClick: () => void): ActionConfig => ({
  label: "Ver",
  icon: <Eye className="w-4 h-4" />,
  onClick,
});

export const createEditAction = (onClick: () => void): ActionConfig => ({
  label: "Editar",
  icon: <Edit className="w-4 h-4" />,
  onClick,
});

export const createDeleteAction = (onClick: () => void): ActionConfig => ({
  label: "Deletar",
  icon: <Trash2 className="w-4 h-4" />,
  onClick,
  variant: "destructive",
});

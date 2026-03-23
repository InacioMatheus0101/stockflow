import { AssetStatus, EquipmentState } from "@/types";
import { ASSET_STATUS_COLORS, ASSET_STATUS_LABELS, EQUIPMENT_STATE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: AssetStatus | EquipmentState;
  type?: "asset" | "equipment";
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = "asset",
  className,
}) => {
  let label = "";
  let colorClass = "";

  if (type === "asset" && status in AssetStatus) {
    label = ASSET_STATUS_LABELS[status as AssetStatus];
    colorClass = ASSET_STATUS_COLORS[status as AssetStatus];
  } else if (type === "equipment" && status in EquipmentState) {
    label = EQUIPMENT_STATE_LABELS[status as EquipmentState];
    colorClass = "bg-blue-100 text-blue-800";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium",
        colorClass,
        className
      )}
    >
      {label}
    </span>
  );
};

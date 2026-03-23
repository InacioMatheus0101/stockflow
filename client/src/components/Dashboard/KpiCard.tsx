import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: number | string;
  description?: string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    direction: "up" | "down";
  };
  color?: "blue" | "green" | "yellow" | "red" | "purple";
}

const colorClasses = {
  blue: "border-l-blue-600 bg-gradient-to-br from-blue-50 to-blue-100/30",
  green: "border-l-green-600 bg-gradient-to-br from-green-50 to-green-100/30",
  yellow: "border-l-yellow-600 bg-gradient-to-br from-yellow-50 to-yellow-100/30",
  red: "border-l-red-600 bg-gradient-to-br from-red-50 to-red-100/30",
  purple: "border-l-purple-600 bg-gradient-to-br from-purple-50 to-purple-100/30",
};

const iconColorClasses = {
  blue: "text-blue-600 bg-blue-100",
  green: "text-green-600 bg-green-100",
  yellow: "text-yellow-600 bg-yellow-100",
  red: "text-red-600 bg-red-100",
  purple: "text-purple-600 bg-purple-100",
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  description,
  icon,
  trend,
  color = "blue",
}) => {
  return (
    <div
      className={cn(
        "bg-white rounded-lg shadow-md border-l-4 hover:shadow-lg transition-all duration-200 flex flex-col h-full",
        colorClasses[color]
      )}
    >
      <div className="p-6 flex flex-col h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">{title}</p>
          </div>
          <div className={cn("p-3 rounded-lg flex-shrink-0", iconColorClasses[color])}>
            {icon}
          </div>
        </div>

        <div className="mb-auto">
          <p className="text-4xl font-bold text-gray-900">{value}</p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
          {description && <p className="text-xs text-gray-500 font-medium">{description}</p>}
          {trend && (
            <div
              className={cn(
                "text-xs font-bold ml-2",
                trend.direction === "up" ? "text-green-600" : "text-red-600"
              )}
            >
              {trend.direction === "up" ? "↑" : "↓"} {trend.value}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

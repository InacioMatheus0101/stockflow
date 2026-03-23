import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { AssetStatus, AssetsByStatusResponse } from "@/types";
import { ASSET_STATUS_LABELS } from "@/lib/constants";

interface AssetStatusChartProps {
  data: AssetsByStatusResponse | null;
  loading?: boolean;
}

interface ChartData {
  name: string;
  value: number;
}

export const AssetStatusChart: React.FC<AssetStatusChartProps> = ({
  data,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="animate-spin">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-80 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Sem dados disponíveis</p>
      </div>
    );
  }

  const chartData = Object.entries(data).map(([status, count]) => ({
    name: ASSET_STATUS_LABELS[status as AssetStatus],
    value: count,
  }));

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Ativos por Status</h3>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}`}
            outerRadius={120}
            fill="#8884d8"
            dataKey="value"
          >
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value} itens`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

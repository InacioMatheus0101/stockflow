import { useAuth } from "@/hooks/useAuth";
import { useAsync } from "@/hooks/useAsync";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { KpiCard } from "@/components/Dashboard/KpiCard";
import { AssetStatusChart } from "@/components/Dashboard/AssetStatusChart";
import { dashboardService } from "@/api/services/dashboard.service";
import { useLocation } from "wouter";
import {
  BarChart3,
  Package,
  AlertCircle,
  Wrench,
  Trash2,
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: kpis, loading: kpisLoading } = useAsync(
    () => dashboardService.getKpis().then((res) => res.data),
    true
  );

  const { data: assetsByStatus, loading: chartLoading } = useAsync(
    () => dashboardService.getAssetsByStatus().then((res) => res.data),
    true
  );

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Dashboard de Estoque
            </h1>
            <p className="text-gray-600">
              Bem-vindo, {user?.username}! Controle total do inventário da sua empresa de T.I.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <KpiCard
              title="Total de Itens"
              value={kpis?.totalAssets || 0}
              description="Todos os ativos"
              icon={<Package className="w-6 h-6" />}
              color="blue"
            />
            <KpiCard
              title="Em Uso"
              value={kpis?.assignedAssets || 0}
              description="Alocados"
              icon={<BarChart3 className="w-6 h-6" />}
              color="green"
            />
            <KpiCard
              title="Em Estoque"
              value={kpis?.availableAssets || 0}
              description="Disponíveis"
              icon={<Package className="w-6 h-6" />}
              color="blue"
            />
            <KpiCard
              title="Em Manutenção"
              value={kpis?.inMaintenanceAssets || 0}
              description="Sendo reparados"
              icon={<Wrench className="w-6 h-6" />}
              color="yellow"
            />
            <KpiCard
              title="Descartados"
              value={kpis?.discardedAssets || 0}
              description="Fora de uso"
              icon={<Trash2 className="w-6 h-6" />}
              color="red"
            />
          </div>

          <div className="mb-8">
            <AssetStatusChart data={assetsByStatus || null} loading={chartLoading} />
          </div>

          <div className="bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Acesso Rápido</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Computadores", path: "/computers", icon: "💻" },
                { label: "Componentes", path: "/components", icon: "⚙️" },
                { label: "Periféricos", path: "/peripherals", icon: "🖱️" },
                { label: "Colaboradores", path: "/collaborators", icon: "👥" },
              ].map((link, idx) => (
                <Button
                  key={idx}
                  onClick={() => setLocation(link.path)}
                  variant="outline"
                  className="h-auto py-4 flex flex-col items-center justify-center gap-2 hover:bg-blue-50 hover:border-blue-300"
                >
                  <span className="text-2xl">{link.icon}</span>
                  <span className="text-lg font-medium">{link.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

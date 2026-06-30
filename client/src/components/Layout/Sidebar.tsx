import { useAuth } from "@/hooks/useAuth";
import { UserRole } from "@/types";
import { useLocation } from "wouter";
import {
  LayoutDashboard,
  Cpu,
  Zap,
  Keyboard,
  Users,
  Tag,
  MapPin,
  UserCog,
  ChevronRight,
  PackagePlus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  requiredRole?: UserRole;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    label: "Computadores",
    path: "/computers",
    icon: <Cpu className="w-5 h-5" />,
  },
  {
    label: "Componentes",
    path: "/components",
    icon: <Zap className="w-5 h-5" />,
  },
  {
    label: "Periféricos",
    path: "/peripherals",
    icon: <Keyboard className="w-5 h-5" />,
  },
  {
    label: "Cadastro em Lote",
    path: "/assets/bulk-create",
    icon: <PackagePlus className="w-5 h-5" />,
  },
  {
    label: "Colaboradores",
    path: "/collaborators",
    icon: <Users className="w-5 h-5" />,
  },
  {
    label: "Categorias",
    path: "/categories",
    icon: <Tag className="w-5 h-5" />,
  },
  {
    label: "Localizações",
    path: "/locations",
    icon: <MapPin className="w-5 h-5" />,
  },
  {
    label: "Utilizadores",
    path: "/users",
    icon: <UserCog className="w-5 h-5" />,
    requiredRole: UserRole.ADMIN,
  },
];

export const Sidebar: React.FC = () => {
  const [location] = useLocation();
  const { user } = useAuth();

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!item.requiredRole) return true;
    return user?.roles.includes(item.requiredRole);
  });

  return (
    <aside className="w-64 bg-white border-r border-gray-200 shadow-sm h-screen flex flex-col">
      {/* Navigation Items */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {visibleItems.map((item) => (
          <a
            key={item.path}
            href={item.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
              location === item.path
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-gray-700 hover:bg-gray-50"
            )}
          >
            <span
              className={cn(
                "transition-colors",
                location === item.path ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600"
              )}
            >
              {item.icon}
            </span>
            <span className="flex-1">{item.label}</span>
            {location === item.path && (
              <ChevronRight className="w-4 h-4 text-blue-600" />
            )}
          </a>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          StockFlow v1.0
        </p>
      </div>
    </aside>
  );
};

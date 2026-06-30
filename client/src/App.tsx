import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";
import ComputerList from "@/pages/Computers/ComputerList";
import ComputerForm from "@/pages/Computers/ComputerForm";
import ComputerDetail from "@/pages/Computers/ComputerDetail";
import ComponentList from "@/pages/Components/ComponentList";
import ComponentForm from "@/pages/Components/ComponentForm";
import ComponentDetail from "@/pages/Components/ComponentDetail";
import PeripheralList from "@/pages/Peripherals/PeripheralList";
import PeripheralForm from "@/pages/Peripherals/PeripheralForm";
import PeripheralDetail from "@/pages/Peripherals/PeripheralDetail";
import CollaboratorList from "@/pages/Collaborators/CollaboratorList";
import CollaboratorForm from "@/pages/Collaborators/CollaboratorForm";
import CollaboratorDetail from "@/pages/Collaborators/CollaboratorDetail";
import CategoryList from "@/pages/Categories/CategoryList";
import CategoryForm from "@/pages/Categories/CategoryForm";
import LocationList from "@/pages/Locations/LocationList";
import LocationForm from "@/pages/Locations/LocationForm";
import UserList from "@/pages/Users/UserList";
import UserForm from "@/pages/Users/UserForm";
import BulkCreate from "@/pages/Assets/BulkCreate";
import { UserRole } from "@/types";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path={"/login"} component={Login} />
      <Route
        path={"/dashboard"}
        component={() => <ProtectedRoute component={Dashboard} />}
      />

      {/* Computadores */}
      <Route
        path={"/computers/new"}
        component={() => <ProtectedRoute component={ComputerForm} />}
      />
      <Route
        path={"/computers/:id/edit"}
        component={({ params }) => (
          <ProtectedRoute component={() => <ComputerForm computerId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/computers/:id"}
        component={() => <ProtectedRoute component={ComputerDetail} />}
      />
      <Route
        path={"/computers"}
        component={() => <ProtectedRoute component={ComputerList} />}
      />

      {/* Componentes */}
      <Route
        path={"/components/new"}
        component={() => <ProtectedRoute component={ComponentForm} />}
      />
      <Route
        path={"/components/:id/edit"}
        component={({ params }) => (
          <ProtectedRoute component={() => <ComponentForm componentId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/components/:id"}
        component={() => <ProtectedRoute component={ComponentDetail} />}
      />
      <Route
        path={"/components"}
        component={() => <ProtectedRoute component={ComponentList} />}
      />

      {/* Periféricos */}
      <Route
        path={"/peripherals/new"}
        component={() => <ProtectedRoute component={PeripheralForm} />}
      />
      <Route
        path={"/peripherals/:id/edit"}
        component={({ params }) => (
          <ProtectedRoute component={() => <PeripheralForm peripheralId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/peripherals/:id"}
        component={() => <ProtectedRoute component={PeripheralDetail} />}
      />
      <Route
        path={"/peripherals"}
        component={() => <ProtectedRoute component={PeripheralList} />}
      />

      {/* Colaboradores */}
      <Route
        path={"/collaborators/new"}
        component={() => <ProtectedRoute component={CollaboratorForm} />}
      />
      <Route
        path={"/collaborators/:id/edit"}
        component={({ params }) => (
          <ProtectedRoute component={() => <CollaboratorForm collaboratorId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/collaborators/:id"}
        component={() => <ProtectedRoute component={CollaboratorDetail} />}
      />
      <Route
        path={"/collaborators"}
        component={() => <ProtectedRoute component={CollaboratorList} />}
      />

      {/* Categorias */}
      <Route
        path={"/categories/new"}
        component={() => <ProtectedRoute component={CategoryForm} />}
      />
      <Route
        path={"/categories/:id/edit"}
        component={({ params }) => (
          <ProtectedRoute component={() => <CategoryForm categoryId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/categories/:id"}
        component={({ params }) => (
          <ProtectedRoute component={() => <CategoryForm categoryId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/categories"}
        component={() => <ProtectedRoute component={CategoryList} />}
      />

      {/* Localizações */}
      <Route
        path={"/locations/new"}
        component={() => <ProtectedRoute component={LocationForm} />}
      />
      <Route
        path={"/locations/:id/edit"}
        component={({ params }) => (
          <ProtectedRoute component={() => <LocationForm locationId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/locations/:id"}
        component={({ params }) => (
          <ProtectedRoute component={() => <LocationForm locationId={parseInt(params.id)} />} />
        )}
      />
      <Route
        path={"/locations"}
        component={() => <ProtectedRoute component={LocationList} />}
      />

      {/* Usuários (apenas ADMIN) */}
      <Route
        path={"/users/new"}
        component={() => (
          <ProtectedRoute component={UserForm} requiredRole={UserRole.ADMIN} />
        )}
      />
      <Route
        path={"/users/:id/edit"}
        component={({ params }) => (
          <ProtectedRoute
            component={() => <UserForm userId={parseInt(params.id)} />}
            requiredRole={UserRole.ADMIN}
          />
        )}
      />
      <Route
        path={"/users/:id"}
        component={({ params }) => (
          <ProtectedRoute
            component={() => <UserForm userId={parseInt(params.id)} />}
            requiredRole={UserRole.ADMIN}
          />
        )}
      />
      <Route
        path={"/users"}
        component={() => (
          <ProtectedRoute component={UserList} requiredRole={UserRole.ADMIN} />
        )}
      />

      {/* Cadastro em Lote */}
      <Route
        path={"/assets/bulk-create"}
        component={() => <ProtectedRoute component={BulkCreate} />}
      />

      <Route path={"/404"} component={NotFound} />
      {/* Redirect root to dashboard */}
      <Route path={"/"} component={() => <ProtectedRoute component={Dashboard} />} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

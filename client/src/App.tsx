import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";
import ComputerList from "@/pages/Computers/ComputerList";
import ComponentList from "@/pages/Components/ComponentList";
import PeripheralList from "@/pages/Peripherals/PeripheralList";
import CollaboratorList from "@/pages/Collaborators/CollaboratorList";
import CategoryList from "@/pages/Categories/CategoryList";
import LocationList from "@/pages/Locations/LocationList";
import UserList from "@/pages/Users/UserList";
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
      <Route
        path={"/computers"}
        component={() => <ProtectedRoute component={ComputerList} />}
      />
      <Route
        path={"/components"}
        component={() => <ProtectedRoute component={ComponentList} />}
      />
      <Route
        path={"/peripherals"}
        component={() => <ProtectedRoute component={PeripheralList} />}
      />
      <Route
        path={"/collaborators"}
        component={() => <ProtectedRoute component={CollaboratorList} />}
      />
      <Route
        path={"/categories"}
        component={() => <ProtectedRoute component={CategoryList} />}
      />
      <Route
        path={"/locations"}
        component={() => <ProtectedRoute component={LocationList} />}
      />
      <Route
        path={"/users"}
        component={() => (
          <ProtectedRoute
            component={UserList}
            requiredRole={UserRole.ADMIN}
          />
        )}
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

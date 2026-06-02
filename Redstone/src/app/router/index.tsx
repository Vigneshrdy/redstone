import { ComponentType } from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import FinancialInput from "@/pages/FinancialInput";
import Simulation from "@/pages/Simulation";
import Recommendations from "@/pages/Recommendations";
import HealthCenter from "@/pages/HealthCenter";
import Pricing from "@/pages/Pricing";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import { useAuth } from "@/hooks/useAuth";

function ProtectedRoute({ component: Component }: { component: ComponentType }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Redirect to="/login" />;
  return <Component />;
}

export default function AppRouter() {
  return (
    <WouterRouter base={((import.meta as any).env?.BASE_URL || "").replace(/\/$/, "")}>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        <Route path="/dashboard">{() => <ProtectedRoute component={Dashboard} />}</Route>
        <Route path="/input">{() => <ProtectedRoute component={FinancialInput} />}</Route>
        <Route path="/simulation">{() => <ProtectedRoute component={Simulation} />}</Route>
        <Route path="/recommendations">{() => <ProtectedRoute component={Recommendations} />}</Route>
        <Route path="/health">{() => <ProtectedRoute component={HealthCenter} />}</Route>
        <Route path="/pricing">{() => <ProtectedRoute component={Pricing} />}</Route>
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}

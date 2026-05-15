import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import Browse from "@/pages/Browse";
import Business from "@/pages/Business";
import HowToUse from "@/pages/HowToUse";
import About from "@/pages/About";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import { getSession } from "@/api";

const queryClient = new QueryClient();

/** Wrap any route that requires login. If no session → go to /login */
function ProtectedRoute({
  component: Component,
}: {
  component: React.ComponentType;
}) {
  const user = getSession();

  if (!user) return <Redirect to="/login" />;

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public routes — accessible without login */}
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />

      {/* Protected routes — redirect to /login if not logged in */}
      <Route path="/">{() => <ProtectedRoute component={Home} />}</Route>
      <Route path="/browse">
        {() => <ProtectedRoute component={Browse} />}
      </Route>
      <Route path="/business">
        {() => <ProtectedRoute component={Business} />}
      </Route>
      <Route path="/how-to-use">
        {() => <ProtectedRoute component={HowToUse} />}
      </Route>
      <Route path="/about">{() => <ProtectedRoute component={About} />}</Route>
      <Route path="/profile">
        {() => <ProtectedRoute component={Profile} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

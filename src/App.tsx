import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import NotFound from "@/pages/not-found";
import { Shell } from "@/components/layout/Shell";

import CheckIn from "@/pages/check-in";
import Suspects from "@/pages/suspects";
import Dashboard from "@/pages/dashboard";
import ExportPage from "@/pages/export";

const queryClient = new QueryClient();

function Router() {
  return (
    <Shell>
      <Switch>
        <Route path="/" component={CheckIn} />
        <Route path="/suspects" component={Suspects} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/export" component={ExportPage} />
        <Route component={NotFound} />
      </Switch>
    </Shell>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="element-journal-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base="">
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;

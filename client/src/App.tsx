import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import ServicePage, { servicePages } from "@/pages/ServicePage";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import GrinderOperations from "./pages/GrinderOperations";
import GrinderResponse from "./pages/GrinderResponse";
import WorkerAccess from "./pages/WorkerAccess";
import WorkerPortal from "./pages/WorkerPortal";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      {servicePages.map((service) => <Route key={service.slug} path={`/${service.slug}`} component={() => <ServicePage service={service} />} />)}
      <Route path={"/worker-access"} component={WorkerAccess} />
      <Route path={"/team"} component={WorkerPortal} />
      <Route path={"/team/jobs"} component={WorkerPortal} />
      <Route path={"/team/grinder"} component={GrinderOperations} />
      <Route path={"/grinder/respond/:token"} component={GrinderResponse} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

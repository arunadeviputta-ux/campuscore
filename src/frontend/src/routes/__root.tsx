import { Toaster } from "@/components/ui/sonner";
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { ErrorBoundary } from "../components/ErrorBoundary";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      disableTransitionOnChange
    >
      <ErrorBoundary>
        <Outlet />
      </ErrorBoundary>
      <Toaster position="top-right" richColors />
    </ThemeProvider>
  );
}

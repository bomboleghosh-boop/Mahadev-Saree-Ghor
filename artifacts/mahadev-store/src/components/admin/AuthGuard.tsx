import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { ReactNode, useEffect } from "react";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/admin/login");
    }
  }, [isAuthenticated, setLocation]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-muted/30">
      <header className="sticky top-0 z-50 w-full border-b bg-background px-6 h-16 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 text-primary font-serif font-bold text-lg">
          <Store className="h-5 w-5" />
          Mahadev Admin
        </div>
        <Button variant="ghost" onClick={logout}>
          Logout
        </Button>
      </header>
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}

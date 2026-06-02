import { useAdminLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Store, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { STORE_INFO } from "@/lib/constants";

export default function Login() {
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const loginMutation = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        login(data.token);
        toast({ title: "Login successful" });
        setLocation("/admin");
      },
      onError: () => {
        toast({ 
          title: "Login failed", 
          description: "Invalid password", 
          variant: "destructive" 
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    loginMutation.mutate({ data: { password } });
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary rounded-full text-primary-foreground mb-4">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-foreground">{STORE_INFO.nameEn}</h1>
          <p className="text-muted-foreground font-serif">Admin Portal</p>
        </div>

        <Card className="border-border shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Secure Access</CardTitle>
            <CardDescription className="text-center">
              Enter the admin password to manage products
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    type="password" 
                    placeholder="Admin Password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 h-12 text-lg"
                    autoFocus
                  />
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-bold" 
                disabled={loginMutation.isPending || !password}
              >
                {loginMutation.isPending ? "Verifying..." : "Login to Dashboard"}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="mt-8 text-center">
          <a href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            &larr; Back to Store
          </a>
        </div>
      </div>
    </div>
  );
}

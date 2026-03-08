import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, Loader2, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } else {
      setSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-emerald">
            <TrendingUp className="h-5 w-5 text-accent-foreground" />
          </div>
          <span className="text-xl font-heading font-bold">FinTrack</span>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-heading font-bold">Check Your Email</h1>
            <p className="text-sm text-muted-foreground">We've sent a password reset link to <strong>{email}</strong>.</p>
            <Button variant="outline" asChild>
              <Link to="/login"><ArrowLeft className="h-4 w-4 mr-2" />Back to Sign In</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="text-center">
              <h1 className="text-2xl font-heading font-bold">Forgot Password</h1>
              <p className="mt-1 text-sm text-muted-foreground">Enter your email to receive a reset link</p>
            </div>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <Button className="w-full gradient-emerald border-0 text-accent-foreground hover:opacity-90" type="submit" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Send Reset Link
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground">
              <Link to="/login" className="text-accent hover:underline font-medium"><ArrowLeft className="h-3 w-3 inline mr-1" />Back to Sign In</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

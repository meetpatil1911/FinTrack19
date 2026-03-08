import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp, Loader2, ChevronRight, ChevronLeft, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "INR", "JPY", "BRL"];

const STEPS = [
  { title: "Welcome!", subtitle: "Let's set up your FinTrack experience." },
  { title: "Currency", subtitle: "Choose your preferred currency for tracking." },
  { title: "Monthly Budget", subtitle: "Set an initial monthly budget goal." },
  { title: "All Set!", subtitle: "You're ready to start tracking." },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [currency, setCurrency] = useState("USD");
  const [budget, setBudget] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase
      .from("profiles")
      .update({ currency, onboarding_completed: true, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    setLoading(false);
    if (error) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } else {
      await refreshProfile();
      navigate("/dashboard");
    }
  };

  const next = () => {
    if (step === STEPS.length - 1) {
      handleComplete();
    } else {
      setStep((s) => s + 1);
    }
  };

  const prev = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-accent/5 via-background to-primary/5">
      <div className="w-full max-w-md">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i <= step ? "bg-accent w-8" : "bg-muted w-4"
              }`}
            />
          ))}
        </div>

        <div className="glass-card rounded-2xl p-8">
          <div className="flex items-center gap-2 justify-center mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-emerald">
              <TrendingUp className="h-5 w-5 text-accent-foreground" />
            </div>
            <span className="text-xl font-heading font-bold">FinTrack</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="text-center">
                <h2 className="text-xl font-heading font-bold">{STEPS[step].title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{STEPS[step].subtitle}</p>
              </div>

              {step === 0 && (
                <div className="text-center space-y-3">
                  <p className="text-sm text-muted-foreground">
                    We'll help you set up your currency, budget goals, and expense categories in just a few steps.
                  </p>
                </div>
              )}

              {step === 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {currencies.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCurrency(c)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                        currency === c
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-border hover:border-accent/50 text-muted-foreground"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <Label htmlFor="budget">Monthly Budget ({currency})</Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="e.g. 5000"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    min={0}
                  />
                  <p className="text-xs text-muted-foreground">You can change this anytime in settings.</p>
                </div>
              )}

              {step === 3 && (
                <div className="text-center space-y-3">
                  <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-accent/10">
                    <Check className="h-8 w-8 text-accent" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your default expense categories have been created. You can customize them in settings.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between mt-8">
            <Button variant="ghost" onClick={prev} disabled={step === 0}>
              <ChevronLeft className="h-4 w-4 mr-1" />Back
            </Button>
            <Button
              className="gradient-emerald border-0 text-accent-foreground hover:opacity-90"
              onClick={next}
              disabled={loading}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {step === STEPS.length - 1 ? "Go to Dashboard" : "Next"}
              {step < STEPS.length - 1 && <ChevronRight className="h-4 w-4 ml-1" />}
            </Button>
          </div>

          {step < STEPS.length - 1 && (
            <button
              onClick={handleComplete}
              className="mt-4 w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip setup →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBudgets, useAddBudget, useDeleteBudget } from "@/hooks/useBudgets";
import { useExpenses } from "@/hooks/useExpenses";
import { useCategories } from "@/hooks/useCategories";
import { useAuth } from "@/contexts/AuthContext";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Plus, Trash2, Loader2, Target, AlertTriangle } from "lucide-react";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { EmptyState } from "@/components/ui/EmptyState";
import { motion } from "framer-motion";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: i * 0.08 },
});

export default function Budgets() {
  const { profile } = useAuth();
  const currency = profile?.currency || "USD";
  const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(v);

  const { data: budgets, isLoading } = useBudgets();
  const { data: categories } = useCategories();
  const { data: allExpenses } = useExpenses();
  const addBudget = useAddBudget();
  const deleteBudget = useDeleteBudget();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ category_id: "", amount: "", period: "monthly" });

  const now = new Date();
  const mStart = format(startOfMonth(now), "yyyy-MM-dd");
  const mEnd = format(endOfMonth(now), "yyyy-MM-dd");
  const monthlyExpenses = useMemo(
    () => allExpenses?.filter((e) => e.date >= mStart && e.date <= mEnd) || [],
    [allExpenses, mStart, mEnd]
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await addBudget.mutateAsync({
      category_id: form.category_id,
      amount: parseFloat(form.amount),
      period: form.period,
    });
    setForm({ category_id: "", amount: "", period: "monthly" });
    setDialogOpen(false);
  };

  const usedCatIds = new Set(budgets?.map((b) => b.category_id));

  if (isLoading) {
    return (
      <AppLayout showFooter={false}>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout showFooter={false}>
      <div className="container py-8 space-y-6">
        <motion.div {...fadeUp(0)} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">Budgets</h1>
            <p className="text-muted-foreground">Set and track your budget goals for {format(now, "MMMM yyyy")}.</p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gradient-emerald border-0 text-accent-foreground">
            <Plus className="h-4 w-4 mr-2" /> Create Budget
          </Button>
        </motion.div>

        {budgets && budgets.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {budgets.map((b, i) => {
              const spent = monthlyExpenses
                .filter((e) => e.category_id === b.category_id)
                .reduce((s, e) => s + Number(e.amount), 0);
              const pct = (spent / Number(b.amount)) * 100;
              const over = spent > Number(b.amount);

              return (
                <motion.div key={b.id} {...fadeUp(i + 1)} className={`glass-card-hover rounded-2xl p-6 space-y-4 ${over ? "pulse-glow-destructive" : ""}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-heading font-semibold">{b.categories?.name || "General"}</p>
                      <p className="text-xs text-muted-foreground capitalize">{b.period}</p>
                    </div>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteId(b.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-center">
                    <CircularProgress value={pct} size={110} strokeWidth={8} color={b.categories?.color}>
                      <div className="text-center">
                        <span className="text-lg font-heading font-bold">{Math.min(pct, 100).toFixed(0)}%</span>
                        {over && <AlertTriangle className="h-3 w-3 text-destructive mx-auto mt-0.5" />}
                      </div>
                    </CircularProgress>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="flex justify-center gap-1 text-sm">
                      <AnimatedNumber value={spent} formatter={fmt} className={over ? "text-destructive font-medium" : "font-medium"} />
                      <span className="text-muted-foreground">of {fmt(Number(b.amount))}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {over
                        ? `Over budget by ${fmt(spent - Number(b.amount))}`
                        : `${fmt(Number(b.amount) - spent)} remaining`}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Target}
            title="No budgets yet"
            description="Create your first budget to start tracking spending limits and get alerts when you're close to exceeding them."
            action={
              <Button onClick={() => setDialogOpen(true)} className="gradient-emerald border-0 text-accent-foreground">
                <Plus className="h-4 w-4 mr-2" /> Create Budget
              </Button>
            }
          />
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Budget</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {categories?.filter((c) => !usedCatIds.has(c.id)).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
                        {c.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Budget Amount</Label>
              <Input type="number" step="0.01" min="1" required placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Period</Label>
              <Select value={form.period} onValueChange={(v) => setForm({ ...form, period: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={addBudget.isPending} className="gradient-emerald border-0 text-accent-foreground">
                {addBudget.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Create
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete budget?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => { if (deleteId) deleteBudget.mutate(deleteId); setDeleteId(null); }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}

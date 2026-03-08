import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { useExpenses } from "@/hooks/useExpenses";
import { useBudgets } from "@/hooks/useBudgets";
import { useAuth } from "@/contexts/AuthContext";
import { format, startOfMonth, endOfMonth, subDays } from "date-fns";
import {
  Plus, FileText, Target, TrendingUp, TrendingDown, ArrowRight,
  Loader2, Lightbulb, AlertTriangle, Wallet, DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { CircularProgress } from "@/components/ui/CircularProgress";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExpenseFormDialog } from "@/components/expenses/ExpenseFormDialog";
import { motion } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  AreaChart, Area,
} from "recharts";

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: i * 0.1 },
});

export default function Dashboard() {
  const { profile } = useAuth();
  const currency = profile?.currency || "USD";
  const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(v);
  const [fabOpen, setFabOpen] = useState(false);

  const now = new Date();
  const monthStart = format(startOfMonth(now), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(now), "yyyy-MM-dd");

  const { data: allExpenses, isLoading: expLoading } = useExpenses();
  const { data: budgets, isLoading: budLoading } = useBudgets();

  const monthlyExpenses = useMemo(
    () => allExpenses?.filter((e) => e.date >= monthStart && e.date <= monthEnd) || [],
    [allExpenses, monthStart, monthEnd]
  );

  const monthlySpending = monthlyExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalBudget = budgets?.reduce((s, b) => s + Number(b.amount), 0) || 0;
  const budgetRemaining = totalBudget - monthlySpending;
  const budgetPct = totalBudget > 0 ? (monthlySpending / totalBudget) * 100 : 0;

  const recentExpenses = allExpenses?.slice(0, 7) || [];

  // Last 7-day spending
  const chartData = useMemo(() => {
    const days: { name: string; amount: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = subDays(now, i);
      const dateStr = format(d, "yyyy-MM-dd");
      const dayTotal = allExpenses
        ?.filter((e) => e.date === dateStr)
        .reduce((s, e) => s + Number(e.amount), 0) || 0;
      days.push({ name: format(d, "EEE"), amount: dayTotal });
    }
    return days;
  }, [allExpenses]);

  // Smart insights
  const insights = useMemo(() => {
    const tips: { icon: typeof Lightbulb; text: string; type: "info" | "warning" | "success" }[] = [];
    if (budgetPct > 90) {
      tips.push({ icon: AlertTriangle, text: `You've used ${budgetPct.toFixed(0)}% of your total budget. Consider reducing spending.`, type: "warning" });
    } else if (budgetPct > 60) {
      tips.push({ icon: Lightbulb, text: `You've used ${budgetPct.toFixed(0)}% of your budget — on track for a balanced month.`, type: "info" });
    }
    if (monthlyExpenses.length > 0) {
      const avgDaily = monthlySpending / now.getDate();
      tips.push({ icon: TrendingUp, text: `Your daily average this month is ${fmt(avgDaily)}.`, type: "info" });
    }
    // Over-budget categories
    budgets?.forEach((b) => {
      const spent = monthlyExpenses.filter((e) => e.category_id === b.category_id).reduce((s, e) => s + Number(e.amount), 0);
      if (spent > Number(b.amount)) {
        tips.push({ icon: AlertTriangle, text: `${b.categories?.name || "A category"} is over budget by ${fmt(spent - Number(b.amount))}.`, type: "warning" });
      }
    });
    if (tips.length === 0) {
      tips.push({ icon: Lightbulb, text: "Looking good! Keep tracking your expenses consistently.", type: "success" });
    }
    return tips;
  }, [budgetPct, monthlyExpenses, budgets, monthlySpending]);

  const loading = expLoading || budLoading;

  if (loading) {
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
      <div className="container py-8 space-y-8">
        {/* Header */}
        <motion.div {...fadeUp(0)} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">
              Welcome{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""} 👋
            </h1>
            <p className="text-muted-foreground">Your financial overview for {format(now, "MMMM yyyy")}</p>
          </div>
          <div className="hidden sm:flex gap-2">
            <Button asChild variant="outline"><Link to="/expenses"><Plus className="h-4 w-4 mr-1" />Add Expense</Link></Button>
            <Button asChild variant="outline"><Link to="/reports"><FileText className="h-4 w-4 mr-1" />Reports</Link></Button>
          </div>
        </motion.div>

        {/* Overview Cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: "Monthly Spending", value: monthlySpending, icon: TrendingDown, iconColor: "text-destructive", gradient: "from-destructive/5 to-destructive/0" },
            { label: "Total Budget", value: totalBudget, icon: Target, iconColor: "text-accent", gradient: "from-accent/5 to-accent/0" },
            { label: "Budget Remaining", value: budgetRemaining, icon: Wallet, iconColor: budgetRemaining < 0 ? "text-destructive" : "text-accent", gradient: budgetRemaining < 0 ? "from-destructive/5 to-destructive/0" : "from-accent/5 to-accent/0" },
          ].map((card, i) => (
            <motion.div key={card.label} {...fadeUp(i + 1)} className={`glass-card-hover rounded-2xl p-6 bg-gradient-to-br ${card.gradient}`}>
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center">
                  <card.icon className={`h-5 w-5 ${card.iconColor}`} />
                </div>
              </div>
              <AnimatedNumber
                value={card.value}
                formatter={fmt}
                className={`mt-2 text-2xl font-heading font-bold block ${card.label === "Budget Remaining" && budgetRemaining < 0 ? "text-destructive" : ""}`}
              />
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Spending Trend */}
          <motion.div {...fadeUp(4)} className="lg:col-span-3 glass-card rounded-2xl p-6">
            <h2 className="font-heading font-semibold mb-4">Spending — Last 7 Days</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "0.75rem",
                      boxShadow: "var(--glass-shadow)",
                    }}
                    formatter={(value: number) => [fmt(value), "Spent"]}
                  />
                  <Area type="monotone" dataKey="amount" stroke="hsl(var(--accent))" strokeWidth={2} fill="url(#areaGrad)" dot={{ fill: "hsl(var(--accent))", r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Budget Progress with Circular Indicators */}
          <motion.div {...fadeUp(5)} className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-semibold">Budget Progress</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/budgets">View All <ArrowRight className="h-4 w-4 ml-1" /></Link></Button>
            </div>
            {budgets && budgets.length > 0 ? (
              <div className="space-y-4">
                {/* Overall circular */}
                <div className="flex items-center gap-4 p-3 rounded-xl bg-muted/30">
                  <CircularProgress value={budgetPct} size={64} strokeWidth={6}>
                    <span className="text-xs font-heading font-bold">{Math.min(budgetPct, 100).toFixed(0)}%</span>
                  </CircularProgress>
                  <div>
                    <p className="text-sm font-medium">Overall Budget</p>
                    <p className="text-xs text-muted-foreground">{fmt(monthlySpending)} of {fmt(totalBudget)}</p>
                  </div>
                </div>
                {budgets.slice(0, 3).map((b) => {
                  const catExpenses = monthlyExpenses
                    .filter((e) => e.category_id === b.category_id)
                    .reduce((s, e) => s + Number(e.amount), 0);
                  const pct = (catExpenses / Number(b.amount)) * 100;
                  return (
                    <div key={b.id} className="flex items-center gap-3">
                      <CircularProgress value={pct} size={44} strokeWidth={4}>
                        <span className="text-[10px] font-heading font-bold">{Math.min(pct, 100).toFixed(0)}%</span>
                      </CircularProgress>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{b.categories?.name || "General"}</p>
                        <p className="text-xs text-muted-foreground">{fmt(catExpenses)} / {fmt(Number(b.amount))}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No budgets set. <Link to="/budgets" className="text-accent underline">Create one</Link></p>
            )}
          </motion.div>
        </div>

        {/* Smart Insights Panel */}
        <motion.div {...fadeUp(6)} className="glass-card rounded-2xl p-6">
          <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-warning" /> Smart Insights
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {insights.map((tip, i) => (
              <div
                key={i}
                className={`rounded-xl p-4 border ${
                  tip.type === "warning"
                    ? "border-warning/30 bg-warning/5"
                    : tip.type === "success"
                    ? "border-success/30 bg-success/5"
                    : "border-info/30 bg-info/5"
                }`}
              >
                <div className="flex items-start gap-3">
                  <tip.icon className={`h-4 w-4 mt-0.5 shrink-0 ${
                    tip.type === "warning" ? "text-warning" : tip.type === "success" ? "text-success" : "text-info"
                  }`} />
                  <p className="text-sm">{tip.text}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Transactions — Timeline style */}
        <motion.div {...fadeUp(7)} className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">Recent Transactions</h2>
            <Button asChild variant="ghost" size="sm"><Link to="/expenses">View All <ArrowRight className="h-4 w-4 ml-1" /></Link></Button>
          </div>
          {recentExpenses.length > 0 ? (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-[19px] top-2 bottom-2 w-px bg-border" />
              <div className="space-y-1">
                {recentExpenses.map((exp, i) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 py-3 pl-1 relative"
                  >
                    {/* Timeline dot */}
                    <div
                      className="relative z-10 h-10 w-10 rounded-full flex items-center justify-center shrink-0 border-2 border-background"
                      style={{ backgroundColor: (exp.categories?.color || "#64748b") + "20" }}
                    >
                      <DollarSign className="h-4 w-4" style={{ color: exp.categories?.color || "#64748b" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{exp.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {exp.categories?.name} · {format(new Date(exp.date), "MMM d, yyyy")}
                      </p>
                    </div>
                    <span className="font-heading font-semibold text-sm whitespace-nowrap">{fmt(Number(exp.amount))}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={DollarSign}
              title="No transactions yet"
              description="Start tracking your expenses to see them here."
              action={<Button onClick={() => setFabOpen(true)} className="gradient-emerald border-0 text-accent-foreground"><Plus className="h-4 w-4 mr-1" /> Add Expense</Button>}
            />
          )}
        </motion.div>
      </div>

      {/* Floating Add Expense Button (mobile) */}
      <motion.div
        className="fixed bottom-6 right-6 z-50 sm:hidden"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button
          size="lg"
          className="h-14 w-14 rounded-full gradient-emerald border-0 text-accent-foreground shadow-lg shadow-accent/30"
          onClick={() => setFabOpen(true)}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </motion.div>

      <ExpenseFormDialog open={fabOpen} onOpenChange={setFabOpen} expense={null} />
    </AppLayout>
  );
}

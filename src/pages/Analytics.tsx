import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useExpenses } from "@/hooks/useExpenses";
import { useAuth } from "@/contexts/AuthContext";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { Loader2, BarChart3 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { EmptyState } from "@/components/ui/EmptyState";
import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from "recharts";

const COLORS = [
  "hsl(160, 84%, 39%)", "hsl(217, 91%, 60%)", "hsl(39, 95%, 65%)",
  "hsl(330, 81%, 60%)", "hsl(262, 83%, 58%)", "hsl(0, 84%, 60%)",
  "hsl(187, 92%, 41%)", "hsl(215, 16%, 47%)",
];

const fadeUp = (i: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: i * 0.1 },
});

export default function Analytics() {
  const { profile } = useAuth();
  const currency = profile?.currency || "USD";
  const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(v);

  const [period, setPeriod] = useState("3");
  const { data: expenses, isLoading } = useExpenses();

  const cutoff = format(startOfMonth(subMonths(new Date(), parseInt(period) - 1)), "yyyy-MM-dd");
  const filtered = useMemo(() => expenses?.filter((e) => e.date >= cutoff) || [], [expenses, cutoff]);

  const categoryData = useMemo(() => {
    const map: Record<string, { name: string; color: string; total: number }> = {};
    filtered.forEach((e) => {
      const key = e.categories?.name || "Uncategorized";
      if (!map[key]) map[key] = { name: key, color: e.categories?.color || "#64748b", total: 0 };
      map[key].total += Number(e.amount);
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const monthlyData = useMemo(() => {
    const months: { name: string; amount: number }[] = [];
    for (let i = parseInt(period) - 1; i >= 0; i--) {
      const m = subMonths(new Date(), i);
      const mStart = format(startOfMonth(m), "yyyy-MM-dd");
      const mEnd = format(endOfMonth(m), "yyyy-MM-dd");
      const total = filtered
        .filter((e) => e.date >= mStart && e.date <= mEnd)
        .reduce((s, e) => s + Number(e.amount), 0);
      months.push({ name: format(m, "MMM"), amount: total });
    }
    return months;
  }, [filtered, period]);

  const totalSpent = filtered.reduce((s, e) => s + Number(e.amount), 0);
  const avgMonthly = monthlyData.length > 0 ? totalSpent / monthlyData.length : 0;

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
      <div className="container py-8 space-y-8">
        <motion.div {...fadeUp(0)} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">Analytics</h1>
            <p className="text-muted-foreground">Visualize your spending patterns and trends.</p>
          </div>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Last month</SelectItem>
              <SelectItem value="3">Last 3 months</SelectItem>
              <SelectItem value="6">Last 6 months</SelectItem>
              <SelectItem value="12">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Summary cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: "Total Spent", value: totalSpent },
            { label: "Avg / Month", value: avgMonthly },
            { label: "Categories", value: categoryData.length },
          ].map((card, i) => (
            <motion.div key={card.label} {...fadeUp(i + 1)} className="glass-card-hover rounded-2xl p-6">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <AnimatedNumber
                value={card.value}
                formatter={card.label !== "Categories" ? fmt : (v) => Math.round(v).toString()}
                className="text-2xl font-heading font-bold block mt-1"
              />
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No data for this period"
            description="Add some expenses to see your spending analytics and trends."
          />
        ) : (
          <>
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Donut chart */}
              <motion.div {...fadeUp(4)} className="glass-card rounded-2xl p-6">
                <h2 className="font-heading font-semibold mb-4">Spending by Category</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="total"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {categoryData.map((entry, i) => (
                          <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "0.75rem",
                          boxShadow: "var(--glass-shadow)",
                        }}
                        formatter={(value: number) => fmt(value)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Bar chart */}
              <motion.div {...fadeUp(5)} className="glass-card rounded-2xl p-6">
                <h2 className="font-heading font-semibold mb-4">Monthly Spending Trend</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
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
                      <Bar dataKey="amount" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Line chart — spending over time */}
            <motion.div {...fadeUp(6)} className="glass-card rounded-2xl p-6">
              <h2 className="font-heading font-semibold mb-4">Spending Comparison</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "0.75rem",
                      }}
                      formatter={(value: number) => [fmt(value), "Spent"]}
                    />
                    <Line type="monotone" dataKey="amount" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={{ fill: "hsl(var(--chart-2))", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Top categories */}
            <motion.div {...fadeUp(7)} className="glass-card rounded-2xl p-6">
              <h2 className="font-heading font-semibold mb-4">Top Spending Categories</h2>
              <div className="space-y-3">
                {categoryData.slice(0, 5).map((cat, i) => {
                  const pct = totalSpent > 0 ? (cat.total / totalSpent) * 100 : 0;
                  return (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                        <span className="flex-1 text-sm font-medium">{cat.name}</span>
                        <span className="text-sm text-muted-foreground">{pct.toFixed(1)}%</span>
                        <span className="font-heading font-semibold text-sm w-28 text-right">{fmt(cat.total)}</span>
                      </div>
                      <div className="ml-6 h-1.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: cat.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, delay: i * 0.1 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

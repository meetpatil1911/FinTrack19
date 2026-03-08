import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useExpenses } from "@/hooks/useExpenses";
import { useAuth } from "@/contexts/AuthContext";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { Download, Loader2, FileText } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { EmptyState } from "@/components/ui/EmptyState";
import { motion } from "framer-motion";

export default function Reports() {
  const { profile } = useAuth();
  const currency = profile?.currency || "USD";
  const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(v);

  const now = new Date();
  const [from, setFrom] = useState(format(startOfMonth(subMonths(now, 2)), "yyyy-MM-dd"));
  const [to, setTo] = useState(format(endOfMonth(now), "yyyy-MM-dd"));

  const { data: expenses, isLoading } = useExpenses();

  const filtered = useMemo(
    () => expenses?.filter((e) => e.date >= from && e.date <= to) || [],
    [expenses, from, to]
  );

  const totalSpent = filtered.reduce((s, e) => s + Number(e.amount), 0);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, { name: string; color: string; total: number; count: number }> = {};
    filtered.forEach((e) => {
      const key = e.categories?.name || "Uncategorized";
      if (!map[key]) map[key] = { name: key, color: e.categories?.color || "#64748b", total: 0, count: 0 };
      map[key].total += Number(e.amount);
      map[key].count++;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const exportCSV = () => {
    const headers = ["Date", "Description", "Category", "Amount"];
    const rows = filtered.map((e) => [
      e.date, e.description, e.categories?.name || "Uncategorized", Number(e.amount).toFixed(2),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fintrack-report-${from}-to-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout showFooter={false}>
      <div className="container py-8 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-heading font-bold">Reports</h1>
          <p className="text-muted-foreground">Generate and download financial reports.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-6">
          <h2 className="font-heading font-semibold mb-4">Report Period</h2>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="space-y-2 flex-1">
              <Label>From</Label>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="space-y-2 flex-1">
              <Label>To</Label>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <Button onClick={exportCSV} disabled={filtered.length === 0} className="gradient-emerald border-0 text-accent-foreground">
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-accent" /></div>
        ) : filtered.length > 0 ? (
          <>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: "Total Expenses", value: filtered.length },
                { label: "Total Spent", value: totalSpent },
                { label: "Avg per Transaction", value: totalSpent / filtered.length },
              ].map((card, i) => (
                <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }} className="glass-card-hover rounded-2xl p-6">
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                  <AnimatedNumber
                    value={card.value}
                    formatter={card.label === "Total Expenses" ? (v) => Math.round(v).toString() : fmt}
                    className="text-2xl font-heading font-bold block mt-1"
                  />
                </motion.div>
              ))}
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card rounded-2xl p-6">
              <h2 className="font-heading font-semibold mb-4">Category Breakdown</h2>
              <div className="space-y-3">
                {categoryBreakdown.map((cat, i) => {
                  const pct = totalSpent > 0 ? (cat.total / totalSpent) * 100 : 0;
                  return (
                    <div key={cat.name} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cat.color }} />
                          <p className="font-medium text-sm">{cat.name}</p>
                          <span className="text-xs text-muted-foreground">{cat.count} txns</span>
                        </div>
                        <div className="text-right">
                          <p className="font-heading font-semibold text-sm">{fmt(cat.total)}</p>
                          <p className="text-xs text-muted-foreground">{pct.toFixed(1)}%</p>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: cat.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: i * 0.05 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        ) : (
          <EmptyState
            icon={FileText}
            title="No data for this period"
            description="Adjust the date range or add some expenses first to generate a report."
          />
        )}
      </div>
    </AppLayout>
  );
}

import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useExpenses, useDeleteExpense } from "@/hooks/useExpenses";
import { useCategories } from "@/hooks/useCategories";
import { ExpenseFormDialog } from "@/components/expenses/ExpenseFormDialog";
import { Plus, Search, Pencil, Trash2, Loader2, Receipt, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { EmptyState } from "@/components/ui/EmptyState";
import { motion } from "framer-motion";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Expenses() {
  const { profile } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data: expenses, isLoading } = useExpenses();
  const { data: categories } = useCategories();
  const deleteExpense = useDeleteExpense();

  const currency = profile?.currency || "USD";
  const fmt = (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(v);

  const filtered = expenses?.filter((e) => {
    const matchesSearch = e.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === "all" || e.category_id === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const totalFiltered = filtered?.reduce((s, e) => s + Number(e.amount), 0) || 0;

  return (
    <AppLayout showFooter={false}>
      <div className="container py-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-heading font-bold">Expenses</h1>
            <p className="text-muted-foreground">Track and manage all your expenses.</p>
          </div>
          <Button onClick={() => { setEditingExpense(null); setDialogOpen(true); }} className="gradient-emerald border-0 text-accent-foreground">
            <Plus className="h-4 w-4 mr-2" /> Add Expense
          </Button>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search expenses..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories?.map((c) => (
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

        {/* Summary */}
        <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{filtered?.length || 0} expenses</span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Total:</span>
            <AnimatedNumber value={totalFiltered} formatter={fmt} className="font-heading font-bold text-lg" />
          </div>
        </div>

        {/* Expense cards */}
        {isLoading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-accent" /></div>
        ) : filtered && filtered.length > 0 ? (
          <div className="space-y-2">
            {filtered.map((exp, i) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                className="glass-card-hover rounded-xl p-4 flex items-center gap-4"
              >
                {/* Category icon */}
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: (exp.categories?.color || "#64748b") + "15" }}
                >
                  <DollarSign className="h-5 w-5" style={{ color: exp.categories?.color || "#64748b" }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{exp.description}</p>
                    {exp.is_recurring && (
                      <span className="text-[10px] bg-accent/10 text-accent px-2 py-0.5 rounded-full whitespace-nowrap">
                        {exp.recurring_interval}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {exp.categories ? (
                      <span className="inline-flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full inline-block" style={{ backgroundColor: exp.categories.color }} />
                        {exp.categories.name}
                      </span>
                    ) : "Uncategorized"}{" "}
                    · {format(new Date(exp.date), "MMM d, yyyy")}
                  </p>
                </div>

                <span className="font-heading font-semibold text-sm whitespace-nowrap">{fmt(Number(exp.amount))}</span>

                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditingExpense(exp); setDialogOpen(true); }}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(exp.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Receipt}
            title="No expenses yet"
            description="Start tracking by adding your first expense. Your financial journey begins with a single entry."
            action={
              <Button onClick={() => { setEditingExpense(null); setDialogOpen(true); }} className="gradient-emerald border-0 text-accent-foreground">
                <Plus className="h-4 w-4 mr-1" /> Add Expense
              </Button>
            }
          />
        )}
      </div>

      {/* Floating Add Button (mobile) */}
      <motion.div
        className="fixed bottom-6 right-6 z-50 sm:hidden"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Button
          size="lg"
          className="h-14 w-14 rounded-full gradient-emerald border-0 text-accent-foreground shadow-lg shadow-accent/30"
          onClick={() => { setEditingExpense(null); setDialogOpen(true); }}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </motion.div>

      <ExpenseFormDialog open={dialogOpen} onOpenChange={setDialogOpen} expense={editingExpense} />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete expense?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => { if (deleteId) deleteExpense.mutate(deleteId); setDeleteId(null); }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}

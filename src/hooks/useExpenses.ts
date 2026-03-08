import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Expense {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  description: string;
  date: string;
  is_recurring: boolean;
  recurring_interval: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExpenseInsert {
  category_id?: string | null;
  amount: number;
  description: string;
  date: string;
  is_recurring?: boolean;
  recurring_interval?: string | null;
}

export function useExpenses(dateRange?: { from: string; to: string }) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["expenses", user?.id, dateRange],
    queryFn: async () => {
      let query = supabase
        .from("expenses")
        .select("*, categories(name, icon, color)")
        .eq("user_id", user!.id)
        .order("date", { ascending: false });

      if (dateRange?.from) query = query.gte("date", dateRange.from);
      if (dateRange?.to) query = query.lte("date", dateRange.to);

      const { data, error } = await query;
      if (error) throw error;
      return data as (Expense & { categories: { name: string; icon: string; color: string } | null })[];
    },
    enabled: !!user,
  });
}

export function useAddExpense() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (expense: ExpenseInsert) => {
      const { data, error } = await supabase
        .from("expenses")
        .insert({ ...expense, user_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Expense added");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateExpense() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Expense> & { id: string }) => {
      const { data, error } = await supabase
        .from("expenses")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Expense updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      toast.success("Expense deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

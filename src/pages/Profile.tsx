import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/hooks/useTheme";
import { useCategories } from "@/hooks/useCategories";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  User, Mail, DollarSign, Palette, Bell, Shield, Trash2,
  Save, Camera, Sun, Moon, Plus, X, Tag
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const currencies = [
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "GBP", label: "GBP (£)" },
  { value: "INR", label: "INR (₹)" },
  { value: "JPY", label: "JPY (¥)" },
  { value: "CAD", label: "CAD (C$)" },
  { value: "AUD", label: "AUD (A$)" },
];

const categoryColors = [
  "#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#14b8a6", "#6366f1",
];

const categoryIcons = [
  "shopping-bag", "utensils", "car", "home", "zap",
  "heart", "gamepad-2", "graduation-cap", "plane", "circle",
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export default function Profile() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { data: categories = [] } = useCategories();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [currency, setCurrency] = useState(profile?.currency || "USD");
  const [saving, setSaving] = useState(false);

  // Category management
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState(categoryColors[0]);
  const [newCatIcon, setNewCatIcon] = useState(categoryIcons[0]);
  const [addingCat, setAddingCat] = useState(false);

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, currency, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    } else {
      await refreshProfile();
      toast({ title: "Saved", description: "Profile updated successfully." });
    }
  };

  const handleAddCategory = async () => {
    if (!user || !newCatName.trim()) return;
    setAddingCat(true);
    const { error } = await supabase.from("categories").insert({
      user_id: user.id,
      name: newCatName.trim(),
      color: newCatColor,
      icon: newCatIcon,
    });
    setAddingCat(false);
    if (error) {
      toast({ title: "Error", description: "Failed to add category.", variant: "destructive" });
    } else {
      setNewCatName("");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast({ title: "Added", description: "Category created." });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Failed to delete category.", variant: "destructive" });
    } else {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast({ title: "Deleted", description: "Category removed." });
    }
  };

  return (
    <AppLayout showFooter={false}>
      <motion.div
        className="container max-w-3xl py-8 space-y-6"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Header */}
        <motion.div variants={item} className="flex items-center gap-4">
          <div className="relative group">
            <Avatar className="h-20 w-20 border-2 border-accent/30">
              <AvatarImage src={profile?.avatar_url || ""} />
              <AvatarFallback className="bg-accent/10 text-accent text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 rounded-full bg-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
              <Camera className="h-5 w-5 text-background" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">
              {profile?.full_name || "Your Profile"}
            </h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div variants={item}>
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="glass-card w-full justify-start gap-1 p-1">
              <TabsTrigger value="general" className="gap-1.5"><User className="h-4 w-4" />General</TabsTrigger>
              <TabsTrigger value="categories" className="gap-1.5"><Tag className="h-4 w-4" />Categories</TabsTrigger>
              <TabsTrigger value="preferences" className="gap-1.5"><Palette className="h-4 w-4" />Preferences</TabsTrigger>
            </TabsList>

            {/* General Tab */}
            <TabsContent value="general" className="space-y-4">
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <User className="h-5 w-5 text-accent" />Personal Information
                  </CardTitle>
                  <CardDescription>Update your name and currency preference.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{user?.email}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            <span className="flex items-center gap-2">
                              <DollarSign className="h-3.5 w-3.5" />{c.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="gradient-emerald border-0 text-accent-foreground hover:opacity-90 gap-2"
                  >
                    <Save className="h-4 w-4" />{saving ? "Saving…" : "Save Changes"}
                  </Button>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-destructive/30">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                    <Shield className="h-5 w-5" />Danger Zone
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col sm:flex-row gap-3">
                  <Button variant="outline" onClick={signOut} className="gap-2">
                    Sign Out
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="gap-2">
                        <Trash2 className="h-4 w-4" />Delete Account
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. All your data including expenses, budgets, and categories will be permanently deleted.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories" className="space-y-4">
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Tag className="h-5 w-5 text-accent" />Expense Categories
                  </CardTitle>
                  <CardDescription>Manage your custom categories for organizing expenses.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add new */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      placeholder="Category name"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="flex-1"
                    />
                    <div className="flex gap-1.5 items-center">
                      {categoryColors.slice(0, 6).map((c) => (
                        <button
                          key={c}
                          onClick={() => setNewCatColor(c)}
                          className="h-6 w-6 rounded-full border-2 transition-transform hover:scale-110"
                          style={{
                            backgroundColor: c,
                            borderColor: newCatColor === c ? "hsl(var(--foreground))" : "transparent",
                          }}
                        />
                      ))}
                    </div>
                    <Button
                      size="sm"
                      onClick={handleAddCategory}
                      disabled={addingCat || !newCatName.trim()}
                      className="gradient-emerald border-0 text-accent-foreground hover:opacity-90 gap-1"
                    >
                      <Plus className="h-4 w-4" />Add
                    </Button>
                  </div>

                  <Separator />

                  {/* List */}
                  {categories.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-6">
                      No categories yet. Add one above!
                    </p>
                  ) : (
                    <div className="grid gap-2">
                      {categories.map((cat) => (
                        <div
                          key={cat.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="h-8 w-8 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: cat.color + "20" }}
                            >
                              <div
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: cat.color }}
                              />
                            </div>
                            <span className="font-medium text-sm text-foreground">{cat.name}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteCategory(cat.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences" className="space-y-4">
              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Palette className="h-5 w-5 text-accent" />Appearance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {theme === "dark" ? (
                        <Moon className="h-5 w-5 text-accent" />
                      ) : (
                        <Sun className="h-5 w-5 text-warning" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-foreground">Dark Mode</p>
                        <p className="text-xs text-muted-foreground">Switch between light and dark themes</p>
                      </div>
                    </div>
                    <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="h-5 w-5 text-accent" />Notifications
                  </CardTitle>
                  <CardDescription>Configure when you receive alerts.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { label: "Budget limit alerts", desc: "Get notified when spending exceeds budget" },
                    { label: "Weekly spending summary", desc: "Receive a weekly email digest" },
                    { label: "Recurring expense reminders", desc: "Reminders before recurring charges" },
                  ].map((n, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">{n.label}</p>
                        <p className="text-xs text-muted-foreground">{n.desc}</p>
                      </div>
                      <Switch defaultChecked={i === 0} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}

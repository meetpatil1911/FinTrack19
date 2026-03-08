import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import {
  TrendingUp,
  PieChart,
  Wallet,
  FileText,
  Shield,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    title: "Real-time Tracking",
    description: "Add, edit, and categorize expenses with instant synchronization across all your devices.",
  },
  {
    icon: PieChart,
    title: "Advanced Analytics",
    description: "Interactive charts and graphs showing spending patterns, trends, and category breakdowns.",
  },
  {
    icon: Wallet,
    title: "Budget Management",
    description: "Set monthly and yearly budgets with automated alerts when you're approaching limits.",
  },
  {
    icon: FileText,
    title: "PDF Reports",
    description: "Generate comprehensive financial reports with spending summaries and actionable insights.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Google OAuth integration with end-to-end security for your sensitive financial data.",
  },
  {
    icon: Zap,
    title: "Goal Setting",
    description: "Track financial goals with progress indicators and stay motivated on your saving journey.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" as const },
  }),
};

export default function Landing() {
  return (
    <AppLayout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-primary/5 pointer-events-none" />
        <div className="container relative py-24 md:py-36 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block mb-4 px-4 py-1.5 rounded-full text-xs font-medium bg-accent/10 text-accent border border-accent/20">
              Smart Finance Management
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-heading font-extrabold tracking-tight leading-tight">
              Take Control of
              <br />
              <span className="text-gradient">Your Finances</span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground leading-relaxed">
              Track expenses in real-time, visualize spending patterns, set budgets, and generate
              professional reports — all in one powerful platform.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="gradient-emerald border-0 text-accent-foreground text-base px-8 hover:opacity-90"
                asChild
              >
                <Link to="/signup">Start Free — No Card Needed</Link>
              </Button>
              <Button size="lg" variant="outline" className="text-base px-8" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
            </div>
          </motion.div>

          {/* Dashboard preview placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 max-w-4xl mx-auto"
          >
            <div className="glass-card rounded-2xl p-6 md:p-8 border border-border/50">
              <div className="grid grid-cols-3 gap-4 mb-6">
                {["Total Balance", "Monthly Spent", "Budget Left"].map((label, i) => (
                  <div key={label} className="rounded-xl bg-muted/50 p-4 text-center">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-1 text-xl md:text-2xl font-heading font-bold">
                      {["$12,450", "$3,280", "$1,720"][i]}
                    </p>
                  </div>
                ))}
              </div>
              <div className="h-40 md:h-52 rounded-xl bg-gradient-to-r from-accent/10 via-accent/5 to-transparent flex items-center justify-center">
                <PieChart className="h-16 w-16 text-accent/30" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-heading font-bold">
              Everything You Need to
              <span className="text-gradient"> Master Your Money</span>
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Powerful features designed to give you complete visibility and control over your finances.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeUp}
                className="glass-card rounded-xl p-6 hover:shadow-lg transition-shadow group"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent mb-4 group-hover:scale-110 transition-transform">
                  <feat.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading font-semibold text-lg">{feat.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container">
          <div className="gradient-navy rounded-2xl p-10 md:p-16 text-center">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-primary-foreground">
              Ready to Transform Your Finances?
            </h2>
            <p className="mt-4 text-primary-foreground/70 max-w-lg mx-auto">
              Join thousands of users already managing their money smarter with FinTrack.
            </p>
            <Button
              size="lg"
              className="mt-8 gradient-emerald border-0 text-accent-foreground text-base px-10 hover:opacity-90"
              asChild
            >
              <Link to="/signup">Get Started for Free</Link>
            </Button>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}

import { TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-card/50">
      <div className="container py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-emerald">
                <TrendingUp className="h-4 w-4 text-accent-foreground" />
              </div>
              <span className="text-lg font-heading font-bold">FinTrack</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Take control of your finances with real-time tracking and insights.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link></li>
              <li><Link to="/expenses" className="hover:text-foreground transition-colors">Expenses</Link></li>
              <li><Link to="/analytics" className="hover:text-foreground transition-colors">Analytics</Link></li>
              <li><Link to="/reports" className="hover:text-foreground transition-colors">Reports</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Features</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Budget Tracking</li>
              <li>Data Visualization</li>
              <li>PDF Reports</li>
              <li>Multi-device Sync</li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold mb-3 text-sm">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border/50 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} FinTrack. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import {
  LayoutDashboard, Calculator, GitBranch, Lightbulb,
  TrendingUp, HeartPulse, LogOut, ChevronRight,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/input", label: "Financial Input", icon: Calculator },
  { href: "/health", label: "Health Center", icon: HeartPulse },
  { href: "/simulation", label: "Simulation", icon: GitBranch },
  { href: "/recommendations", label: "Intelligence", icon: Lightbulb },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const initials = user?.name
    ? user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <div className="flex h-screen bg-[#F0F2F5] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[216px] bg-[#0A0D14] flex flex-col shrink-0 border-r border-white/[0.04]">
        {/* Logo */}
        <div className="h-[58px] flex items-center px-5 border-b border-white/[0.06]">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 bg-[#DC2626] rounded-lg flex items-center justify-center shadow-lg shadow-red-900/30">
              <TrendingUp className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <span className="text-[14px] font-bold text-white tracking-tight">RedStone</span>
              <div className="text-[9px] text-white/25 font-medium tracking-widest uppercase leading-none">AI CFO</div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <div className="text-[9px] font-semibold text-white/20 uppercase tracking-widest px-2.5 mb-2">Navigation</div>
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = location === href || location.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all ${
                  active
                    ? "bg-[#DC2626] text-white shadow-lg shadow-red-900/20"
                    : "text-white/40 hover:text-white hover:bg-white/[0.06]"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-colors ${active ? "text-white" : "text-white/30 group-hover:text-white/70"}`} />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight className="w-3 h-3 text-white/50" />}
              </Link>
            );
          })}
        </nav>

        {/* Sign out */}
        <div className="px-3 pb-3">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-white/30 hover:text-red-400 hover:bg-red-900/10 transition-all font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>

        {/* User */}
        <div className="px-3 py-3 border-t border-white/[0.06] mx-0">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/[0.03]">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#DC2626] to-[#991B1B] flex items-center justify-center text-[12px] font-bold text-white shrink-0 shadow-sm">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-white/80 truncate leading-tight">{user?.name ?? "—"}</div>
              <div className="text-[10px] text-white/25 truncate leading-tight">{user?.email ?? ""}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {children}
      </main>
    </div>
  );
}

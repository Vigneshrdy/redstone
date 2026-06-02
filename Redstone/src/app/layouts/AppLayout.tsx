import { Link, useLocation } from "wouter";
import { ReactNode } from "react";
import { LayoutDashboard, Calculator, GitBranch, Lightbulb, TrendingUp, Settings, Bell, HeartPulse, LogOut } from "lucide-react";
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
    <div className="flex h-screen bg-[#F9FAFB] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[220px] bg-[#0C0E12] flex flex-col shrink-0">
        {/* Logo */}
        <div className="h-[56px] flex items-center px-5 border-b border-white/[0.06]">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-[#DC2626] rounded flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-[14px] font-semibold text-white tracking-tight">RedStone</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2.5 py-3 space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = location === href || location.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-100 ${
                  active
                    ? "bg-white/[0.08] text-white"
                    : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#DC2626]" : "text-white/30"}`} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-2.5 py-3 border-t border-white/[0.06] space-y-0.5">
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-[13px] text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all duration-100">
            <Bell className="w-4 h-4 text-white/30" />
            Notifications
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-[13px] text-white/40 hover:text-white/70 hover:bg-white/[0.04] transition-all duration-100">
            <Settings className="w-4 h-4 text-white/30" />
            Settings
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-[13px] text-white/40 hover:text-red-400 hover:bg-white/[0.04] transition-all duration-100"
          >
            <LogOut className="w-4 h-4 text-white/30" />
            Sign out
          </button>
        </div>

        {/* User */}
        <div className="px-3 py-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-[#DC2626]/20 border border-[#DC2626]/30 flex items-center justify-center text-[11px] font-semibold text-[#DC2626] shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-white/80 truncate">{user?.name ?? "—"}</div>
              <div className="text-[11px] text-white/30 truncate">{user?.email ?? ""}</div>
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

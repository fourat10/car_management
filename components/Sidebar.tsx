"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";
import {
  Car,
  LayoutDashboard,
  Tag,
  Users,
  Star,
  LogOut,
  ChevronRight,
  Activity,
} from "lucide-react";
import clsx from "clsx";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cars", label: "Cars", icon: Car },
  { href: "/brands", label: "Brands", icon: Tag },
  { href: "/users", label: "Users", icon: Users },
  { href: "/reviews", label: "Reviews", icon: Star },
  { href: "/events", label: "Live Events", icon: Activity },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col border-r border-surface-800 bg-surface-900">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-surface-800">
        <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center shrink-0">
          <Car size={16} className="text-white" />
        </div>
        <span className="font-display text-white text-base">CarManagement</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group",
                active
                  ? "bg-brand-500/15 text-brand-400"
                  : "text-surface-200/50 hover:text-surface-200 hover:bg-surface-800",
              )}
            >
              <Icon
                size={16}
                className={clsx(
                  active
                    ? "text-brand-400"
                    : "text-surface-200/40 group-hover:text-surface-200/70",
                )}
              />
              {label}
              {active && (
                <ChevronRight size={14} className="ml-auto text-brand-400/60" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-surface-800">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-surface-800/50 mb-2">
          <div className="w-7 h-7 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-400 text-xs font-semibold shrink-0">
            {user?.name?.[0]?.toUpperCase() || "?"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-surface-0 truncate">
              {user?.name}
            </p>
            <p className="text-xs text-surface-200/40 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-surface-200/40 hover:text-red-400 hover:bg-red-500/10 transition-all w-full"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </aside>
  );
}

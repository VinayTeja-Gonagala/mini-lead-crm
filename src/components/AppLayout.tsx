import { Link, NavLink, Outlet } from "react-router-dom";
import { cn } from "@/lib/cn";

export function AppLayout() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link
            to="/leads"
            className="flex items-center gap-2 text-slate-900 focus-ring rounded"
          >
            <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-600 text-white text-xs font-bold">
              LC
            </span>
            <span className="text-sm font-semibold">Lead CRM</span>
          </Link>
          <nav className="flex items-center gap-1">
            <NavTab to="/leads">Leads</NavTab>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

function NavTab({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "rounded-md px-3 py-1.5 text-sm font-medium transition focus-ring",
          isActive
            ? "bg-slate-900 text-white"
            : "text-slate-600 hover:bg-slate-100"
        )
      }
    >
      {children}
    </NavLink>
  );
}

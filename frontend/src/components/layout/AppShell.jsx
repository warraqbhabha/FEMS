import React, { useContext, useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "../../lib/cn";
import Icon from "../ui/Icon";
import Avatar from "../ui/Avatar";
import { AuthContext } from "../../context/AuthContext";

/**
 * AppShell — sidebar + top-bar layout for Owner / Manager dashboards.
 *
 * Props:
 *   navItems: [{ to, label, icon }]   // icon: ReactNode (e.g. <Icon name="..." />)
 *   pageTitle: string | ReactNode
 *   pageActions: ReactNode             // right-side header slot
 *   children: page content
 */

const SIDEBAR_WIDTH = "260px";

const FemsLogo = () => (
  <div className="flex items-center gap-2.5">
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white shadow-card">
      <Icon name="leaf" className="h-4 w-4" />
    </span>
    <div className="leading-tight">
      <p className="font-display font-bold text-base text-ink">FEMS</p>
      <p className="text-[10px] uppercase tracking-wide text-ink-muted">
        Farm Manager
      </p>
    </div>
  </div>
);

const NavItem = ({ to, label, icon, onClick }) => (
  <NavLink
    to={to}
    end
    onClick={onClick}
    className={({ isActive }) =>
      cn(
        "group flex items-center gap-3 rounded-md px-3 h-10 text-sm font-medium transition-colors",
        isActive
          ? "bg-brand-50 text-brand-700"
          : "text-ink-muted hover:bg-slate-100 hover:text-ink"
      )
    }
  >
    {icon && (
      <span className="shrink-0 inline-flex h-4 w-4 items-center justify-center">
        {icon}
      </span>
    )}
    <span className="truncate">{label}</span>
  </NavLink>
);

const SidebarContent = ({ navItems = [], onNavigate }) => {
  const { user, logout } = useContext(AuthContext) || {};
  const navigate = useNavigate();

  const handleLogout = () => {
    logout?.();
    navigate("/login", { replace: true });
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-slate-200/70">
      <div className="px-5 h-16 flex items-center border-b border-slate-100">
        <FemsLogo />
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto scrollbar-thin">
        <p className="px-3 text-[10px] font-semibold uppercase tracking-wide text-ink-muted mb-2">
          Workspace
        </p>
        <div className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavItem
              key={item.to + item.label}
              to={item.to}
              label={item.label}
              icon={item.icon}
              onClick={onNavigate}
            />
          ))}
        </div>
      </nav>

      {user && (
        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-3 rounded-lg bg-surface-muted/70 p-2.5">
            <Avatar name={user.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink truncate leading-tight">
                {user.name}
              </p>
              <p className="text-[11px] text-ink-muted truncate">
                {user.role}
                {user.assignedLocation ? ` · ${user.assignedLocation}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-white hover:text-red-600 transition"
            >
              <Icon name="logout" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const AppShell = ({ navItems = [], pageTitle, pageActions, children }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close drawer on resize-up & on ESC
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen bg-surface text-ink">
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:block fixed inset-y-0 left-0 z-30"
        style={{ width: SIDEBAR_WIDTH }}
      >
        <SidebarContent navItems={navItems} />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            tabIndex={-1}
          />
          <div
            className="relative h-full w-[260px] max-w-[85vw] shadow-card-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent
              navItems={navItems}
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-[260px] flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-surface/85 backdrop-blur border-b border-slate-200/70">
          <div className="h-16 px-4 sm:px-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-muted hover:bg-slate-100 hover:text-ink transition"
              aria-label="Open menu"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>

            <div className="flex-1 min-w-0">
              {pageTitle && (
                <p
                  className="text-sm text-ink-muted truncate"
                  aria-label={typeof pageTitle === "string" ? pageTitle : undefined}
                >
                  {pageTitle}
                </p>
              )}
            </div>

            {pageActions && (
              <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                {pageActions}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppShell;

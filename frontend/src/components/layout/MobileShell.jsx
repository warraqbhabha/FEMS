import React, { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "../../lib/cn";
import Icon from "../ui/Icon";
import Avatar from "../ui/Avatar";
import { AuthContext } from "../../context/AuthContext";

/**
 * MobileShell — adaptive layout for the Employee experience.
 *
 *  • Mobile  (< lg):  slim top bar + bottom tab bar, max-w-lg body
 *  • Desktop (≥ lg):  top bar with brand logo and inline horizontal tabs,
 *                     no bottom bar, body widens to max-w-6xl
 *
 * Props:
 *   tabs?: [{ to, label, icon }]   // optional; rendered in both top + bottom
 *   children: page content
 */

const MobileTab = ({ to, label, icon }) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      cn(
        "flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors",
        isActive ? "text-brand-700" : "text-ink-muted hover:text-ink"
      )
    }
  >
    {icon && <span className="inline-flex h-5 w-5 items-center justify-center">{icon}</span>}
    <span>{label}</span>
  </NavLink>
);

const DesktopTab = ({ to, label, icon }) => (
  <NavLink
    to={to}
    end
    className={({ isActive }) =>
      cn(
        "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
        isActive
          ? "bg-brand-50 text-brand-700"
          : "text-ink-muted hover:bg-slate-100 hover:text-ink"
      )
    }
  >
    {icon && <span className="inline-flex h-4 w-4 items-center justify-center">{icon}</span>}
    <span>{label}</span>
  </NavLink>
);

const MobileShell = ({ tabs, children }) => {
  const { user, logout } = useContext(AuthContext) || {};
  const navigate = useNavigate();

  const handleLogout = () => {
    logout?.();
    navigate("/login", { replace: true });
  };

  const hasTabs = tabs && tabs.length > 0;

  return (
    <div className="min-h-screen bg-surface text-ink flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200/70">
        <div className="h-14 lg:h-16 px-4 lg:px-6 mx-auto max-w-6xl flex items-center gap-3">
          {/* Brand logo — desktop only */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-white">
              <Icon name="leaf" className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <span className="font-display text-lg font-semibold text-ink">FEMS</span>
          </div>

          {/* Mobile-only avatar (desktop nav uses logo) */}
          <div className="lg:hidden flex items-center gap-3 shrink-0">
            {user && <Avatar name={user.name} size="md" />}
          </div>

          {/* Mobile-only name+location */}
          <div className="lg:hidden flex-1 min-w-0">
            <p className="text-sm font-semibold text-ink truncate leading-tight">
              {user?.name || "Welcome"}
            </p>
            <p className="text-[11px] text-ink-muted truncate">
              {user?.assignedLocation || "FEMS"}
            </p>
          </div>

          {/* Desktop-only inline tabs */}
          {hasTabs && (
            <nav className="hidden lg:flex items-center gap-1 ml-2">
              {tabs.map((t) => (
                <DesktopTab key={t.to + t.label} to={t.to} label={t.label} icon={t.icon} />
              ))}
            </nav>
          )}

          {/* Spacer pushes user card right on desktop */}
          <div className="hidden lg:block flex-1" />

          {/* Desktop-only user card */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {user && <Avatar name={user.name} size="sm" />}
            <div className="min-w-0 max-w-[180px]">
              <p className="text-sm font-medium text-ink truncate leading-tight">
                {user?.name || "Welcome"}
              </p>
              <p className="text-xs text-ink-muted truncate">
                {user?.role}{user?.assignedLocation ? ` • ${user.assignedLocation}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-muted hover:bg-slate-100 hover:text-red-600 transition shrink-0"
          >
            <Icon name="logout" className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Body */}
      <main
        className={cn(
          "flex-1 overflow-y-auto px-4 py-4 lg:px-6 lg:py-6 w-full mx-auto",
          "max-w-lg lg:max-w-6xl",
          hasTabs && "pb-24 lg:pb-8"
        )}
      >
        {children}
      </main>

      {/* Bottom tabs — mobile only */}
      {hasTabs && (
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200/70">
          <div className="max-w-lg mx-auto flex items-stretch">
            {tabs.map((t) => (
              <MobileTab key={t.to + t.label} to={t.to} label={t.label} icon={t.icon} />
            ))}
          </div>
        </nav>
      )}
    </div>
  );
};

export default MobileShell;

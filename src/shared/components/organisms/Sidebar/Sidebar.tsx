import { useState } from "react";
import { ArrowRight, ArrowLeft } from "phosphor-react";
import { NavLink } from "react-router-dom";

export interface SidebarItem {
  label: string;
  to: string;
}

interface SidebarProps {
  items: SidebarItem[];
  brand?: string;
}

export function Sidebar({ items, brand = "Falae" }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <>
      <aside
        className={`hidden border-r border-border bg-linear-to-b from-white to-primary-light/30 p-4 transition-all duration-300 md:flex md:flex-col ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="mb-6 flex-col justify-center gap-y-8">
          <button
            type="button"
            aria-label={isCollapsed ? "Expandir menu" : "Colapsar menu"}
            onClick={() => setIsCollapsed((current) => !current)}
            className="rounded-lg border border-border bg-surface px-2 py-1 text-xs font-semibold text-text-secondary transition hover:bg-primary-light"
          >
            {isCollapsed ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          </button>

          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white shadow-md">
              {brand.slice(0, 1).toUpperCase()}
            </div>
            {!isCollapsed ? (
              <p className="truncate text-base font-semibold text-text-primary">
                {brand}
              </p>
            ) : null}
          </div>
        </div>

        <nav aria-label="Menu principal" className="space-y-2">
          {items.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-medium transition hover:shadow-sm ${
                  isActive
                    ? "border-primary/30 bg-white text-primary shadow-sm"
                    : "border-transparent text-text-secondary hover:border-border hover:bg-white hover:text-text-primary"
                }`
              }
              title={isCollapsed ? item.label : undefined}
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary-light text-xs font-semibold text-primary">
                {item.label.slice(0, 1).toUpperCase()}
              </span>
              {!isCollapsed ? <span>{item.label}</span> : null}
            </NavLink>
          ))}
        </nav>
      </aside>

      <header className="border-b border-border bg-surface md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-base font-semibold text-text-primary">{brand}</p>
          <nav
            aria-label="Menu mobile"
            className="flex items-center gap-1 rounded-full bg-primary-light p-1"
          >
            {items.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-white text-primary"
                      : "text-primary hover:bg-white/80"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}

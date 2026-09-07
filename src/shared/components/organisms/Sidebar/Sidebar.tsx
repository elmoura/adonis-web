import { useState } from "react";
import { ArrowRight, ArrowLeft, List, X } from "phosphor-react";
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <aside
        className={`hidden border-r border-border bg-surface p-4 transition-all duration-300 md:flex md:flex-col ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="mb-6 flex-col justify-center gap-y-8">
          <button
            type="button"
            aria-label={isCollapsed ? "Expandir menu" : "Colapsar menu"}
            onClick={() => setIsCollapsed((current) => !current)}
            className="rounded-md border border-border bg-surfaceAlt px-2 py-1 text-xs font-semibold text-text-secondary transition hover:bg-black/5"
          >
            {isCollapsed ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          </button>

          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-fin text-sm font-bold text-white">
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
                `flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left text-sm font-medium transition ${
                  isActive
                    ? "rounded-md border-border bg-surfaceAlt text-text-primary"
                    : "rounded-md border-transparent text-text-secondary hover:border-border hover:bg-surfaceAlt hover:text-text-primary"
                }`
              }
              title={isCollapsed ? item.label : undefined}
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-black/5 text-xs font-semibold text-text-primary">
                {item.label.slice(0, 1).toUpperCase()}
              </span>
              {!isCollapsed ? <span>{item.label}</span> : null}
            </NavLink>
          ))}
        </nav>
      </aside>

      <header className="border-b border-border bg-surface md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-fin text-xs font-bold text-white">
              {brand.slice(0, 1).toUpperCase()}
            </div>
            <p className="truncate text-base font-semibold text-text-primary">
              {brand}
            </p>
          </div>

          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-main-menu"
            onClick={() => setIsMobileMenuOpen((current) => !current)}
            className="inline-flex items-center justify-center rounded-md border border-border bg-surfaceAlt p-2 text-text-secondary transition hover:bg-black/5 hover:text-text-primary"
          >
            {isMobileMenuOpen ? <X size={18} /> : <List size={18} />}
          </button>
        </div>
        {isMobileMenuOpen ? (
          <nav
            id="mobile-main-menu"
            aria-label="Menu mobile"
            className="grid gap-2 border-t border-border bg-surface px-4 py-3"
          >
            {items.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-md border px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "border-border bg-surfaceAlt text-text-primary"
                      : "border-transparent text-text-secondary hover:border-border hover:bg-surfaceAlt hover:text-text-primary"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        ) : null}
      </header>
    </>
  );
}

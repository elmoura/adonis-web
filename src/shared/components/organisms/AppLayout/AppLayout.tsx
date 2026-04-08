import { IconContext } from "phosphor-react";
import { Outlet } from "react-router-dom";
import { Sidebar, type SidebarItem } from "../Sidebar/Sidebar";

const menuItems: SidebarItem[] = [
  { label: "Agentes", to: "/agentes" },
  { label: "Organização", to: "/organizacao" },
  { label: "Conversas", to: "/conversas" },
  { label: "Clientes", to: "/clientes" },
  { label: "Configurações", to: "/configuracoes" },
];

export function AppLayout() {
  return (
    <IconContext.Provider value={{ size: 16 }}>
      <div className="min-h-screen bg-background text-text-primary">
        <div className="flex min-h-screen">
          <Sidebar items={menuItems} />

          <div className="flex flex-1 flex-col">
            <main className="flex-1 p-6 md:p-8">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </IconContext.Provider>
  );
}

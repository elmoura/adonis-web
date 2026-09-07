import * as Tabs from "@radix-ui/react-tabs";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "../../../utils/cn";

export type TabSwitcherItem = {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
};

type TabSwitcherProps = {
  items: TabSwitcherItem[];
  defaultTabId?: string;
  className?: string;
  tabsClassName?: string;
  panelClassName?: string;
};

export function TabSwitcher({
  items,
  defaultTabId,
  className,
  tabsClassName,
  panelClassName,
}: TabSwitcherProps) {
  const firstEnabledTabId = useMemo(
    () => items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? "",
    [items],
  );

  const [activeTabId, setActiveTabId] = useState<string>(
    defaultTabId &&
      items.some((item) => item.id === defaultTabId && !item.disabled)
      ? defaultTabId
      : firstEnabledTabId,
  );

  const safeActiveTabId = items.some(
    (item) => item.id === activeTabId && !item.disabled,
  )
    ? activeTabId
    : firstEnabledTabId;

  if (items.length === 0) {
    return null;
  }

  return (
    <Tabs.Root
      value={safeActiveTabId}
      onValueChange={setActiveTabId}
      className={cn(
        "flex flex-col gap-4 border rounded-lg overflow-hidden pb-4 bg-white",
        className,
      )}
    >
      <Tabs.List
        className={cn("inline-flex w-full flex-wrap border-b ", tabsClassName)}
        aria-label="Seções"
      >
        {items.map((item) => {
          return (
            <Tabs.Trigger
              key={item.id}
              value={item.id}
              disabled={item.disabled}
              className={cn(
                "px-4 py-3 text-sm font-medium transition",
                "bg-transparent text-text-secondary hover:bg-primary-light/40 hover:text-text-primary",
                "data-[state=active]:bg-gradient-to-t data-[state=active]:from-primary-light data-[state=active]:to-white data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-b-primary",
                item.disabled ? "cursor-not-allowed opacity-50" : null,
              )}
            >
              {item.label}
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>

      {items
        .filter((item) => !item.disabled)
        .map((item) => (
          <Tabs.Content
            key={item.id}
            value={item.id}
            className={cn("focus:outline-none px-7 py-2", panelClassName)}
          >
            {item.content}
          </Tabs.Content>
        ))}
    </Tabs.Root>
  );
}

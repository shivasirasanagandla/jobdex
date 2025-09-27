"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

// Custom click outside hook
function useOnClickOutside<T extends HTMLElement = HTMLElement>(
  ref: React.RefObject<T>,
  handler: (event: MouseEvent | TouchEvent) => void,
) {
  React.useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      // Do nothing if clicking ref's element or descendent elements
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler(event);
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

interface Tab {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  type?: never;
  onClick?: () => void;
}

interface Separator {
  type: "separator";
  title?: never;
  icon?: never;
  onClick?: never;
}

export type TabItem = Tab | Separator;

interface ExpandableTabsProps {
  tabs: TabItem[];
  className?: string;
  onChange?: (index: number | null) => void;
}

const buttonVariants = {
  initial: {
    gap: "1rem",
    paddingLeft: "1.25rem",
    paddingRight: "1.25rem",
  },
  hover: {
    scale: 1.05,
    transition: { duration: 0.2, ease: "easeInOut" }
  },
  tap: { 
    scale: 0.95,
    transition: { duration: 0.1 }
  }
};

const spanVariants = {
  initial: { opacity: 1 },
  hover: { 
    scale: 1.05,
    transition: { duration: 0.2, ease: "easeInOut" }
  }
};

export function ExpandableTabs({
  tabs,
  className,
  onChange,
}: ExpandableTabsProps) {
  const [selected, setSelected] = React.useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const outsideClickRef = React.useRef<HTMLDivElement>(null);

  useOnClickOutside(outsideClickRef, () => {
    setSelected(null);
    onChange?.(null);
  });

  const handleSelect = (index: number) => {
    setSelected(selected === index ? null : index);
    onChange?.(selected === index ? null : index);
    if ('onClick' in tabs[index]) {
      tabs[index].onClick?.();
    }
  };

  const Separator = () => (
    <div className="mx-1 h-[24px] w-[1.2px] bg-gray-700" aria-hidden="true" />
  );

  return (
    <div
      ref={outsideClickRef}
      className={cn(
        "flex items-center justify-center gap-2 rounded-full border border-gray-800 bg-gray-900/80 p-2 shadow-lg backdrop-blur-sm",
        className
      )}
    >
      {tabs.map((item, index) => {
        if (item.type === "separator") {
          return <Separator key={`separator-${index}`} />;
        }

        // At this point, TypeScript knows `item` is of type Tab
        const tab = item as Tab;
        const { icon: Icon } = tab;
        const isActive = selected === index;
        const isHovered = hoveredIndex === index;

        return (
          <motion.button
            key={tab.title}
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={() => handleSelect(index)}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
            className={cn(
              "group relative flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 text-white",
              isActive
                ? "bg-white text-black shadow-md"
                : "hover:bg-white/50 hover:text-white"
            )}
          >
            <Icon className="h-5 w-5 flex-shrink-0" />
            <motion.span
              variants={spanVariants}
              className={cn(
                "ml-1.5 whitespace-nowrap",
                isActive ? "text-black" : "text-white"
              )}
            >
              {tab.title}
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}

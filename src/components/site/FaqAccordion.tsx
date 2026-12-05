"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export default function FaqAccordion({
  items,
  dark = false,
}: {
  items: Array<{ question: string; answer: string }>;
  dark?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-3xl divide-y divide-sand-200 overflow-hidden rounded-[2rem] border border-sand-200 bg-white">
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div key={index} className={cn(dark && "bg-white/5")}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start transition-colors hover:bg-sand-50"
            >
              <span className="font-display text-lg font-semibold text-clay-900 sm:text-xl">
                {item.question}
              </span>
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                  isOpen
                    ? "rotate-180 border-gold-500 bg-gold-500 text-night-900"
                    : "border-sand-300 text-clay-700",
                )}
              >
                <Icon name="chevronDown" className="h-4 w-4" />
              </span>
            </button>
            <div
              className={cn(
                "grid transition-all duration-500 ease-out",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <p className="px-6 pb-6 text-sm leading-relaxed text-clay-700/85">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

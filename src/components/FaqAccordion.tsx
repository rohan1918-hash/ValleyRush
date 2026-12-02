"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#D2D2D7] border-y border-[#D2D2D7]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={idx}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left"
            >
              <span className="text-base font-medium text-[#1D1D1F]">{item.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#6E6E73] transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#1D1D1F]" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-5 pr-8 text-sm leading-relaxed text-[#6E6E73]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

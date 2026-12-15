/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  Calendar,
  Home,
  Refrigerator,
  ShoppingCart,
  Tag,
} from "lucide-react";

export type ViewType =
  | "home"
  | "offers"
  | "kitchen"
  | "mealplan"
  | "shopping-list";

interface BottomNavProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  kitchenCount: number;
  shoppingListCount: number;
}

export default function BottomNav({
  currentView,
  onViewChange,
  kitchenCount,
  shoppingListCount,
}: BottomNavProps) {
  const navItems = [
    {
      id: "home" as ViewType,
      label: "Forside",
      icon: Home,
    },
    {
      id: "offers" as ViewType,
      label: "Tilbud",
      icon: Tag,
    },
    {
      id: "kitchen" as ViewType,
      label: "Mit Køkken",
      icon: Refrigerator,
      badge: kitchenCount > 0 ? kitchenCount : undefined,
    },
    {
      id: "mealplan" as ViewType,
      label: "Madplan",
      icon: Calendar,
    },
    {
      id: "shopping-list" as ViewType,
      label: "Indkøb",
      icon: ShoppingCart,
      badge: shoppingListCount > 0 ? shoppingListCount : undefined,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#e5e5df] text-[#8a8a8a] shadow-[0_-4px_16px_rgba(0,0,0,0.04)] z-40">
      <div className="max-w-lg mx-auto px-1 flex justify-between items-center h-16 sm:h-18">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              className={`flex-1 flex flex-col items-center justify-center h-full transition-all relative cursor-pointer ${
                isActive
                  ? "text-[#5A5A40] bg-[#fbfbf9] font-bold"
                  : "hover:text-[#5A5A40] hover:bg-[#f5f5f0]/40"
              }`}
            >
              <div className="relative flex justify-center items-center">
                <IconComponent
                  className={`h-5 w-5 sm:h-6 sm:w-6 transition-transform ${
                    isActive ? "scale-110 stroke-[2.2]" : "stroke-[1.7]"
                  }`}
                />

                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 bg-[#FF6321] text-white font-bold text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center border border-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-xs mt-1 tracking-wide text-center">
                {item.label}
              </span>

              {isActive && (
                <div className="absolute top-0 left-2 right-2 h-[3px] bg-[#5A5A40] rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

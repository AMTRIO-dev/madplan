/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Home, Tag, Refrigerator, Calendar, ShoppingCart } from "lucide-react";

type ViewType = "home" | "offers" | "pantry" | "mealplan" | "shopping-list";

interface BottomNavProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  pantryCount: number;
  shoppingListCount: number;
}

export default function BottomNav({
  currentView,
  onViewChange,
  pantryCount,
  shoppingListCount
}: BottomNavProps) {
  const navItems = [
    {
      id: "home" as ViewType,
      label: "Forside",
      icon: Home,
    },
    {
      id: "offers" as ViewType,
      label: "Ugens Tilbud",
      icon: Tag,
    },
    {
      id: "pantry" as ViewType,
      label: "Mit Pantry",
      icon: Refrigerator,
      badge: pantryCount > 0 ? pantryCount : undefined,
    },
    {
      id: "mealplan" as ViewType,
      label: "Ugens Plan",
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
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#e5e5df] text-[#8a8a8a] shadow-[0_-4px_16px_rgba(0,0,0,0.04)] z-40 pb-safe">
      <div className="max-w-4xl mx-auto px-1 sm:px-4 flex justify-between items-center h-16 sm:h-20">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`flex-1 flex flex-col items-center justify-center h-full transition-all relative cursor-pointer ${
                isActive
                  ? "text-[#5A5A40] bg-[#fbfbf9] font-bold"
                  : "hover:text-[#5A5A40] hover:bg-[#f5f5f0]/40"
              }`}
              style={{ minHeight: "64px" }}
            >
              <div className="relative flex justify-center items-center">
                <IconComponent
                  className={`h-5.5 w-5.5 sm:h-6 sm:w-6 transition-transform ${
                    isActive ? "scale-110 stroke-[2.2]" : "stroke-[1.6]"
                  }`}
                />
                
                {/* Badge Indicator for counted pages */}
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 bg-[#FF6321] text-white font-bold text-[9px] sm:text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-xs mt-1.5 tracking-wide text-center">
                {item.label}
              </span>
              
              {/* Highlight bar inside button */}
              {isActive && (
                <div className="absolute top-0 left-1 right-1 h-[3px] bg-[#5A5A40] rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

"use client";

import { useState } from "react";

export default function InspectorTabs({
  tabs,
  children,
}: {
  tabs: string[];
  children: React.ReactNode[];
}) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="flex border-b mb-3">
        {tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActive(i)}
            className={`px-3 py-1 text-sm border-b-2
              ${
                active === i
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="mt-4">{children[active]}</div>
    </div>
  );
}

"use client";

export default function LeftPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-r bg-white h-full overflow-y-auto p-3">
      {children}
    </div>
  );
}

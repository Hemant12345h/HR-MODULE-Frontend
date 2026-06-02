"use client";

export default function RightInspectorPanel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="border-l bg-white h-full overflow-y-auto p-4">
      {children}
    </div>
  );
}

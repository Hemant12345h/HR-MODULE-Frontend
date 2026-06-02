export default function PageNotFound() {
  return (
    <div className="w-full h-full bg-[hsl(var(--background))] flex items-center justify-center">
      <div className="bg-white text-red-600 rounded px-6 py-3 text-center">
        Requested page not found
      </div>
    </div>
  );
}

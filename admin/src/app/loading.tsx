import Link from "next/link";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <div className="w-16 h-16 rounded-full bg-muted" />
        <div className="w-32 h-2 bg-muted rounded" />
        <div className="w-48 h-2 bg-muted rounded" />
      </div>
    </div>
  );
}

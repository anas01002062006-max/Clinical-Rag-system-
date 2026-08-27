import { Compass } from "lucide-react";

export function NextAction({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-[rgb(var(--fg-muted))]">
      <Compass className="h-3.5 w-3.5 shrink-0 text-clinical-500" />
      <span>{text}</span>
    </div>
  );
}

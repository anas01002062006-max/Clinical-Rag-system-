import { RefreshCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl2 border border-danger/30 bg-danger-bg px-6 py-8 text-center dark:bg-danger-bgDark">
      <XCircle className="h-6 w-6 text-danger" />
      <div>
        <p className="text-sm font-medium text-danger dark:text-red-300">Something went wrong</p>
        <p className="mt-1 text-xs text-[rgb(var(--fg-muted))]">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCcw className="h-3.5 w-3.5" /> Try again
        </Button>
      )}
    </div>
  );
}

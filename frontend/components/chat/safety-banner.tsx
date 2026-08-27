import { AlertTriangle, ShieldAlert } from "lucide-react";
import type { RetrievalStatus } from "@/lib/types";

export function SafetyBanner({ status }: { status: RetrievalStatus }) {
  if (status === "unsafe") {
    return (
      <div className="flex items-start gap-3 rounded-xl2 border border-danger/30 bg-danger-bg px-4 py-3 dark:bg-danger-bgDark">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
        <p className="text-sm text-danger dark:text-red-300">
          The assistant cannot provide unsupported medical advice for this question.
        </p>
      </div>
    );
  }

  if (status === "unsupported" || status === "partially_supported") {
    return (
      <div className="flex items-start gap-3 rounded-xl2 border border-warn/30 bg-warn-bg px-4 py-3 dark:bg-warn-bgDark">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
        <p className="text-sm text-amber-800 dark:text-amber-300">
          This answer is not fully supported by the retrieved evidence.
        </p>
      </div>
    );
  }

  return null;
}

import { Badge } from "@/components/ui/badge";
import type { Confidence } from "@/lib/types";

const MAP: Record<Confidence, { variant: "high" | "medium" | "low"; dot: string }> = {
  "High Evidence": { variant: "high", dot: "bg-success" },
  "Medium Evidence": { variant: "medium", dot: "bg-warn" },
  "Low Evidence": { variant: "low", dot: "bg-evidence-low" },
};

export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const { variant, dot } = MAP[confidence];
  return (
    <Badge variant={variant}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {confidence}
    </Badge>
  );
}

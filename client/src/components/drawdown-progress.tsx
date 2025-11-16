import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DrawdownProgressProps {
  title: string;
  currentValue: number;
  maxValue: number;
  format?: (value: number) => string;
  warningThreshold?: number;
}

export function DrawdownProgress({
  title,
  currentValue,
  maxValue,
  format = (v) => `$${v.toFixed(2)}`,
  warningThreshold = 0.8,
}: DrawdownProgressProps) {
  const percentage = (currentValue / maxValue) * 100;
  const isWarning = percentage >= warningThreshold * 100;
  const isDanger = percentage >= 95;

  const getProgressColor = () => {
    if (isDanger) return "bg-destructive";
    if (isWarning) return "bg-chart-4";
    return "bg-chart-2";
  };

  return (
    <Card data-testid={`card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between items-baseline">
          <span className="text-2xl font-bold tabular-nums" data-testid={`text-${title.toLowerCase().replace(/\s+/g, '-')}-current`}>
            {format(currentValue)}
          </span>
          <span className="text-sm text-muted-foreground">
            of {format(maxValue)}
          </span>
        </div>
        <div className="space-y-1">
          <Progress
            value={percentage}
            className="h-4"
            indicatorClassName={getProgressColor()}
            data-testid={`progress-${title.toLowerCase().replace(/\s+/g, '-')}`}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{percentage.toFixed(1)}% used</span>
            <span>{(100 - percentage).toFixed(1)}% remaining</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

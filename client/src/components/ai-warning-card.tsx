import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Info, XCircle, X } from "lucide-react";
import { AiWarning } from "@shared/schema";

interface AiWarningCardProps {
  warning: AiWarning;
  onDismiss?: (id: string) => void;
}

export function AiWarningCard({ warning, onDismiss }: AiWarningCardProps) {
  const getSeverityIcon = () => {
    switch (warning.severity) {
      case "critical":
        return <XCircle className="h-5 w-5 text-destructive" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-chart-4" />;
      case "info":
        return <Info className="h-5 w-5 text-chart-1" />;
      default:
        return <Info className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getSeverityColor = () => {
    switch (warning.severity) {
      case "critical":
        return "bg-destructive";
      case "warning":
        return "bg-chart-4";
      case "info":
        return "bg-chart-1";
      default:
        return "bg-muted";
    }
  };

  return (
    <Card className="border-l-4" style={{ borderLeftColor: `hsl(var(--${warning.severity === 'critical' ? 'destructive' : warning.severity === 'warning' ? 'chart-4' : 'chart-1'}))` }} data-testid={`card-warning-${warning.id}`}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div className="flex items-start gap-3">
          {getSeverityIcon()}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">{warning.warningType}</CardTitle>
              <Badge className={`${getSeverityColor()} text-xs`}>
                {warning.severity}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {new Date(warning.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        {onDismiss && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => onDismiss(warning.id)}
            data-testid={`button-dismiss-${warning.id}`}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm" data-testid={`text-warning-message-${warning.id}`}>{warning.message}</p>
        {warning.recommendation && (
          <div className="bg-muted/50 rounded-md p-3">
            <p className="text-sm font-medium mb-1">Recommendation:</p>
            <p className="text-sm text-muted-foreground">{warning.recommendation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Account } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

interface AccountSelectorProps {
  accounts: Account[];
  selectedAccountId: string | null;
  onAccountChange: (accountId: string) => void;
}

export function AccountSelector({
  accounts,
  selectedAccountId,
  onAccountChange,
}: AccountSelectorProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-chart-2";
      case "violated":
        return "bg-destructive";
      case "passed":
        return "bg-chart-1";
      default:
        return "bg-muted";
    }
  };

  return (
    <Select value={selectedAccountId || undefined} onValueChange={onAccountChange}>
      <SelectTrigger className="w-64" data-testid="select-account">
        <SelectValue placeholder="Select an account" />
      </SelectTrigger>
      <SelectContent>
        {accounts.map((account) => (
          <SelectItem key={account.id} value={account.id} data-testid={`option-account-${account.id}`}>
            <div className="flex items-center gap-2 w-full">
              <span className="font-medium">{account.name}</span>
              <span className="text-xs text-muted-foreground">
                ({account.propFirm})
              </span>
              <Badge className={`ml-auto ${getStatusColor(account.status)} text-xs`}>
                {account.status}
              </Badge>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

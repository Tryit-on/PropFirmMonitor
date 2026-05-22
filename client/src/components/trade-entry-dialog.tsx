import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

interface TradeEntryDialogProps {
  accountId: string;
}

export function TradeEntryDialog({ accountId }: TradeEntryDialogProps) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    symbol: "",
    direction: "buy",
    lotSize: "",
    entryPrice: "",
    exitPrice: "",
    stopLoss: "",
    takeProfit: "",
    profitLoss: "",
    status: "open",
  });

  const createTradeMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        accountId,
        symbol: data.symbol,
        direction: data.direction,
        lotSize: data.lotSize,
        entryPrice: data.entryPrice,
        exitPrice: data.exitPrice || null,
        stopLoss: data.stopLoss || null,
        takeProfit: data.takeProfit || null,
        profitLoss: data.profitLoss || null,
        status: data.status,
        closedAt: data.closedAt,
      };
      return await apiRequest("POST", "/api/trades", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: [`/api/metrics/${accountId}`] });
      toast({
        title: "Success",
        description: "Trade recorded successfully",
      });
      setOpen(false);
      setFormData({
        symbol: "",
        direction: "buy",
        lotSize: "",
        entryPrice: "",
        exitPrice: "",
        stopLoss: "",
        takeProfit: "",
        profitLoss: "",
        status: "open",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record trade",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert string inputs to proper types
    const payload = {
      symbol: formData.symbol,
      direction: formData.direction,
      lotSize: formData.lotSize,
      entryPrice: formData.entryPrice,
      exitPrice: formData.exitPrice || null,
      stopLoss: formData.stopLoss || null,
      takeProfit: formData.takeProfit || null,
      profitLoss: formData.profitLoss || null,
      status: formData.status,
      closedAt: formData.status === "closed" ? new Date().toISOString() : null,
    };
    
    createTradeMutation.mutate(payload);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-trade">
          <Plus className="h-4 w-4 mr-2" />
          Add Trade
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Trade</DialogTitle>
          <DialogDescription>
            Manually enter trade details for tracking and analysis
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                placeholder="EURUSD"
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                required
                data-testid="input-trade-symbol"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="direction">Direction</Label>
              <Select
                value={formData.direction}
                onValueChange={(value) => setFormData({ ...formData, direction: value })}
              >
                <SelectTrigger id="direction" data-testid="select-trade-direction">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lotSize">Lot Size</Label>
              <Input
                id="lotSize"
                type="number"
                step="0.01"
                placeholder="0.10"
                value={formData.lotSize}
                onChange={(e) => setFormData({ ...formData, lotSize: e.target.value })}
                required
                data-testid="input-trade-lot-size"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entryPrice">Entry Price</Label>
              <Input
                id="entryPrice"
                type="number"
                step="0.00001"
                placeholder="1.10000"
                value={formData.entryPrice}
                onChange={(e) => setFormData({ ...formData, entryPrice: e.target.value })}
                required
                data-testid="input-trade-entry-price"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stopLoss">Stop Loss (Optional)</Label>
              <Input
                id="stopLoss"
                type="number"
                step="0.00001"
                placeholder="1.09500"
                value={formData.stopLoss}
                onChange={(e) => setFormData({ ...formData, stopLoss: e.target.value })}
                data-testid="input-trade-stop-loss"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="takeProfit">Take Profit (Optional)</Label>
              <Input
                id="takeProfit"
                type="number"
                step="0.00001"
                placeholder="1.11000"
                value={formData.takeProfit}
                onChange={(e) => setFormData({ ...formData, takeProfit: e.target.value })}
                data-testid="input-trade-take-profit"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => setFormData({ ...formData, status: value })}
            >
              <SelectTrigger id="status" data-testid="select-trade-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.status === "closed" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exitPrice">Exit Price</Label>
                <Input
                  id="exitPrice"
                  type="number"
                  step="0.00001"
                  placeholder="1.10500"
                  value={formData.exitPrice}
                  onChange={(e) => setFormData({ ...formData, exitPrice: e.target.value })}
                  required={formData.status === "closed"}
                  data-testid="input-trade-exit-price"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profitLoss">Profit/Loss ($)</Label>
                <Input
                  id="profitLoss"
                  type="number"
                  step="0.01"
                  placeholder="50.00"
                  value={formData.profitLoss}
                  onChange={(e) => setFormData({ ...formData, profitLoss: e.target.value })}
                  required={formData.status === "closed"}
                  data-testid="input-trade-profit-loss"
                />
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={createTradeMutation.isPending}
              data-testid="button-submit-trade"
            >
              {createTradeMutation.isPending ? "Recording..." : "Record Trade"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

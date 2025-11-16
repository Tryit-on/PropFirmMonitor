import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { Calculator, DollarSign, TrendingDown } from "lucide-react";

export default function Calculators() {
  const [maxLossInputs, setMaxLossInputs] = useState({
    accountSize: "",
    riskPercent: "",
  });
  const [maxLossResult, setMaxLossResult] = useState<number | null>(null);

  const [lotSizeInputs, setLotSizeInputs] = useState({
    accountSize: "",
    riskPercent: "",
    stopLossPips: "",
    pipValue: "10",
  });
  const [lotSizeResult, setLotSizeResult] = useState<number | null>(null);

  const [riskRewardInputs, setRiskRewardInputs] = useState({
    entryPrice: "",
    stopLoss: "",
    takeProfit: "",
  });
  const [riskRewardResult, setRiskRewardResult] = useState<number | null>(null);

  const calculateMaxLoss = () => {
    const { accountSize, riskPercent } = maxLossInputs;
    if (accountSize && riskPercent) {
      const result = (parseFloat(accountSize) * parseFloat(riskPercent)) / 100;
      setMaxLossResult(result);
    }
  };

  const calculateLotSize = () => {
    const { accountSize, riskPercent, stopLossPips, pipValue } = lotSizeInputs;
    if (accountSize && riskPercent && stopLossPips && pipValue) {
      const riskAmount = (parseFloat(accountSize) * parseFloat(riskPercent)) / 100;
      const lotSize = riskAmount / (parseFloat(stopLossPips) * parseFloat(pipValue));
      setLotSizeResult(lotSize);
    }
  };

  const calculateRiskReward = () => {
    const { entryPrice, stopLoss, takeProfit } = riskRewardInputs;
    if (entryPrice && stopLoss && takeProfit) {
      const risk = Math.abs(parseFloat(entryPrice) - parseFloat(stopLoss));
      const reward = Math.abs(parseFloat(takeProfit) - parseFloat(entryPrice));
      const ratio = reward / risk;
      setRiskRewardResult(ratio);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Calculator className="h-6 w-6" />
        <h1 className="text-2xl font-semibold">Trading Calculators</h1>
      </div>

      <Tabs defaultValue="max-loss" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="max-loss" data-testid="tab-max-loss">Max Loss</TabsTrigger>
          <TabsTrigger value="lot-size" data-testid="tab-lot-size">Lot Size</TabsTrigger>
          <TabsTrigger value="risk-reward" data-testid="tab-risk-reward">Risk/Reward</TabsTrigger>
        </TabsList>

        <TabsContent value="max-loss" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-max-loss-inputs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5" />
                  Max Loss Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="max-loss-account">Account Size ($)</Label>
                  <Input
                    id="max-loss-account"
                    type="number"
                    placeholder="10000"
                    value={maxLossInputs.accountSize}
                    onChange={(e) =>
                      setMaxLossInputs({ ...maxLossInputs, accountSize: e.target.value })
                    }
                    data-testid="input-max-loss-account"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-loss-risk">Risk Percentage (%)</Label>
                  <Input
                    id="max-loss-risk"
                    type="number"
                    placeholder="1"
                    value={maxLossInputs.riskPercent}
                    onChange={(e) =>
                      setMaxLossInputs({ ...maxLossInputs, riskPercent: e.target.value })
                    }
                    data-testid="input-max-loss-risk"
                  />
                </div>
                <Button onClick={calculateMaxLoss} className="w-full" data-testid="button-calculate-max-loss">
                  Calculate Max Loss
                </Button>
              </CardContent>
            </Card>

            <Card data-testid="card-max-loss-result">
              <CardHeader>
                <CardTitle>Result</CardTitle>
              </CardHeader>
              <CardContent>
                {maxLossResult !== null ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Maximum Loss Per Trade</p>
                    <p className="text-4xl font-bold tabular-nums text-destructive" data-testid="text-max-loss-result">
                      ${maxLossResult.toFixed(2)}
                    </p>
                    <div className="mt-4 p-4 bg-muted/50 rounded-md">
                      <p className="text-xs text-muted-foreground">
                        Based on {maxLossInputs.riskPercent}% risk on a ${maxLossInputs.accountSize} account
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    Enter values and calculate to see results
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="lot-size" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-lot-size-inputs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Lot Size Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="lot-account">Account Size ($)</Label>
                  <Input
                    id="lot-account"
                    type="number"
                    placeholder="10000"
                    value={lotSizeInputs.accountSize}
                    onChange={(e) =>
                      setLotSizeInputs({ ...lotSizeInputs, accountSize: e.target.value })
                    }
                    data-testid="input-lot-account"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lot-risk">Risk Percentage (%)</Label>
                  <Input
                    id="lot-risk"
                    type="number"
                    placeholder="1"
                    value={lotSizeInputs.riskPercent}
                    onChange={(e) =>
                      setLotSizeInputs({ ...lotSizeInputs, riskPercent: e.target.value })
                    }
                    data-testid="input-lot-risk"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stop-loss-pips">Stop Loss (Pips)</Label>
                  <Input
                    id="stop-loss-pips"
                    type="number"
                    placeholder="50"
                    value={lotSizeInputs.stopLossPips}
                    onChange={(e) =>
                      setLotSizeInputs({ ...lotSizeInputs, stopLossPips: e.target.value })
                    }
                    data-testid="input-stop-loss-pips"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pip-value">Pip Value ($)</Label>
                  <Input
                    id="pip-value"
                    type="number"
                    placeholder="10"
                    value={lotSizeInputs.pipValue}
                    onChange={(e) =>
                      setLotSizeInputs({ ...lotSizeInputs, pipValue: e.target.value })
                    }
                    data-testid="input-pip-value"
                  />
                </div>
                <Button onClick={calculateLotSize} className="w-full" data-testid="button-calculate-lot-size">
                  Calculate Lot Size
                </Button>
              </CardContent>
            </Card>

            <Card data-testid="card-lot-size-result">
              <CardHeader>
                <CardTitle>Result</CardTitle>
              </CardHeader>
              <CardContent>
                {lotSizeResult !== null ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Recommended Lot Size</p>
                    <p className="text-4xl font-bold tabular-nums text-chart-1" data-testid="text-lot-size-result">
                      {lotSizeResult.toFixed(2)}
                    </p>
                    <div className="mt-4 p-4 bg-muted/50 rounded-md space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Risk: ${((parseFloat(lotSizeInputs.accountSize) * parseFloat(lotSizeInputs.riskPercent)) / 100).toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Stop Loss: {lotSizeInputs.stopLossPips} pips
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    Enter values and calculate to see results
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="risk-reward" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card data-testid="card-risk-reward-inputs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5" />
                  Risk/Reward Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="entry-price">Entry Price</Label>
                  <Input
                    id="entry-price"
                    type="number"
                    step="0.00001"
                    placeholder="1.10000"
                    value={riskRewardInputs.entryPrice}
                    onChange={(e) =>
                      setRiskRewardInputs({ ...riskRewardInputs, entryPrice: e.target.value })
                    }
                    data-testid="input-entry-price"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stop-loss">Stop Loss</Label>
                  <Input
                    id="stop-loss"
                    type="number"
                    step="0.00001"
                    placeholder="1.09500"
                    value={riskRewardInputs.stopLoss}
                    onChange={(e) =>
                      setRiskRewardInputs({ ...riskRewardInputs, stopLoss: e.target.value })
                    }
                    data-testid="input-stop-loss"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="take-profit">Take Profit</Label>
                  <Input
                    id="take-profit"
                    type="number"
                    step="0.00001"
                    placeholder="1.11000"
                    value={riskRewardInputs.takeProfit}
                    onChange={(e) =>
                      setRiskRewardInputs({ ...riskRewardInputs, takeProfit: e.target.value })
                    }
                    data-testid="input-take-profit"
                  />
                </div>
                <Button onClick={calculateRiskReward} className="w-full" data-testid="button-calculate-risk-reward">
                  Calculate Risk/Reward
                </Button>
              </CardContent>
            </Card>

            <Card data-testid="card-risk-reward-result">
              <CardHeader>
                <CardTitle>Result</CardTitle>
              </CardHeader>
              <CardContent>
                {riskRewardResult !== null ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Risk/Reward Ratio</p>
                    <p className={`text-4xl font-bold tabular-nums ${riskRewardResult >= 2 ? 'text-chart-2' : riskRewardResult >= 1 ? 'text-chart-4' : 'text-destructive'}`} data-testid="text-risk-reward-result">
                      1:{riskRewardResult.toFixed(2)}
                    </p>
                    <div className="mt-4 p-4 bg-muted/50 rounded-md">
                      <p className="text-xs text-muted-foreground">
                        {riskRewardResult >= 2
                          ? "Excellent risk/reward ratio"
                          : riskRewardResult >= 1
                          ? "Acceptable risk/reward ratio"
                          : "Poor risk/reward ratio - consider adjusting"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    Enter values and calculate to see results
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

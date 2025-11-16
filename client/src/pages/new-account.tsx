import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAccountSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const propFirms = [
  "FTMO",
  "The5ers",
  "TopStep",
  "MyForexFunds",
  "FundedNext",
  "E8 Funding",
  "BluFX",
  "Other",
];

const formSchema = insertAccountSchema.extend({
  initialBalance: z.string().min(1, "Initial balance is required"),
  currentBalance: z.string().min(1, "Current balance is required"),
  maxDailyLoss: z.string().min(1, "Max daily loss is required"),
  maxTotalDrawdown: z.string().min(1, "Max total drawdown is required"),
  profitTarget: z.string().optional(),
  phase: z.string().optional(),
  daysRemaining: z.string().optional(),
});

export default function NewAccount() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      propFirm: "",
      accountType: "evaluation",
      initialBalance: "",
      currentBalance: "",
      maxDailyLoss: "",
      maxTotalDrawdown: "",
      profitTarget: "",
      status: "active",
      phase: "1",
      daysRemaining: "",
    },
  });

  const createAccountMutation = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const payload = {
        name: data.name,
        propFirm: data.propFirm,
        accountType: data.accountType,
        status: data.status,
        initialBalance: data.initialBalance,
        currentBalance: data.currentBalance,
        maxDailyLoss: data.maxDailyLoss,
        maxTotalDrawdown: data.maxTotalDrawdown,
        profitTarget: data.profitTarget && data.profitTarget !== "" ? data.profitTarget : null,
        phase: data.phase && data.phase !== "" ? parseInt(data.phase) : null,
        daysRemaining: data.daysRemaining && data.daysRemaining !== "" ? parseInt(data.daysRemaining) : null,
      };
      return await apiRequest("POST", "/api/accounts", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      toast({
        title: "Success",
        description: "Account created successfully",
      });
      setLocation("/accounts");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create account",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createAccountMutation.mutate(data);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Create New Account</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Add a new prop firm trading account to monitor
        </p>
      </div>

      <Card className="max-w-2xl" data-testid="card-new-account-form">
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
          <CardDescription>
            Enter the details of your prop firm trading account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My FTMO Challenge" {...field} data-testid="input-account-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="propFirm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prop Firm</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-prop-firm">
                          <SelectValue placeholder="Select prop firm" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {propFirms.map((firm) => (
                          <SelectItem key={firm} value={firm}>
                            {firm}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="accountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-account-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="evaluation">Evaluation</SelectItem>
                        <SelectItem value="funded">Funded</SelectItem>
                        <SelectItem value="demo">Demo</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="initialBalance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Initial Balance ($)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="10000" {...field} data-testid="input-initial-balance" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="currentBalance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Balance ($)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="10000" {...field} data-testid="input-current-balance" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="maxDailyLoss"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Daily Loss ($)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="500" {...field} data-testid="input-max-daily-loss" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maxTotalDrawdown"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Total Drawdown ($)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="1000" {...field} data-testid="input-max-total-drawdown" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="profitTarget"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profit Target ($) (Optional)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="800" {...field} data-testid="input-profit-target" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phase"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phase (Optional)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="1" {...field} data-testid="input-phase" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="daysRemaining"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Days Remaining (Optional)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="30" {...field} data-testid="input-days-remaining" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/accounts")}
                  className="flex-1"
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={createAccountMutation.isPending}
                  data-testid="button-submit-account"
                >
                  {createAccountMutation.isPending ? "Creating..." : "Create Account"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

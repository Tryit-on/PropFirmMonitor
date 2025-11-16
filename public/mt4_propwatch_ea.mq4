//+------------------------------------------------------------------+
//|                                          PropWatch Trade Sync EA |
//|                                          https://propwatch.app    |
//+------------------------------------------------------------------+
#property copyright "PropWatch"
#property link      "https://propwatch.app"
#property version   "1.00"
#property strict

// Input parameters
input string WebhookURL = "";  // Your PropWatch webhook URL (from settings)
input int MagicNumber = 123456;  // EA Magic Number
input bool SyncOpenTrades = true;  // Sync when trade opens
input bool SyncCloseTrades = true;  // Sync when trade closes

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit()
{
   if(WebhookURL == "")
   {
      Alert("PropWatch ERROR: Webhook URL not set! Please set your webhook URL in EA settings.");
      return(INIT_FAILED);
   }
   
   Print("PropWatch Trade Sync EA initialized successfully");
   Print("Webhook URL: ", WebhookURL);
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert tick function                                             |
//+------------------------------------------------------------------+
void OnTick()
{
   // Monitor all trades for changes
   for(int i = 0; i < OrdersTotal(); i++)
   {
      if(OrderSelect(i, SELECT_BY_POS, MODE_TRADES))
      {
         if(OrderMagicNumber() == MagicNumber || MagicNumber == 0)
         {
            // Check if this is a new trade (just opened)
            if(SyncOpenTrades && TimeCurrent() - OrderOpenTime() < 10)
            {
               SendTradeToWebhook(false);
            }
         }
      }
   }
   
   // Check closed trades in history
   if(SyncCloseTrades)
   {
      for(int i = OrdersHistoryTotal() - 1; i >= 0; i--)
      {
        if(OrderSelect(i, SELECT_BY_POS, MODE_HISTORY))
         {
            if(OrderMagicNumber() == MagicNumber || MagicNumber == 0)
            {
               // Check if this trade closed recently (within last 10 seconds)
               if(TimeCurrent() - OrderCloseTime() < 10)
               {
                  SendTradeToWebhook(true);
               }
            }
         }
      }
   }
}

//+------------------------------------------------------------------+
//| Send trade data to PropWatch webhook                             |
//+------------------------------------------------------------------+
void SendTradeToWebhook(bool isClosed)
{
   string symbol = OrderSymbol();
   string direction = (OrderType() == OP_BUY || OrderType() == OP_BUYLIMIT || OrderType() == OP_BUYSTOP) ? "buy" : "sell";
   double lotSize = OrderLots();
   double entryPrice = OrderOpenPrice();
   double exitPrice = isClosed ? OrderClosePrice() : 0;
   double stopLoss = OrderStopLoss();
   double takeProfit = OrderTakeProfit();
   double profitLoss = isClosed ? OrderProfit() + OrderSwap() + OrderCommission() : 0;
   string status = isClosed ? "closed" : "open";
   datetime openedAt = OrderOpenTime();
   datetime closedAt = isClosed ? OrderCloseTime() : 0;
   
   // Build JSON payload
   string json = "{";
   json += "\"symbol\":\"" + symbol + "\",";
   json += "\"direction\":\"" + direction + "\",";
   json += "\"lotSize\":" + DoubleToString(lotSize, 2) + ",";
   json += "\"entryPrice\":" + DoubleToString(entryPrice, 5) + ",";
   if(exitPrice > 0) json += "\"exitPrice\":" + DoubleToString(exitPrice, 5) + ",";
   if(stopLoss > 0) json += "\"stopLoss\":" + DoubleToString(stopLoss, 5) + ",";
   if(takeProfit > 0) json += "\"takeProfit\":" + DoubleToString(takeProfit, 5) + ",";
   if(isClosed) json += "\"profitLoss\":" + DoubleToString(profitLoss, 2) + ",";
   json += "\"status\":\"" + status + "\",";
   json += "\"openedAt\":\"" + TimeToString(openedAt, TIME_DATE|TIME_SECONDS) + "\"";
   if(isClosed) json += ",\"closedAt\":\"" + TimeToString(closedAt, TIME_DATE|TIME_SECONDS) + "\"";
   json += "}";
   
   // Send POST request to webhook
   string headers = "Content-Type: application/json\r\n";
   char post[], result[];
   StringToCharArray(json, post, 0, StringLen(json));
   
   int res = WebRequest("POST", WebhookURL, headers, 5000, post, result, headers);
   
   if(res == -1)
   {
      int errorCode = GetLastError();
      Print("PropWatch ERROR: Failed to send trade. Error: ", errorCode);
      Print("Make sure ", WebhookURL, " is added to allowed URLs in MT4 Tools > Options > Expert Advisors");
   }
   else
   {
      string response = CharArrayToString(result);
      Print("PropWatch: Trade synced successfully. ", status == "closed" ? "Closed trade" : "New trade", " - ", symbol);
   }
}

//+------------------------------------------------------------------+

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
input ulong MagicNumber = 123456;  // EA Magic Number (0 = all trades)
input bool SyncOpenTrades = true;  // Sync when trade opens
input bool SyncCloseTrades = true;  // Sync when trade closes

// Track synced positions
datetime lastSyncTime = 0;
string syncedTickets[];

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
   
   Print("PropWatch Trade Sync EA (MT5) initialized successfully");
   Print("Webhook URL: ", WebhookURL);
   
   // Allow WebRequest
   if(!TerminalInfoInteger(TERMINAL_DLLS_ALLOWED))
   {
      Alert("PropWatch: Please allow DLL imports in Tools > Options > Expert Advisors");
   }
   
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                                 |
//+------------------------------------------------------------------+
void OnDeinit(const int reason)
{
   Print("PropWatch Trade Sync EA stopped. Reason: ", reason);
}

//+------------------------------------------------------------------+
//| Expert tick function                                             |
//+------------------------------------------------------------------+
void OnTick()
{
   // Check open positions
   if(SyncOpenTrades)
   {
      for(int i = PositionsTotal() - 1; i >= 0; i--)
      {
         ulong ticket = PositionGetTicket(i);
         if(ticket > 0)
         {
            if(PositionSelectByTicket(ticket))
            {
               ulong posMagic = PositionGetInteger(POSITION_MAGIC);
               if(MagicNumber == 0 || posMagic == MagicNumber)
               {
                  datetime openTime = (datetime)PositionGetInteger(POSITION_TIME);
                  // Sync if opened within last 10 seconds
                  if(TimeCurrent() - openTime < 10)
                  {
                     if(!IsTicketSynced(IntegerToString(ticket)))
                     {
                        SendPositionToWebhook(ticket, false);
                        AddSyncedTicket(IntegerToString(ticket));
                     }
                  }
               }
            }
         }
      }
   }
   
   // Check closed trades in history
   if(SyncCloseTrades)
   {
      datetime fromDate = TimeCurrent() - 60; // Last 60 seconds
      HistorySelect(fromDate, TimeCurrent());
      
      for(int i = HistoryDealsTotal() - 1; i >= 0; i--)
      {
         ulong dealTicket = HistoryDealGetTicket(i);
         if(dealTicket > 0)
         {
            ENUM_DEAL_ENTRY entry = (ENUM_DEAL_ENTRY)HistoryDealGetInteger(dealTicket, DEAL_ENTRY);
            if(entry == DEAL_ENTRY_OUT || entry == DEAL_ENTRY_INOUT)
            {
               ulong dealMagic = HistoryDealGetInteger(dealTicket, DEAL_MAGIC);
               if(MagicNumber == 0 || dealMagic == MagicNumber)
               {
                  datetime dealTime = (datetime)HistoryDealGetInteger(dealTicket, DEAL_TIME);
                  if(TimeCurrent() - dealTime < 15)
                  {
                     string closeKey = "close_" + IntegerToString(dealTicket);
                     if(!IsTicketSynced(closeKey))
                     {
                        SendDealToWebhook(dealTicket);
                        AddSyncedTicket(closeKey);
                     }
                  }
               }
            }
         }
      }
   }
}

//+------------------------------------------------------------------+
//| Check if ticket already synced                                   |
//+------------------------------------------------------------------+
bool IsTicketSynced(string ticket)
{
   for(int i = 0; i < ArraySize(syncedTickets); i++)
   {
      if(syncedTickets[i] == ticket)
         return true;
   }
   return false;
}

//+------------------------------------------------------------------+
//| Add ticket to synced list                                        |
//+------------------------------------------------------------------+
void AddSyncedTicket(string ticket)
{
   int size = ArraySize(syncedTickets);
   ArrayResize(syncedTickets, size + 1);
   syncedTickets[size] = ticket;
   
   // Keep only last 100 tickets to prevent memory issues
   if(size > 100)
   {
      for(int i = 0; i < size - 50; i++)
      {
         syncedTickets[i] = syncedTickets[i + 50];
      }
      ArrayResize(syncedTickets, 50);
   }
}

//+------------------------------------------------------------------+
//| Send open position to webhook                                    |
//+------------------------------------------------------------------+
void SendPositionToWebhook(ulong ticket, bool isClosed)
{
   if(!PositionSelectByTicket(ticket))
      return;
      
   string symbol = PositionGetString(POSITION_SYMBOL);
   ENUM_POSITION_TYPE posType = (ENUM_POSITION_TYPE)PositionGetInteger(POSITION_TYPE);
   string direction = (posType == POSITION_TYPE_BUY) ? "buy" : "sell";
   double lotSize = PositionGetDouble(POSITION_VOLUME);
   double entryPrice = PositionGetDouble(POSITION_PRICE_OPEN);
   double stopLoss = PositionGetDouble(POSITION_SL);
   double takeProfit = PositionGetDouble(POSITION_TP);
   double profit = PositionGetDouble(POSITION_PROFIT) + PositionGetDouble(POSITION_SWAP);
   datetime openTime = (datetime)PositionGetInteger(POSITION_TIME);
   
   // Build JSON payload
   string json = "{";
   json += "\"symbol\":\"" + symbol + "\",";
   json += "\"direction\":\"" + direction + "\",";
   json += "\"lotSize\":" + DoubleToString(lotSize, 2) + ",";
   json += "\"entryPrice\":" + DoubleToString(entryPrice, 5) + ",";
   if(stopLoss > 0) json += "\"stopLoss\":" + DoubleToString(stopLoss, 5) + ",";
   if(takeProfit > 0) json += "\"takeProfit\":" + DoubleToString(takeProfit, 5) + ",";
   json += "\"status\":\"open\",";
   json += "\"openedAt\":\"" + TimeToString(openTime, TIME_DATE|TIME_SECONDS) + "\"";
   json += "}";
   
   SendWebhookRequest(json, "open position");
}

//+------------------------------------------------------------------+
//| Send closed deal to webhook                                      |
//+------------------------------------------------------------------+
void SendDealToWebhook(ulong dealTicket)
{
   string symbol = HistoryDealGetString(dealTicket, DEAL_SYMBOL);
   ENUM_DEAL_TYPE dealType = (ENUM_DEAL_TYPE)HistoryDealGetInteger(dealTicket, DEAL_TYPE);
   string direction = (dealType == DEAL_TYPE_BUY) ? "sell" : "buy"; // Exit is opposite
   double lotSize = HistoryDealGetDouble(dealTicket, DEAL_VOLUME);
   double exitPrice = HistoryDealGetDouble(dealTicket, DEAL_PRICE);
   double profit = HistoryDealGetDouble(dealTicket, DEAL_PROFIT) + 
                   HistoryDealGetDouble(dealTicket, DEAL_SWAP) +
                   HistoryDealGetDouble(dealTicket, DEAL_COMMISSION);
   datetime dealTime = (datetime)HistoryDealGetInteger(dealTicket, DEAL_TIME);
   
   // Get position ticket for entry info
   ulong posTicket = HistoryDealGetInteger(dealTicket, DEAL_POSITION_ID);
   double entryPrice = 0;
   datetime openTime = dealTime;
   
   // Try to find entry deal
   HistorySelectByPosition(posTicket);
   for(int i = 0; i < HistoryDealsTotal(); i++)
   {
      ulong histTicket = HistoryDealGetTicket(i);
      ENUM_DEAL_ENTRY entry = (ENUM_DEAL_ENTRY)HistoryDealGetInteger(histTicket, DEAL_ENTRY);
      if(entry == DEAL_ENTRY_IN)
      {
         entryPrice = HistoryDealGetDouble(histTicket, DEAL_PRICE);
         openTime = (datetime)HistoryDealGetInteger(histTicket, DEAL_TIME);
         break;
      }
   }
   
   // Build JSON payload
   string json = "{";
   json += "\"symbol\":\"" + symbol + "\",";
   json += "\"direction\":\"" + direction + "\",";
   json += "\"lotSize\":" + DoubleToString(lotSize, 2) + ",";
   json += "\"entryPrice\":" + DoubleToString(entryPrice > 0 ? entryPrice : exitPrice, 5) + ",";
   json += "\"exitPrice\":" + DoubleToString(exitPrice, 5) + ",";
   json += "\"profitLoss\":" + DoubleToString(profit, 2) + ",";
   json += "\"status\":\"closed\",";
   json += "\"openedAt\":\"" + TimeToString(openTime, TIME_DATE|TIME_SECONDS) + "\",";
   json += "\"closedAt\":\"" + TimeToString(dealTime, TIME_DATE|TIME_SECONDS) + "\"";
   json += "}";
   
   SendWebhookRequest(json, "closed trade");
}

//+------------------------------------------------------------------+
//| Send HTTP request to webhook                                     |
//+------------------------------------------------------------------+
void SendWebhookRequest(string json, string tradeType)
{
   string headers = "Content-Type: application/json\r\n";
   char post[], result[];
   string resultHeaders;
   
   StringToCharArray(json, post, 0, StringLen(json));
   
   int res = WebRequest("POST", WebhookURL, headers, 5000, post, result, resultHeaders);
   
   if(res == -1)
   {
      int errorCode = GetLastError();
      Print("PropWatch ERROR: Failed to send ", tradeType, ". Error: ", errorCode);
      Print("Make sure ", WebhookURL, " is added to allowed URLs in Tools > Options > Expert Advisors");
   }
   else if(res == 200 || res == 201)
   {
      Print("PropWatch: Successfully synced ", tradeType);
   }
   else
   {
      string response = CharArrayToString(result);
      Print("PropWatch: Webhook returned status ", res, ": ", response);
   }
}

//+------------------------------------------------------------------+
//| Trade event handler                                              |
//+------------------------------------------------------------------+
void OnTrade()
{
   // Called when trade events occur - can be used for immediate sync
   // Currently using OnTick for consistency
}

//+------------------------------------------------------------------+

import { WhatsAppService } from '../services/whatsappService';

// Initialize WhatsApp Service
const whatsappService = new WhatsAppService();

/**
 * Interface signatures matching standard Express Request/Response
 * to ensure strict type compliance during compilation.
 */
export interface WebhookRequest {
  body: {
    MessageSid?: string;
    MessageStatus?: string;
    ErrorCode?: string;
    ErrorMessage?: string;
    From?: string;
    To?: string;
    Body?: string;
    SmsStatus?: string;
  };
  query?: any;
}

export interface WebhookResponse {
  status(statusCode: number): WebhookResponse;
  send(body: string): void;
  json(body: any): void;
}

/**
 * 1. Status Callback Webhook Handler
 * Route: POST /api/v1/whatsapp/webhook/status
 * Exposes a webhook endpoint for Twilio to send real-time delivery status updates.
 */
export const handleStatusCallback = async (
  req: WebhookRequest,
  res: WebhookResponse
): Promise<void> => {
  const { MessageSid, MessageStatus, ErrorCode, ErrorMessage, To, From } = req.body;

  if (!MessageSid) {
    res.status(400).json({ success: false, error: "Missing MessageSid in request body." });
    return;
  }

  // Log status change
  console.log(`[Twilio Status Webhook] Message ID: ${MessageSid}`);
  console.log(`- Status: ${MessageStatus}`);
  console.log(`- From: ${From} -> To: ${To}`);
  
  if (ErrorCode) {
    console.error(`- Delivery Failure Code: ${ErrorCode}. Error Message: ${ErrorMessage}`);
  }

  // Respond to Twilio with 200 OK to prevent message retries
  res.status(200).send('<Response></Response>');
};

/**
 * 2. Incoming Messages Webhook Handler
 * Route: POST /api/v1/whatsapp/webhook/incoming
 * Triggered when a user replies to the Twilio WhatsApp Sandbox number.
 */
export const handleIncomingMessage = async (
  req: WebhookRequest,
  res: WebhookResponse
): Promise<void> => {
  const { MessageSid, From, Body, To } = req.body;

  if (!MessageSid || !From || !Body) {
    res.status(400).json({ success: false, error: "Missing required webhook parameters." });
    return;
  }

  console.log(`[Twilio Incoming Webhook] Message ID: ${MessageSid}`);
  console.log(`- User: ${From}`);
  console.log(`- Body: "${Body}"`);
  console.log(`- To (Sandbox): ${To}`);

  // In a production system, we would:
  // 1. Resolve 'From' to a customer profile in the database.
  // 2. Feed the incoming message to a support chatbot or router.
  // 3. Save the conversation log to the database.

  // Twilio Sandbox requires a TwiML response. We send a quick acknowledgment.
  const twimlResponse = 
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<Response>` +
      `<Message>🤖 Hello from Thangam Support! We've received your query: "${Body}". An agent will respond shortly if required.</Message>` +
    `</Response>`;

  res.status(200).send(twimlResponse);
};

/**
 * 3. Developer Testing Endpoint
 * Route: POST /api/v1/whatsapp/test-send
 */
export const handleTestSend = async (
  req: any,
  res: WebhookResponse
): Promise<void> => {
  const { to, type, customerName, orderId, total, estDelivery, address, dealTitle, discount, coupon } = req.body;

  if (!to || !type) {
    res.status(400).json({ success: false, error: "Parameters 'to' and 'type' are required." });
    return;
  }

  let result;
  try {
    switch (type) {
      case 'order_placed':
        result = await whatsappService.sendOrderPlaced(
          to, 
          customerName || 'Valued Customer', 
          orderId || 'TX1001', 
          total ? parseFloat(total) : 550.00, 
          estDelivery || '15 Minutes'
        );
        break;
      case 'order_delivered':
        result = await whatsappService.sendOrderDelivered(
          to, 
          orderId || 'TX1001', 
          address || '12, South Mada Street, Mylapore, Chennai'
        );
        break;
      case 'deals':
        result = await whatsappService.sendMarketingDeals(
          to, 
          dealTitle || 'Chennai Fresh Mango Festival', 
          discount ? parseInt(discount) : 20, 
          coupon || 'MANGO20'
        );
        break;
      default:
        res.status(400).json({ success: false, error: `Invalid message type: ${type}` });
        return;
    }

    if (result.success) {
      res.status(200).json({ success: true, messageSid: result.messageSid });
    } else {
      res.status(500).json({ success: false, error: result.error });
    }
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * Route Registration Helper for integration into the main server.
 */
export const registerWhatsAppRoutes = (expressApp: any): void => {
  expressApp.post('/api/v1/whatsapp/webhook/status', handleStatusCallback as any);
  expressApp.post('/api/v1/whatsapp/webhook/incoming', handleIncomingMessage as any);
  expressApp.post('/api/v1/whatsapp/test-send', handleTestSend as any);
};

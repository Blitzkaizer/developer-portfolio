import dotenv from 'dotenv';
import twilio from 'twilio';

// Load environment variables
dotenv.config();

export interface WhatsAppMessageResult {
  success: boolean;
  messageSid?: string;
  error?: string;
}

export class WhatsAppService {
  private client: twilio.Twilio;
  private fromNumber: string;

  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const sandboxNumber = process.env.TWILIO_SANDBOX_NUMBER || 'whatsapp:+14155238886';

    if (!accountSid || !authToken) {
      console.warn(
        "WARNING: Twilio credentials (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN) are missing from environment variables. WhatsApp messages will be logged to console in mock mode."
      );
    }

    // Initialize Twilio client. If credentials are empty, it will fall back to mock logging.
    this.client = twilio(accountSid || 'ACmock', authToken || 'mock_token');
    this.fromNumber = sandboxNumber;
  }

  /**
   * Helper to format a phone number for Twilio WhatsApp compatibility.
   * Ensures the number is prefixed with 'whatsapp:+' followed by the country code.
   * e.g., '9876543210' -> 'whatsapp:+919876543210'
   */
  private formatWhatsAppNumber(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    
    if (phone.startsWith('whatsapp:')) {
      return phone;
    }
    
    if (phone.startsWith('+')) {
      return `whatsapp:${phone}`;
    }

    // Fallback: If 10 digits, default to India's country code (+91)
    if (cleaned.length === 10) {
      return `whatsapp:+91${cleaned}`;
    }

    return `whatsapp:+${cleaned}`;
  }

  /**
   * Core sender method. Integrates Twilio API or logs mock status in dev/sandbox configurations.
   */
  private async sendMessage(to: string, body: string, messageType: string): Promise<WhatsAppMessageResult> {
    const formattedTo = this.formatWhatsAppNumber(to);
    const isMockMode = !process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN;

    console.log(`[WhatsAppService] Preparing to send ${messageType} to ${formattedTo}...`);

    if (isMockMode) {
      console.log(`[MOCK WHATSAPP] From: ${this.fromNumber} -> To: ${formattedTo}`);
      console.log(`[MOCK BODY]:\n${body}`);
      return {
        success: true,
        messageSid: `SMmock_${Math.random().toString(36).substring(7)}`
      };
    }

    try {
      const message = await this.client.messages.create({
        from: this.fromNumber,
        to: formattedTo,
        body: body
      });

      console.log(`[WhatsAppService] Message successfully sent. Twilio SID: ${message.sid}`);
      return {
        success: true,
        messageSid: message.sid
      };
    } catch (error: any) {
      console.error(`[WhatsAppService] Failed to send message to ${formattedTo}:`, error);
      return {
        success: false,
        error: error.message || 'Unknown Twilio SDK Error'
      };
    }
  }

  /**
   * SCENARIO 1: Order Placed Notification
   * Dynamic variables: Customer Name, Order ID, Order Total, Estimated Delivery
   * CTA: deep-link redirecting users to order details
   */
  public async sendOrderPlaced(
    to: string,
    customerName: string,
    orderId: string,
    orderTotal: number,
    estDelivery: string
  ): Promise<WhatsAppMessageResult> {
    const body = `🛍️ *Order Confirmed!*\n\n` +
                 `Hi ${customerName},\n\n` +
                 `Thank you for shopping at Thangam Stores! Your order has been successfully placed.\n\n` +
                 `📦 *Order Details:*\n` +
                 `• *Order ID:* #${orderId}\n` +
                 `• *Total Amount:* ₹${orderTotal.toFixed(2)}\n` +
                 `• *Estimated Delivery:* ${estDelivery}\n\n` +
                 `🚀 Our delivery partner is already packing your items.\n\n` +
                 `To track your delivery or view your order details, tap the link below:\n` +
                 `thangam://app/view-cart?order_id=${orderId}`;

    return this.sendMessage(to, body, 'order_placed');
  }

  /**
   * SCENARIO 2: Order Delivered Notification
   * Dynamic variables: Order ID, Delivery Address
   */
  public async sendOrderDelivered(
    to: string,
    orderId: string,
    address: string
  ): Promise<WhatsAppMessageResult> {
    const body = `🎉 *Order Delivered!*\n\n` +
                 `Your Thangam order *#${orderId}* has been successfully delivered to:\n` +
                 `📍 ${address}\n\n` +
                 `We hope you love your fresh essentials!\n\n` +
                 `If you have any questions or feedback, reply directly to this chat or contact our customer support team in the app.`;

    return this.sendMessage(to, body, 'order_delivered');
  }

  /**
   * SCENARIO 3: Promotional Deals & Marketing Campaign
   * Dynamic variables: Deal Title, Discount Percentage, Coupon Code
   */
  public async sendMarketingDeals(
    to: string,
    dealTitle: string,
    discountPercentage: number,
    couponCode: string
  ): Promise<WhatsAppMessageResult> {
    const body = `🔥 *Exclusive Deals for You!*\n\n` +
                 `Looking for the best savings? We've got you covered!\n\n` +
                 `🎁 *${dealTitle}*\n` +
                 `Get flat *${discountPercentage}% OFF* on your next purchase!\n\n` +
                 `Use Coupon Code: *${couponCode}* at checkout.\n\n` +
                 `Tap to open the app and grab the deals now:\n` +
                 `thangam://app/deals`;

    return this.sendMessage(to, body, 'deals_marketing');
  }
}

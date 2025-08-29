// Types for TemboPlus API
export interface TemboCollectionRequest {
  channel: string;
  msisdn: string;
  amount: number;
  transactionRef?: string;
  narration: string;
  callbackUrl: string;
  transactionDate?: string;
}

export interface TemboWalletToMobileRequest {
  countryCode: string;
  accountNo: string;
  serviceCode: string;
  amount: number;
  msisdn: string;
  narration: string;
  currencyCode: string;
  recipientNames: string;
  callbackUrl: string;
  transactionDate?: string;
  transactionRef?: string;
}

export interface TemboResponse {
  status: number;
  response: any;
}

// Types for Briq SMS API
export interface BriqOTPRequest {
  otp_length: number;
  minutes_to_expire: number;
  delivery_method: string;
  phone_number: string;
  sender_id: string;
  app_key: string;
  message_template: string;
}

// Types for Ghala Webhook
export interface GhalaWebhookPayload {
  event: string;
  data: {
    customer: {
      name: string;
      email?: string;
      phone: string;
    };
    amount: number;
    payment_number: string;
    transaction_id: string;
    order_id: number;
    extras: {
      delivery_address?: string;
      extras: {
        start?: string;
        additional_cost?: string;
        discount_criteria?: string;
        promo_discount_amount?: string;
        delivery_description?: string;
        paybill_number?: string;
      };
    };
    pickup_point?: string;
    products: Array<{
      id: number;
      name: string;
      quantity: number;
      price: number;
      link?: string;
      discount_amount: number;
    }>;
  };
}

// Invisible Payment Types
export interface PaymentTrigger {
  type: 'location' | 'time' | 'usage' | 'manual';
  conditions: any;
  amount: number;
  description: string;
}

export interface UserPaymentProfile {
  userId: string;
  phoneNumber: string;
  preferredChannel: string;
  autoPayEnabled: boolean;
  maxAutoAmount: number;
  paymentTriggers: PaymentTrigger[];
}

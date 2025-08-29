import { v4 as uuidv4 } from 'uuid';
import { TemboCollectionRequest, TemboWalletToMobileRequest, TemboResponse } from '@/types/payments';

const TEMBO_BASE_URL = process.env.TEMBO_BASE_URL!;
const TEMBO_ACCOUNT_ID = process.env.TEMBO_ACCOUNT_ID!;
const TEMBO_SECRET_KEY = process.env.TEMBO_SECRET_KEY!;

class TemboAPIService {
  private getHeaders() {
    return {
      'content-type': 'application/json',
      'x-account-id': TEMBO_ACCOUNT_ID,
      'x-secret-key': TEMBO_SECRET_KEY,
      'x-request-id': uuidv4(),
    };
  }

  private getCurrentTransactionDate(): string {
    return new Date().toISOString().replace('T', ' ').substring(0, 19);
  }

  async collectFromMobileMoney(data: TemboCollectionRequest): Promise<TemboResponse> {
    const url = `${TEMBO_BASE_URL}/collection`;
    
    const payload = {
      ...data,
      transactionDate: this.getCurrentTransactionDate(),
      transactionRef: data.transactionRef || uuidv4(),
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      return {
        status: response.status,
        response: result,
      };
    } catch (error) {
      console.error('TemboPlus collection error:', error);
      throw new Error('Failed to process mobile money collection');
    }
  }

  async sendWalletToMobile(data: TemboWalletToMobileRequest): Promise<TemboResponse> {
    const url = `${TEMBO_BASE_URL}/payment/wallet-to-mobile`;
    
    const payload = {
      ...data,
      transactionDate: this.getCurrentTransactionDate(),
      transactionRef: data.transactionRef || uuidv4(),
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      return {
        status: response.status,
        response: result,
      };
    } catch (error) {
      console.error('TemboPlus wallet-to-mobile error:', error);
      throw new Error('Failed to process wallet-to-mobile transfer');
    }
  }

  // Invisible payment wrapper - automatically triggers payment based on conditions
  async triggerInvisiblePayment(
    phoneNumber: string,
    amount: number,
    channel: string,
    description: string,
    callbackUrl: string
  ): Promise<TemboResponse> {
    const paymentRequest: TemboCollectionRequest = {
      channel,
      msisdn: phoneNumber,
      amount,
      narration: `Invisible Payment: ${description}`,
      callbackUrl,
    };

    return this.collectFromMobileMoney(paymentRequest);
  }
}

export const temboAPI = new TemboAPIService();

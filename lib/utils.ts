import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Mobile money provider detection
export function detectProvider(phoneNumber: string): string {
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  
  // Tanzania numbers
  if (cleanNumber.startsWith('255')) {
    if (cleanNumber.startsWith('25567') || cleanNumber.startsWith('25565')) return 'tigo';
    if (cleanNumber.startsWith('25575') || cleanNumber.startsWith('25576')) return 'vodacom';
    if (cleanNumber.startsWith('25568') || cleanNumber.startsWith('25569')) return 'airtel';
  }
  
  // Kenya numbers
  if (cleanNumber.startsWith('254')) {
    if (cleanNumber.startsWith('2547')) return 'safaricom'; // M-Pesa
    if (cleanNumber.startsWith('2541')) return 'airtel';
  }
  
  return 'unknown';
}

export function getProviderChannel(provider: string, country: string = 'TZ'): string {
  const channels: Record<string, string> = {
    'tigo': 'TZ-TIGO-C2B',
    'vodacom': 'TZ-VODACOM-C2B', 
    'airtel': 'TZ-AIRTEL-C2B',
    'safaricom': 'KE-SAFARICOM-C2B'
  };
  
  return channels[provider] || 'TZ-TIGO-C2B';
}

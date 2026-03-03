import apiClient from './apiConfig';

export interface BankAccount {
    id: number;
    bankId: string;
    bankName: string;
    accountNo: string;
    accountName: string;
    isActive: boolean;
    template: 'compact' | 'qr_only' | 'print';
}

// Generate VietQR URL with amount and content
export const generatePaymentQR = async (amount: number, orderId: string): Promise<string> => {
    // Get active bank account from backend
    const bank = await getActiveQRCode();
    const content = orderId;

    // VietQR API format: https://img.vietqr.io/image/{BANK_ID}-{ACCOUNT_NO}-{TEMPLATE}.jpg?amount={AMOUNT}&addInfo={MESSAGE}
    return `https://img.vietqr.io/image/${bank.bankId}-${bank.accountNo}-${bank.template}.jpg?amount=${amount}&addInfo=${encodeURIComponent(content)}`;
};

// Get active QR bank account from backend
export const getActiveQRCode = async (): Promise<BankAccount> => {
    const response = await apiClient.get<BankAccount>('/Payment/active-qr');
    return response.data;
};

// Confirm payment
export const confirmPayment = async (orderId: string | number): Promise<boolean> => {
    const response = await apiClient.post<{ success: boolean }>(`/Payment/confirm/${orderId}`);
    return response.data.success;
};

const paymentApi = {
    getActiveQRCode,
    generatePaymentQR,
    confirmPayment
};

export default paymentApi;

export enum PaymentMethod {
    CARD = 'card',
    DEBIT = 'debit',
    CASH = 'cash',
    TRANSFER = 'transfer',
}

export const VALID_PAYMENT_METHODS = Object.values(PaymentMethod);

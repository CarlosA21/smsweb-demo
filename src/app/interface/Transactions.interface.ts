export interface TransactionResponse{
    type: string;
    credits: number;
    date: Date;
    paymentMethod: string;
}

export interface TransactionRequest{
    id: number; // Unique identifier for the transaction
    creditAccountId: number; // Related credit account ID
    type: string; // Transaction type: "PURCHASE" or "USAGE"
    paymentMethod: string; // Payment method used
    credits: number; // Number of credits involved
    date: Date;
}
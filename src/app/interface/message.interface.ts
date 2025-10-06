export interface AllMessages {  
    messsageId: number;
    message: string;
    phoneNumber: string;
    date: Date;
    User: string;
    recipient: string;
    status: 'PENDING' | 'SENT' | 'DELIVERED' | 'DENIED' | 'FAILED';
    denialReason?: string;
    creditvalue: number;
    cancellationReason?: string | null;
}

export interface pendingMessages{
    messageId: number;
  message: string;
  phoneNumber: string;
  date: string;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'DENIED' | 'FAILED';
  user: string; // <-- Cambiado de number a string
  recipient: string;
  creditvalue: number;
  cancellationReason: string | null;
  // Legacy properties for compatibility
  id?: number;
  content?: string;
  createdAt?: Date;
  priority?: 'high' | 'medium' | 'low';
  recipientName?: string;
}
export interface ScheduledMessage {
    id?: number;
    message: string;
    phone_numbers: string;
    scheduledDate: Date;
    creditValue: number;
    isSent: boolean;
    status: string;
    userId: number;
    version?: number;
}
    
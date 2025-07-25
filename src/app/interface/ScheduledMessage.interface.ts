export interface ScheduledMessage {
    id: number;
    message: string;
    phoneNumbers: string;
    scheduledTime: string;
    scheduledDate: Date;
    creditValue: number;
    isSent: boolean;
    status: string;
    userId: number;
}
    
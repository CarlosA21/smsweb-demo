import { AccountValidationStatus } from './AccountValidationStatus.enum';

export interface KycValidationItem {
  userId: number;
  username: string;
  email: string;
  validationImageName: string;
  validationStatus: AccountValidationStatus | string;
  submittedDate: Date;
  reviewedDate?: Date;
  reviewedBy?: string;
  rejectionReason?: string;
  userInfo?: {
    id: number;
    username: string;
    email: string;
    dob: Date;
    driverLicense: string;
    legalIdType: string;
  };
}

export interface KycValidationResponse {
  validations: KycValidationItem[];
  totalCount: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
}

export interface ValidationActionRequest {
  userId: number;
  action: 'approve' | 'reject';
  reason?: string;
}
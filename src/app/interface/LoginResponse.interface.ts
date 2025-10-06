import { AccountValidationStatus } from './AccountValidationStatus.enum';

export interface LoginResponse {
    token: string;
    username: string;
    userId: number;
    role: string;
    accountValidated?: boolean | string; // Can be boolean (legacy) or string (PENDING, APPROVED, REJECTED)
    validationStatus?: AccountValidationStatus | string;

    // otros campos que necesites
  }
  
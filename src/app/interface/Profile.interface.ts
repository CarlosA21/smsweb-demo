import { AccountValidationStatus } from './AccountValidationStatus.enum';

export interface BillingAddress {
    id: number;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    user: number;
}
export interface UserResponse {
  id: number;
  username: string;
  email: string;
  dob: Date;
  driverLicense: string;
  validationImageName?: string;
  accountValidated?: boolean | string; // Can be boolean (legacy) or string (PENDING, APPROVED, REJECTED)
  validationStatus?: AccountValidationStatus | string;
}

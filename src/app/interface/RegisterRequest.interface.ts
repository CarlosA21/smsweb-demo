export enum LegalIdType {
  DRIVER_LICENSE = 'DRIVER_LICENSE',
  PASSPORT = 'PASSPORT',
  NATIONAL_ID = 'NATIONAL_ID',
  SSN = 'SSN',
  TAX_ID = 'TAX_ID',
  VOTER_ID = 'VOTER_ID',
  OTHER = 'OTHER'
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    legalIdType?: LegalIdType;
    legalIdNumber?: string;
    billingAddress: {
        addressLine1: string;
        addressLine2?: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    }
    
}
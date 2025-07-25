export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    driverLicense: string;
    billingAddress: {
        addressLine1: string;
        addressLine2?: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    }
    
}
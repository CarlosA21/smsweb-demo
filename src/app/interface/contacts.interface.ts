export interface ContactResponse {
    id?: number;
    name: string;
    phoneNumber: string;
    group?: string;
    usuario: number | { id: number };
  }
  

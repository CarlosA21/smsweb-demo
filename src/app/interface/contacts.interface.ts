export interface ContactResponse {
    id?: number;
    name: string;
    phone_number: string;
    group?: string;
    usuario: number | { id: number };
  }
  

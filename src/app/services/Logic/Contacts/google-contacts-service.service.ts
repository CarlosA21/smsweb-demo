import { Injectable } from '@angular/core';


declare var google: any; // Declarar google para usar en TypeScript


@Injectable({
  providedIn: 'root'
})
export class GoogleContactsServiceService {
  private CLIENT_ID = '344365743547-965vrlju1l75ot5agnbv6g22l3c71isa.apps.googleusercontent.com';
  private API_KEY = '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';
  private SCOPES = 'https://www.googleapis.com/auth/contacts.readonly';
  private tokenClient: any;
  private accessToken: string | null = null;

  constructor() { 
    this.initClient();
  }
  private initClient() {
    this.tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: this.CLIENT_ID,
      scope: this.SCOPES,
      callback: (tokenResponse: any) => {
        this.accessToken = tokenResponse.access_token;
        console.log('Access token received:', this.accessToken);
      },
    });
  }

  signIn() {
    return new Promise<void>((resolve, reject) => {
      this.tokenClient.requestAccessToken();
      resolve();
    });
  }

  async getContacts(): Promise<any> {
    if (!this.accessToken) {
      throw new Error('User is not authenticated.');
    }

    const url = `https://people.googleapis.com/v1/people/me/connections?personFields=names,phoneNumbers`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch contacts: ' + response.statusText);
    }

    return await response.json();
  }
}

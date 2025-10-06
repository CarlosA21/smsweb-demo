import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';


declare var google: any; // Declarar google para usar en TypeScript


@Injectable({
  providedIn: 'root'
})
export class GoogleContactsServiceService {
  private CLIENT_ID = environment.googleClientId;
  private API_KEY = 'AIzaSyCWsP7ur_5HG4gam9Zg7gf5EGhaaLZ0Ce4';
  private SCOPES = 'https://www.googleapis.com/auth/contacts.readonly';
  private tokenClient: any;
  private accessToken: string | null = null;

  constructor() { 
    // Esperar a que la biblioteca de Google se cargue antes de inicializar
    this.waitForGoogleLibrary().then(() => {
      this.initClient();
    });
  }

  private async waitForGoogleLibrary(): Promise<void> {
    return new Promise((resolve) => {
      const checkGoogle = () => {
        if (typeof google !== 'undefined' && google.accounts && google.accounts.oauth2) {
          resolve();
        } else {
          setTimeout(checkGoogle, 100);
        }
      };
      checkGoogle();
    });
  }
  
  private initClient() {
    try {
      this.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: this.CLIENT_ID,
        scope: this.SCOPES,
        callback: (tokenResponse: any) => {
          if (tokenResponse.error) {
            console.error('OAuth error:', tokenResponse.error);
            if (this.authPromiseReject) {
              this.authPromiseReject(new Error(tokenResponse.error));
              this.authPromiseReject = null;
            }
            return;
          }
          
          this.accessToken = tokenResponse.access_token;
          console.log('Access token received:', this.accessToken);
          // Resolver la promesa pendiente si existe
          if (this.authPromiseResolve) {
            this.authPromiseResolve();
            this.authPromiseResolve = null;
          }
        },
      });
    } catch (error) {
      console.error('Error initializing Google OAuth client:', error);
    }
  }

  private authPromiseResolve: (() => void) | null = null;
  private authPromiseReject: ((error: Error) => void) | null = null;

  signIn(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      if (!this.tokenClient) {
        reject(new Error('Google OAuth client not initialized. Please check your internet connection and try again.'));
        return;
      }
      
      this.authPromiseResolve = resolve;
      this.authPromiseReject = reject;
      
      try {
        this.tokenClient.requestAccessToken();
      } catch (error) {
        this.authPromiseResolve = null;
        this.authPromiseReject = null;
        reject(new Error('Failed to request access token: ' + (error as Error).message));
      }
    });
  }

  async getContacts(): Promise<any> {
    if (!this.accessToken) {
      throw new Error('User is not authenticated. Please sign in first.');
    }

    const url = `https://people.googleapis.com/v1/people/me/connections?personFields=names,phoneNumbers&pageSize=1000`;
    
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Si el token expiró o es inválido, limpiar el token
        if (response.status === 401) {
          this.accessToken = null;
          throw new Error('Authentication expired. Please sign in again.');
        }
        throw new Error(`Failed to fetch contacts: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching Google contacts:', error);
      throw error;
    }
  }

  // Método para verificar si el usuario está autenticado
  isAuthenticated(): boolean {
    return this.accessToken !== null;
  }

  // Método para cerrar sesión/limpiar token
  signOut(): void {
    this.accessToken = null;
  }
}

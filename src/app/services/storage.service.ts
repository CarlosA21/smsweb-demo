import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  
  // Keys utilizadas en la aplicación
  private readonly STORAGE_KEYS = {
    JWT: 'jwt',
    USER_ID: 'userId',
    USERNAME: 'username',
    USER_ROLE: 'userRole',
    REMEMBER_ME: 'rememberMe',
    LAST_LOGIN: 'lastLogin'
  } as const;

  /**
   * Obtiene un valor del localStorage de forma segura
   */
  getItem(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`Error getting item ${key} from localStorage:`, error);
      return null;
    }
  }

  /**
   * Almacena un valor en localStorage de forma segura
   */
  setItem(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.error(`Error setting item ${key} in localStorage:`, error);
      return false;
    }
  }

  /**
   * Remueve un item del localStorage de forma segura
   */
  removeItem(key: string): boolean {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing item ${key} from localStorage:`, error);
      return false;
    }
  }

  /**
   * Obtiene datos específicos del usuario
   */
  getUserData() {
    return {
      jwt: this.getItem(this.STORAGE_KEYS.JWT),
      userId: this.getItem(this.STORAGE_KEYS.USER_ID),
      username: this.getItem(this.STORAGE_KEYS.USERNAME),
      userRole: this.getItem(this.STORAGE_KEYS.USER_ROLE)
    };
  }

  /**
   * Almacena datos del usuario de forma segura
   */
  setUserData(userData: {
    jwt: string;
    userId: string;
    username: string;
    userRole: string;
  }): boolean {
    try {
      this.setItem(this.STORAGE_KEYS.JWT, userData.jwt);
      this.setItem(this.STORAGE_KEYS.USER_ID, userData.userId);
      this.setItem(this.STORAGE_KEYS.USERNAME, userData.username);
      this.setItem(this.STORAGE_KEYS.USER_ROLE, userData.userRole);
      return true;
    } catch (error) {
      console.error('Error setting user data:', error);
      return false;
    }
  }

  /**
   * Limpia todos los datos del usuario
   */
  clearUserData(): void {
    const userKeys = Object.values(this.STORAGE_KEYS);
    
    userKeys.forEach(key => {
      this.removeItem(key);
    });
  }

  /**
   * Verifica si hay datos de usuario válidos
   */
  hasValidUserSession(): boolean {
    const userData = this.getUserData();
    return !!(userData.jwt && userData.userId && userData.userRole);
  }

  /**
   * Obtiene las keys utilizadas en la aplicación
   */
  getStorageKeys() {
    return this.STORAGE_KEYS;
  }
}

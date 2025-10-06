import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface UserState {
  isLoggedIn: boolean;
  userId: string | null;
  username: string | null;
  userRole: string | null;
  creditBalance: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserStateService {
  
  private initialState: UserState = {
    isLoggedIn: false,
    userId: null,
    username: null,
    userRole: null,
    creditBalance: 0
  };

  private userStateSubject = new BehaviorSubject<UserState>(this.initialState);
  public userState$ = this.userStateSubject.asObservable();

  constructor() {
    // Inicializar con datos del localStorage si existen
    this.initializeFromStorage();
  }

  /**
   * Inicializa el estado desde localStorage
   */
  private initializeFromStorage(): void {
    try {
      const jwt = localStorage.getItem('jwt');
      const userId = localStorage.getItem('userId');
      const username = localStorage.getItem('username');
      const userRole = localStorage.getItem('userRole');

      if (jwt && userId) {
        this.userStateSubject.next({
          isLoggedIn: true,
          userId,
          username,
          userRole,
          creditBalance: 0 // Se cargará después
        });
      }
    } catch (error) {
      console.error('Error initializing user state from storage:', error);
    }
  }

  /**
   * Actualiza el estado del usuario después del login
   */
  setUserState(userData: {
    userId: string;
    username: string;
    userRole: string;
  }): void {
    const newState: UserState = {
      isLoggedIn: true,
      userId: userData.userId,
      username: userData.username,
      userRole: userData.userRole,
      creditBalance: 0 // Se actualizará después
    };
    
    this.userStateSubject.next(newState);
  }

  /**
   * Actualiza el balance de créditos solo si es diferente
   */
  updateCreditBalance(creditBalance: number): void {
    const currentState = this.userStateSubject.value;
    
    // Solo actualizar si el balance es diferente
    if (currentState.creditBalance !== creditBalance) {
      this.userStateSubject.next({
        ...currentState,
        creditBalance
      });
    }
  }

  /**
   * Limpia el estado del usuario (logout)
   */
  clearUserState(): void {
    this.userStateSubject.next(this.initialState);
  }

  /**
   * Obtiene el estado actual del usuario
   */
  getCurrentUserState(): UserState {
    return this.userStateSubject.value;
  }

  /**
   * Obtiene el userId actual
   */
  getCurrentUserId(): string | null {
    return this.userStateSubject.value.userId;
  }

  /**
   * Obtiene el balance actual de créditos
   */
  getCurrentCreditBalance(): number {
    return this.userStateSubject.value.creditBalance;
  }

  /**
   * Verifica si el usuario está logueado
   */
  isLoggedIn(): boolean {
    return this.userStateSubject.value.isLoggedIn;
  }
}

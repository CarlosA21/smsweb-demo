import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, tap, shareReplay } from 'rxjs/operators';
import { throwError } from 'rxjs';

import { PlanRequest } from "../../../interface/PlanRequest.interface";
import { UserStateService } from '../../user-state.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private baseUrl = `${environment.apiUrl}/payment`;
  private creditBalanceCache$: Observable<number> | null = null;

  constructor(
    private http: HttpClient,
    private userStateService: UserStateService
  ) {
    // Limpiar caché cuando el usuario haga logout
    this.userStateService.userState$.subscribe(state => {
      if (!state.isLoggedIn) {
        this.clearCache();
      }
    });
  }

  /**
   * Initiates a payment and redirects the user to PayPal.
   * @param credits Number of credits to purchase
   * @param amount Price amount to charge
   */
  createPayment(credits: number, amount: number): Observable<string> {
    const currentUserId = this.getCurrentUserId();
    if (currentUserId === null) {
      console.error('User ID is null');
      return throwError('User ID is null');
    }
    
    return this.http.post(`${this.baseUrl}/pay`, null, { 
      params: { 
        credits: credits.toString(),
        amount: amount.toString(),
        userId: currentUserId.toString() 
      }, 
      responseType: 'text' 
    });
  }

  /**
   * Handles successful payment completion.
   */
  paymentSuccess(token: string, paymentId: string, PayerID: string): Observable<string> {
    const currentUserId = this.getCurrentUserId();
    if (currentUserId === null) {
      console.error('User ID is null');
      return throwError('User ID is null');
    }
    
    return this.http.get(`${this.baseUrl}/success`, {
      params: { 
        token, 
        paymentId, 
        PayerID,
        userId: currentUserId.toString()
      },
      responseType: 'text'
    }).pipe(
      tap(() => {
        // Limpiar caché y recargar balance después del pago exitoso
        this.clearCache();
        this.getCreditBalance().subscribe();
      })
    );
  }

  deductCredits(credits: number, userId?: number): Observable<any> {
    const currentUserId = userId || this.getCurrentUserId();
    if (currentUserId === null) {
      console.error('User ID is null');
      return throwError('User ID is null');
    }
    
    return this.http.post(`${this.baseUrl}/deduct`, null, { 
      params: { userId: currentUserId.toString(), credits: credits.toString() } 
    }).pipe(
      tap(() => {
        // Limpiar caché y recargar balance después de deducir créditos
        this.clearCache();
        this.getCreditBalance().subscribe(); // Recargar balance
      })
    );
  }

  /**
   * Handles canceled payments.
   */
  paymentCancelled(): Observable<string> {
    return this.http.get(`${this.baseUrl}/cancel`, { responseType: 'text' });
  }

  /**
   * Retrieves the user's current credit balance.
   */
  getCreditBalance(): Observable<number> {
    const currentUserId = this.getCurrentUserId();
    if (currentUserId === null) {
      console.error('User ID is null');
      return throwError('User ID is null');
    }
    
    // Usar caché para evitar múltiples llamadas simultáneas
    if (!this.creditBalanceCache$) {
      this.creditBalanceCache$ = this.http.get<number>(`${this.baseUrl}/balance/${currentUserId}`).pipe(
        tap(balance => {
          // Actualizar el balance en el estado
          this.userStateService.updateCreditBalance(balance);
        }),
        shareReplay(1), // Compartir el resultado con múltiples suscriptores
        catchError(error => {
          // Limpiar caché en caso de error
          this.creditBalanceCache$ = null;
          return throwError(error);
        })
      );
    }
    
    return this.creditBalanceCache$;
  }

  /**
   * Limpia el caché del balance (útil después de transacciones)
   */
  private clearCreditBalanceCache(): void {
    this.creditBalanceCache$ = null;
  }

  /**
   * Limpia todos los cachés (llamar en logout)
   */
  clearCache(): void {
    this.clearCreditBalanceCache();
  }

  /**
   * Retrieves the transaction history.
   */
  getTransactions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/transactions/all`).pipe(
      catchError(error => {
        console.error('Error fetching transactions:', error);
        return throwError(error);
      })
    );
  }

  /**
   * Retrieves the transaction history for current user only.
   */
  getUserTransactions(): Observable<any[]> {
    const currentUserId = this.getCurrentUserId();
    if (currentUserId === null) {
      console.error('User ID is null');
      return throwError('User ID is null');
    }
    
    return this.http.get<any[]>(`${this.baseUrl}/transactions?userId=${currentUserId}`);
  }

  /**
   * Stripe payment
   */
  createStripePayment(planRequest: PlanRequest): Observable<string> {
    const userId = this.getCurrentUserId();
    if (userId === null) {
      console.error('User ID is null');
      return throwError('User ID is null');
    }
    
    return this.http.post(`${this.baseUrl}/checkout-session`, planRequest, { 
      params: {userId: userId.toString() }, 
      responseType: 'text' 
    });
  }

  /**
   * Obtiene el userId actual desde el servicio de estado
   */
  private getCurrentUserId(): number | null {
    const userId = this.userStateService.getCurrentUserId();
    return userId ? parseInt(userId) : null;
  }

}


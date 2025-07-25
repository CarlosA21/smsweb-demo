import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

import { PlanRequest } from "../../../interface/PlanRequest.interface";

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private baseUrl = 'http://localhost:8080/api/payment'; // Adjust the backend URL as needed

  private userId: number | null = localStorage.getItem('userId') ? Number(localStorage.getItem('userId')) : null;
  constructor(private http: HttpClient) {}

  /**
   * Initiates a payment and redirects the user to PayPal.
   * @param credits Number of credits to purchase
   */
  createPayment(credits: number): Observable<string> {
    return this.http.post(`${this.baseUrl}/pay`, null, { params: { credits }, responseType: 'text' });
  }

  /**
   * Handles successful payment completion.
   */
  paymentSuccess(token: string, paymentId: string, PayerID: string): Observable<string> {
    return this.http.get(`${this.baseUrl}/success`, {
      params: { token, paymentId, PayerID },
      responseType: 'text'
    });
  }

  deductCredits(credits: number, userId: number): Observable<any> {
    if (this.userId !== null) {
      userId = this.userId;
    } else {
      console.error('User ID is null');
    }
    return this.http.post(`${this.baseUrl}/deduct`, null, { params: { userId, credits } }); // Deduct credits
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
    
    return this.http.get<number>(`${this.baseUrl}/balance/${this.userId}`);
  }

  /**
   * Retrieves the transaction history.
   */
  getTransactions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/transactions?userId=${this.userId}`);
  }


  /**
   * Stripe payment
   */

  createStripePayment(planRequest: PlanRequest): Observable<string> {
    const userId = this.userId;
    if (userId === null) {
      console.error('User ID is null');
      return throwError('User ID is null');
    }
    
    return this.http.post(`${this.baseUrl}/checkout-session`, planRequest, { 
      params: {userId: userId.toString() }, 
      responseType: 'text' 
    });
  }

}


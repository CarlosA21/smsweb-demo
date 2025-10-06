import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../services/Logic/Payment/payment.service';
import { Subscription, interval } from 'rxjs';
import { take } from 'rxjs/operators';

interface PaymentDetails {
  credits: number;
  amount: number;
  paymentId: string;
  payerID: string;
}

@Component({
  selector: 'app-payment-success',
  templateUrl: './payment-success.component.html',
  styleUrls: ['./payment-success.component.scss']
})
export class PaymentSuccessComponent implements OnInit, OnDestroy {
  
  paymentProcessed = false;
  paymentSuccessful = false;
  paymentDetails: PaymentDetails | null = null;
  errorMessage = '';
  countdownTimer = 5;
  
  private countdownSubscription: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService
  ) { }

  ngOnInit(): void {
    // Obtener parámetros de la URL
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      const paymentId = params['paymentId'];
      const PayerID = params['PayerID'];
      const status = params['status'];
      const message = params['message'];

      if (status === 'success' && token && paymentId && PayerID) {
        // El pago ya fue procesado por el backend, solo mostrar éxito
        this.extractPaymentInfo('Payment successful', paymentId, PayerID);
        this.handlePaymentSuccess(paymentId, PayerID);
      } else if (status === 'error') {
        // Error desde el backend
        this.handlePaymentError(message || 'Payment processing failed');
      } else if (token && paymentId && PayerID) {
        // Fallback: procesar el pago si no hay status (compatibilidad)
        this.processPayment(token, paymentId, PayerID);
      } else {
        this.handlePaymentError('Missing payment parameters');
      }
    });
  }

  ngOnDestroy(): void {
    if (this.countdownSubscription) {
      this.countdownSubscription.unsubscribe();
    }
  }

  private processPayment(token: string, paymentId: string, payerID: string): void {
    this.paymentService.paymentSuccess(token, paymentId, payerID).subscribe(
      response => {
        // Extraer información del pago si el backend la devuelve
        this.extractPaymentInfo(response, paymentId, payerID);
        this.handlePaymentSuccess(paymentId, payerID);
      },
      error => {
        console.error('Error processing payment:', error);
        this.handlePaymentError('Failed to process payment. Please contact support.');
      }
    );
  }

  private extractPaymentInfo(response: string, paymentId: string, payerID: string): void {
    // Intentar obtener información de los parámetros de la URL para mostrar
    const urlParams = new URLSearchParams(window.location.search);
    
    // Valores por defecto si no se pueden obtener del backend
    this.paymentDetails = {
      credits: this.getCreditsFromUrl() || 1000,
      amount: this.getAmountFromUrl() || 10.00,
      paymentId: paymentId,
      payerID: payerID
    };
  }

  private getCreditsFromUrl(): number | null {
    const urlParams = new URLSearchParams(window.location.search);
    const credits = urlParams.get('credits');
    return credits ? parseInt(credits) : null;
  }

  private getAmountFromUrl(): number | null {
    const urlParams = new URLSearchParams(window.location.search);
    const amount = urlParams.get('amount');
    return amount ? parseFloat(amount) : null;
  }

  private handlePaymentSuccess(paymentId: string, payerID: string): void {
    this.paymentProcessed = true;
    this.paymentSuccessful = true;
    
    // Los detalles ya fueron establecidos en extractPaymentInfo
    if (!this.paymentDetails) {
      // Fallback si no se pudieron extraer los detalles
      this.paymentDetails = {
        credits: 1000,
        amount: 10.00,
        paymentId: paymentId,
        payerID: payerID
      };
    }

    // Iniciar countdown para redirección automática
    this.startCountdown();
  }

  private handlePaymentError(message: string): void {
    this.paymentProcessed = true;
    this.paymentSuccessful = false;
    this.errorMessage = message;
  }

  private startCountdown(): void {
    this.countdownSubscription = interval(1000).pipe(
      take(this.countdownTimer)
    ).subscribe(
      (elapsed) => {
        this.countdownTimer = 5 - elapsed - 1;
        if (this.countdownTimer <= 0) {
          this.navigateToCredits();
        }
      }
    );
  }

  navigateToCredits(): void {
    if (this.countdownSubscription) {
      this.countdownSubscription.unsubscribe();
    }
    this.router.navigate(['/credits']);
  }
}
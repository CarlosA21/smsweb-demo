import { trigger, transition, style, animate, state } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../services/Logic/Payment/payment.service';
import { PlansClientService } from '../services/Logic/Plans/plans-client.service'; // Importa el servicio PlansClient
import { TransactionResponse } from '../interface/Transactions.interface';
import { Router } from '@angular/router';
import { PlanRequest } from '../interface/PlanRequest.interface';
import { PlanResponse } from '../interface/plans.interface'; // Importa la interfaz de paquetes de créditos

@Component({
  selector: 'app-credits',
  templateUrl: './credits.component.html',
  styleUrls: ['./credits.component.scss'],
})
export class CreditsComponent implements OnInit {

  isSidebarOpen = true;
  selectedPackage: string = '';
  selectedCredits: number = 0;
  totalAmount: number = 0;
  totalStripeAmount: number = 0;
  paymentResponseMessage: string = '';
  showPaymentModal: boolean = false;
  transactions: TransactionResponse[] = [];
  PlanResponses: PlanResponse[] = []; // Lista de paquetes de créditos cargados desde la base de datos
  currentPage = 1; // Initialize the current page

  constructor(
    private paymentService: PaymentService,
    private plansClient: PlansClientService, // Inyecta el servicio PlansClient
    private router: Router
  ) {}

  ngOnInit(): void {
    this.getTransactions(); // Carga las transacciones
    this.loadPlanResponses(); // Carga los paquetes de créditos
  }

  /** Carga los paquetes de créditos desde la base de datos */
  loadPlanResponses(): void {
    this.plansClient.getPlans().subscribe(
      (packages: PlanResponse[]) => {
        this.PlanResponses = packages; // Asigna los paquetes obtenidos
      },
      error => {
        console.error('Error fetching credit packages:', error);
        // Maneja el error (por ejemplo, muestra un mensaje al usuario)
      }
    );
  }

  /** Actualiza el resumen de la compra */
  updateSummary(packageId: string): void {
    const selected = this.PlanResponses.find(pkg => pkg.id === Number(packageId));
    if (selected) {
      this.selectedPackage = selected.name;
      this.selectedCredits = selected.credits;
      this.totalAmount = selected.price;
    }
  }

  /** Inicia el proceso de compra con PayPal */
  purchaseCreditsPaypal(): void {
    if (this.selectedCredits > 0 && this.totalAmount > 0) {
      this.paymentService.createPayment(this.selectedCredits, this.totalAmount).subscribe(
        paymentUrl => {
          window.location.href = paymentUrl; // Redirige a PayPal
        },
        error => {
          console.error('Error initiating payment', error);
        }
      );
    } else {
      console.error('No se ha seleccionado un paquete de créditos válido.');
    }
  }

  /** Inicia el proceso de compra con Stripe */
  purchaseCreditsStripe(): void {
    if (this.selectedCredits > 0) {
      const planRequest: PlanRequest = {
        planName: this.selectedPackage,
        currency: 'USD',
        amount: this.totalAmount * 100,
        credits: this.selectedCredits,
        quantity: 1
      };

      this.paymentService.createStripePayment(planRequest).subscribe(
        response => {
          const responseBody = JSON.parse(response);
          if (responseBody && responseBody.sessionUrl) {
            window.location.href = responseBody.sessionUrl; // Redirige a Stripe
          } else {
            console.error('Invalid response from payment service', response);
          }
        },
        error => {
          console.error('Error initiating payment', error);
        }
      );
    } else {
      console.error('No se ha seleccionado un paquete de créditos.');
    }
  }

  closePaymentModal(): void {
    this.showPaymentModal = false;
  }

  setPaymentSuccessMessage(message: string): void {
    this.paymentResponseMessage = message;
    this.showPaymentModal = true;
  }

  /** Obtiene el historial de transacciones */
  getTransactions(): void {
    this.paymentService.getTransactions().subscribe(
      transactions => {
        this.transactions = transactions;
      },
      error => {
        console.error('Error fetching transactions:', error);
      }
    );
  }
}

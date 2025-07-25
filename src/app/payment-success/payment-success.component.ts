import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../services/Logic/Payment/payment.service';
import { CreditsComponent } from '../credits/credits.component';

@Component({
  selector: 'app-payment-success',
  template: `
    <p>Processing payment...</p>
  `, // Simple processing message
  styleUrls: ['./payment-success.component.scss']
})
export class PaymentSuccessComponent implements OnInit {

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private creditsComponent: CreditsComponent // Inject CreditsComponent
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const paymentStatus = params['paymentStatus'];
      const message = params['message'];

      if (paymentStatus === 'success' && message) {
        // Payment successful
        this.router.navigate(['/credits']).then(() => {
          this.creditsComponent.setPaymentSuccessMessage(message); // Pass success message
        });
      } else if (paymentStatus === 'error' && message) {
        // Payment error
        console.error('Payment Error:', message);
        this.router.navigate(['/credits']).then(() => {
          // You can optionally show an error modal in CreditsComponent here if you want
          this.creditsComponent.setPaymentSuccessMessage("Payment Failed: " + message); // Or a generic error message
        });
      } else {
        // No status or message - handle unexpected case
        console.warn('Payment callback received with unexpected parameters.');
        this.router.navigate(['/credits']); // Redirect to credits without modal
      }
    });
  }
}
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { LandingPageComponent } from './landing-page/landing-page.component';
import { QuickaccessComponent } from './quickaccess/quickaccess.component';
import { ContactsComponent } from './contacts/contacts.component';
import { SmsComponent } from './sms/sms.component';
import { CreditsComponent } from './credits/credits.component';
import { ReportsComponent } from './reports/reports.component';
import { AuthGuard } from './services/Security/auth.guard';
import { AccountValidationGuard } from './services/Security/account-validation.guard';
import { MainScreenComponent } from './main-screen/main-screen.component';
import { PaymentSuccessComponent } from './payment-success/payment-success.component'; // <-- Import PaymentSuccessComponent
import { CheckoutComponent } from './checkout/checkout.component';
import { ProfileComponent } from './profile/profile.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { UserManagementComponent } from './ADMINPANEL/user-management/user-management.component';
import { PlansComponent } from './ADMINPANEL/plans/plans.component';
import { MessageHandlingComponent } from './ADMINPANEL/message-handling/message-handling.component';
import { TransactionsComponent } from './ADMINPANEL/transactions/transactions.component';
import { AdminMainPanelComponent } from './ADMINPANEL/admin-main-panel/admin-main-panel.component';
import { ScheduledMessagesComponent } from './scheduled-messages/scheduled-messages.component';
import { KycValidationComponent } from './ADMINPANEL/kyc-validation/kyc-validation.component';

const routes: Routes = [
  { path: '', component: LandingPageComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'payment-success-callback', component: PaymentSuccessComponent }, // <-- Changed route path
  { path: 'reset-password', component: ResetPasswordComponent},
  
  {
    path: 'dashboard',
    component: MainScreenComponent,
    canActivate: [AuthGuard], // Protege el MainScreenComponent con AuthGuard
    children: [
      { path: '', redirectTo: 'maindash', pathMatch: 'full' },
      { path: 'maindash', component: QuickaccessComponent },
      { path: 'contacts', component: ContactsComponent, canActivate: [AccountValidationGuard] },
      { path: 'sms', component: SmsComponent, canActivate: [AccountValidationGuard] },
      { path: 'credits', component: CreditsComponent },
      { path: 'reports', component: ReportsComponent },
      { path: 'checkout', component: CheckoutComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'scheduled-messages', component: ScheduledMessagesComponent, canActivate: [AccountValidationGuard] }, // Asumiendo que SmsComponent maneja mensajes programados
    ]
  },
  {
    path: 'adminDash',
    component: AdminMainPanelComponent,
    canActivate: [AuthGuard], // Protege el AdminPanelComponent con AuthGuard
    children: [
      { path: '', redirectTo: 'users', pathMatch: 'full' }, // Redirige a users por defecto
      { path: 'users', component: UserManagementComponent },
      { path: 'plans', component: PlansComponent },
      { path: 'managesms', component: MessageHandlingComponent },
      { path: 'transactions', component: TransactionsComponent },
      { path: 'kyc-validation', component: KycValidationComponent }
    ]
  },
  { path: '**', redirectTo: '', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

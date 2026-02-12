import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { LandingPageComponent } from './landing-page/landing-page.component';
import { QuickaccessComponent } from './quickaccess/quickaccess.component';
import { ContactsComponent } from './contacts/contacts.component';
import { SmsComponent } from './sms/sms.component';
import { CreditsComponent } from './credits/credits.component';
import { ReportsComponent } from './reports/reports.component';
import { NgxPaginationModule } from 'ngx-pagination'; 
import { AuthInterceptor } from './services/Security/auth.interceptor';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap'; // Import Bootstrap module
import { ToastrModule } from 'ngx-toastr';
import { SidebarComponent } from './sidebar/sidebar.component';
import { MainScreenComponent } from './main-screen/main-screen.component';
import { PaymentSuccessComponent } from './payment-success/payment-success.component';
import { NgChartsModule } from 'ng2-charts';
import { CheckoutComponent } from './checkout/checkout.component';
import { ProfileComponent } from './profile/profile.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';

import { SidebarAdminComponent } from './ADMINPANEL/sidebar-admin/sidebar-admin.component';
import { RouterModule } from '@angular/router';
import { AdminMainPanelComponent } from './ADMINPANEL/admin-main-panel/admin-main-panel.component';
import { UserManagementComponent } from './ADMINPANEL/user-management/user-management.component';
import { PlansComponent } from './ADMINPANEL/plans/plans.component';
import { MessageHandlingComponent } from './ADMINPANEL/message-handling/message-handling.component';
import { TransactionsComponent } from './ADMINPANEL/transactions/transactions.component';
import { ScheduledMessagesComponent } from './scheduled-messages/scheduled-messages.component';
import { MobileHeaderComponent } from './ADMINPANEL/mobile-header/mobile-header.component';
import { KycValidationComponent } from './ADMINPANEL/kyc-validation/kyc-validation.component';
import { DemoBannerComponent } from './demo-banner/demo-banner.component';
import { DemoInterceptor } from './services/demo.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    LandingPageComponent,
    QuickaccessComponent,
    ContactsComponent,
    SmsComponent,
    CreditsComponent,
    ReportsComponent,
    SidebarComponent,
    MainScreenComponent,
    PaymentSuccessComponent,
    CheckoutComponent,
    ProfileComponent,
    ResetPasswordComponent,
    SidebarAdminComponent,
    AdminMainPanelComponent,
    UserManagementComponent,
    PlansComponent,
    MessageHandlingComponent,
    TransactionsComponent,
    ScheduledMessagesComponent,
    MobileHeaderComponent,
    KycValidationComponent,
    DemoBannerComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    FontAwesomeModule,
    FormsModule,    
    ReactiveFormsModule,
    BrowserAnimationsModule,
    NgxPaginationModule,
    NgbModule,
    NgChartsModule,
    ToastrModule.forRoot({
      positionClass: 'toast-top-right', // Posiciona el toastr en la parte superior derecha
      timeOut: 3000, // Duración en milisegundos
      progressBar: true, // Barra de progreso
      progressAnimation: 'increasing', // Animación de la barra
    }),
    RouterModule.forRoot([]) // Importa RouterModule para el enrutamiento
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, 
      useClass: AuthInterceptor, 
      multi: true },
    { provide: HTTP_INTERCEPTORS, 
      useClass: DemoInterceptor, 
      multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { DemoDataService } from './demo-data.service';
import { environment } from '../../environments/environment';

@Injectable()
export class DemoInterceptor implements HttpInterceptor {

  constructor(private demoData: DemoDataService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Solo interceptar en modo demo
    if (!(environment as any).demo) {
      return next.handle(req);
    }

    // Simular delay de red (200-500ms)
    const networkDelay = Math.random() * 300 + 200;

    // Obtener usuario actual del localStorage
    const currentUserId = parseInt(localStorage.getItem('userId') || '0');

    // AUTH ENDPOINTS
    if (req.url.includes('/auth/login')) {
      const { email, password } = req.body;
      const user = this.demoData.getUser(email, password);
      
      if (user) {
        const response = {
          token: user.token,
          username: user.username,
          userId: user.userId,
          role: user.role,
          accountValidated: user.accountValidated,
          credits: user.credits
        };
        return of(new HttpResponse({ status: 200, body: response })).pipe(delay(networkDelay));
      } else {
        return throwError(() => new HttpErrorResponse({ 
          status: 401, 
          statusText: 'Unauthorized',
          error: { message: 'Credenciales inválidas' }
        })).pipe(delay(networkDelay));
      }
    }

    if (req.url.includes('/auth/register')) {
      // Simular registro exitoso
      const newUser = {
        token: 'demo-jwt-token-new-user',
        username: req.body.username,
        userId: 999,
        role: 'USER',
        accountValidated: 'PENDING',
        credits: 0
      };
      return of(new HttpResponse({ status: 201, body: newUser })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/auth/logout')) {
      return of(new HttpResponse({ status: 200, body: { message: 'Logout exitoso' } })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/auth/validate-token')) {
      const token = localStorage.getItem('jwt');
      if (token && token.startsWith('demo-jwt-token')) {
        return of(new HttpResponse({ status: 200, body: { valid: true } })).pipe(delay(networkDelay));
      }
      return throwError(() => new HttpErrorResponse({ status: 401 })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/auth/reset-password')) {
      return of(new HttpResponse({ 
        status: 200, 
        body: { message: 'Email de recuperación enviado (DEMO)' } 
      })).pipe(delay(networkDelay));
    }

    // CONTACTS ENDPOINTS
    if (req.url.includes('/contacts') && req.method === 'GET') {
      const contacts = this.demoData.getContacts(currentUserId);
      return of(new HttpResponse({ status: 200, body: contacts })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/contacts') && req.method === 'POST') {
      const newContact = this.demoData.addContact(currentUserId, req.body);
      return of(new HttpResponse({ status: 201, body: newContact })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/contacts/') && req.method === 'PUT') {
      // Simular actualización exitosa
      return of(new HttpResponse({ status: 200, body: req.body })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/contacts/') && req.method === 'DELETE') {
      return of(new HttpResponse({ status: 200, body: { message: 'Contacto eliminado' } })).pipe(delay(networkDelay));
    }

    // GROUPS ENDPOINTS
    if (req.url.includes('/groups') && req.method === 'GET') {
      const groups = this.demoData.getGroups(currentUserId);
      return of(new HttpResponse({ status: 200, body: groups })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/groups') && req.method === 'POST') {
      const newGroup = this.demoData.addGroup(currentUserId, req.body);
      return of(new HttpResponse({ status: 201, body: newGroup })).pipe(delay(networkDelay));
    }

    // MESSAGES ENDPOINTS
    if (req.url.includes('/messages') && req.method === 'GET') {
      const messages = this.demoData.getMessages(currentUserId);
      return of(new HttpResponse({ status: 200, body: messages })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/messages/send') || (req.url.includes('/messages') && req.method === 'POST')) {
      const newMessage = this.demoData.sendMessage(currentUserId, req.body);
      return of(new HttpResponse({ 
        status: 200, 
        body: { 
          success: true, 
          message: 'Mensaje enviado exitosamente (DEMO)', 
          data: newMessage,
          creditsUsed: newMessage.credits
        } 
      })).pipe(delay(networkDelay));
    }

    // SCHEDULED MESSAGES ENDPOINTS
    if (req.url.includes('/scheduled-messages') && req.method === 'GET') {
      const scheduledMessages = this.demoData.getScheduledMessages(currentUserId);
      return of(new HttpResponse({ status: 200, body: scheduledMessages })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/scheduled-messages') && req.method === 'POST') {
      const newScheduled = this.demoData.scheduleMessage(currentUserId, req.body);
      return of(new HttpResponse({ status: 201, body: newScheduled })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/scheduled-messages/') && req.method === 'DELETE') {
      return of(new HttpResponse({ status: 200, body: { message: 'Mensaje programado cancelado' } })).pipe(delay(networkDelay));
    }

    // PLANS ENDPOINTS
    if (req.url.includes('/plans') && req.method === 'GET') {
      const plans = this.demoData.getPlans();
      return of(new HttpResponse({ status: 200, body: plans })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/plans/purchase') || req.url.includes('/plans/subscribe')) {
      const planId = req.body.planId || 1;
      const transaction = this.demoData.purchasePlan(currentUserId, planId);
      return of(new HttpResponse({ 
        status: 200, 
        body: { 
          success: true, 
          message: 'Plan adquirido exitosamente (DEMO)', 
          transaction 
        } 
      })).pipe(delay(networkDelay));
    }

    // PROFILE ENDPOINTS
    if (req.url.includes('/profile') && req.method === 'GET') {
      const profile = this.demoData.getProfile(currentUserId);
      return of(new HttpResponse({ status: 200, body: profile })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/profile') && req.method === 'PUT') {
      const updatedProfile = this.demoData.updateProfile(currentUserId, req.body);
      return of(new HttpResponse({ status: 200, body: updatedProfile })).pipe(delay(networkDelay));
    }

    // TRANSACTIONS ENDPOINTS
    if (req.url.includes('/transactions') && req.method === 'GET') {
      const transactions = this.demoData.getTransactions(currentUserId);
      return of(new HttpResponse({ status: 200, body: transactions })).pipe(delay(networkDelay));
    }

    // STATISTICS/REPORTS ENDPOINTS
    if (req.url.includes('/statistics') || req.url.includes('/reports')) {
      const stats = this.demoData.getStatistics(currentUserId);
      return of(new HttpResponse({ status: 200, body: stats })).pipe(delay(networkDelay));
    }

    // CREDITS ENDPOINTS
    if (req.url.includes('/credits') && req.method === 'GET') {
      const user = this.demoData.getUserById(currentUserId);
      return of(new HttpResponse({ 
        status: 200, 
        body: { credits: user?.credits || 0 } 
      })).pipe(delay(networkDelay));
    }

    // PAYMENT ENDPOINTS
    if (req.url.includes('/payment/create-session') || req.url.includes('/payment/checkout')) {
      // Simular sesión de pago
      return of(new HttpResponse({ 
        status: 200, 
        body: { 
          sessionId: 'demo-session-id-' + Date.now(),
          url: '/payment-success?demo=true',
          message: 'Sesión de pago creada (DEMO)'
        } 
      })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/payment/success')) {
      return of(new HttpResponse({ 
        status: 200, 
        body: { success: true, message: 'Pago procesado exitosamente (DEMO)' } 
      })).pipe(delay(networkDelay));
    }

    // ADMIN ENDPOINTS
    if (req.url.includes('/admin/users')) {
      const users = this.demoData.getUsers().map(u => ({
        ...u,
        password: undefined // No devolver passwords
      }));
      return of(new HttpResponse({ status: 200, body: users })).pipe(delay(networkDelay));
    }

    if (req.url.includes('/admin/kyc')) {
      return of(new HttpResponse({ 
        status: 200, 
        body: [
          { id: 1, userId: 3, status: 'PENDING', documentType: 'ID', submittedAt: new Date('2026-02-01') },
          { id: 2, userId: 4, status: 'PENDING', documentType: 'Passport', submittedAt: new Date('2026-02-05') }
        ] 
      })).pipe(delay(networkDelay));
    }

    // Si no coincide con ninguna ruta, pasar al siguiente handler
    // (esto permitirá que otras requests funcionen normalmente)
    console.log('[DEMO] Request no interceptada:', req.method, req.url);
    return next.handle(req);
  }
}

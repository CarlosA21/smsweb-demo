import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HorisenSmsService {

  private personalApiUrl = `${environment.apiUrl}/message`;


  private userId = localStorage.getItem('userId');

  constructor(private http: HttpClient) { }

  sendSms(receivers: string, message: string, user: number, creditvalue: number): Observable<any> {
    // Convertir string de números separados por comas (sin espacios) a array
    // Formato: "+41791234567,+41797654321,+41798887766"
    const phoneNumbers = receivers.split(',').map(phone => phone.trim());
    
    const body = {
      message,
      phone_number: phoneNumbers, // Enviar array de números en lugar de un solo número
      date: new Date(),
      creditvalue,
      status: 'pending'
    };

    console.log('🚀 OBJETO FINAL ENVIADO AL BACKEND:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📍 URL:', `${this.personalApiUrl}/send`);
    console.log('📦 Body enviado:', JSON.stringify(body, null, 2));
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return this.http.post(`${this.personalApiUrl}/send`, body);
  }

  // Método alternativo para envío a un solo número (mantener compatibilidad)
  sendSingleSms(receiver: string, message: string, user: number, creditvalue: number): Observable<any> {
    const body = {
      message,
      phoneNumber: receiver,
      date: new Date(),
      creditvalue,
      status: 'pending'
    };

    return this.http.post(`${this.personalApiUrl}/send`, body);
  }

  // Método específico para envío masivo con string de números separados por comas
  sendBulkSms(receivers: string, message: string, user: number, creditvalue: number): Observable<any> {
    // Convertir string como "+41791234567,+41797654321,+41798887766" a array
    const phoneNumbers = receivers.split(',').map(phone => phone.trim());
    
    const body = {
      message,
      phone_number: phoneNumbers,
      date: new Date(),
      creditvalue,
      status: 'pending',
      isBulk: true
    };

    return this.http.post(`${this.personalApiUrl}/send-bulk`, body);
  }

  scheduleSms(receivers: string[], message: string, scheduleDateTime: Date): Observable<any> {
    const scheduledMessages = JSON.parse(localStorage.getItem('scheduledMessages') || '[]');
    scheduledMessages.push({ receivers, message, scheduleDateTime });
    localStorage.setItem('scheduledMessages', JSON.stringify(scheduledMessages));
    return of({ success: true });
  }

  private saveMessage(messageData: { message: string, phoneNumber: string, date: Date, user: number, creditvalue: number, status: string }) {
    // Llamada HTTP POST a personalApiUrl para guardar el mensaje en la base de datos
    this.http.post(`${this.personalApiUrl}/save`, messageData).subscribe();
  }


  loadAllMessages(): Observable<any[]> {
    return this.http.get<any[]>(`${this.personalApiUrl}/all`);
  }
  
  loadMessages(): Observable<any[]> {
    return this.http.get<any[]>(`${this.personalApiUrl}/user?userId=${this.userId}`);
  }


}

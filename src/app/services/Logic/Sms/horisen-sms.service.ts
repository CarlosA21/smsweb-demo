import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class HorisenSmsService {

  private personalApiUrl = 'http://localhost:8080/api/message';
  private HorisenapiUrl = 'http://194.0.137.123:32112/bulk/sendsms'; 
  private username = '15525_BRMRetail'; 
  private password = 'HNvdMRqZ'; 

  private userId = localStorage.getItem('userId');

  constructor(private http: HttpClient) { }

  sendSms(receiver: string, message: string, user: number, creditvalue: number): Observable<any> {
    const params = new HttpParams()
      .set('type', 'text')
      .set('username', this.username)
      .set('password', this.password)
      .set('sender', 'BulkTest')
      .set('receiver', receiver)
      .set('dcs', 'GSM')
      .set('text', message)
      .set('dlrMask', '19') // Opcional
      .set('dlrUrl', 'https://my-server.com/dlrjson.php'); // Opcional

    return this.http.get(this.HorisenapiUrl, { params }).pipe(
      map(response => {
        this.saveMessage({
          message,
          phoneNumber: receiver,
          date: new Date(),
          user,
          creditvalue,
          status: 'successful'
        });
        return response;
      }),
      catchError(error => {
        this.saveMessage({
          message,
          phoneNumber: receiver,
          date: new Date(),
          user,
          creditvalue,
          status: 'failed'
        });
        return of({ success: false, error });
      })
    );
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


  loadMessages(): Observable<any[]> {
    return this.http.get<any[]>(`${this.personalApiUrl}/user?userId=${this.userId}`);
  }


}

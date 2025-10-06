import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface MessageResponse {
  messageId: number;
  user: string;
  message: string;
  phoneNumber: string;
  date: string;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
  creditvalue: number;
  cancellationReason: string | null;
}

export interface MessageSummary {
  messageId: number;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
  cancellationReason: string | null;
}

export interface CancelMessageRequest {
  reason: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // GET http://localhost:8080/api/message/pending
  getPendingMessages(): Observable<MessageResponse[]> {
    return this.http.get<MessageResponse[]>(`${this.apiUrl}/message/pending`, {
      headers: this.getAuthHeaders()
    });
  }

  // PUT http://localhost:8080/api/message/{id}/approve
  approveMessage(messageId: number): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.apiUrl}/message/${messageId}/approve`, {}, {
      headers: this.getAuthHeaders()
    });
  }

  // PUT http://localhost:8080/api/message/{id}/cancel
  cancelMessage(messageId: number, reason: string): Observable<MessageResponse> {
    const cancelRequest: CancelMessageRequest = { reason };
    return this.http.put<MessageResponse>(`${this.apiUrl}/message/${messageId}/cancel`, cancelRequest, {
      headers: this.getAuthHeaders()
    });
  }

  // GET http://localhost:8080/api/message/all
  getAllMessages(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/message/all`, {
      headers: this.getAuthHeaders()
    });
  }

}
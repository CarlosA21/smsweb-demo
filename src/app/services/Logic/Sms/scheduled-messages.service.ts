import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ScheduledMessage } from '../../../interface/ScheduledMessage.interface';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ScheduledMessagesService {
  private apiUrl = `${environment.apiUrl}/scheduledmessages`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<ScheduledMessage[]> {
    return this.http.get<ScheduledMessage[]>(this.apiUrl);
  }

  getById(userId: number): Observable<ScheduledMessage[]> {
    return this.http.get<ScheduledMessage[]>(`${this.apiUrl}/user/${userId}`);
  }

  create(message: ScheduledMessage): Observable<ScheduledMessage> {
    const payload = { ...message };
    delete payload.id;
    delete payload.version;
    return this.http.post<ScheduledMessage>(`${this.apiUrl}/create`, payload);
  }

  update(id: number, message: ScheduledMessage): Observable<ScheduledMessage> {
    return this.http.put<ScheduledMessage>(`${this.apiUrl}/${id}`, message);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete/${id}`);
  }
}

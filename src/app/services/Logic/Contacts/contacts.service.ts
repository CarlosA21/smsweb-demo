import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ContactResponse } from 'src/app/interface/contacts.interface';
import { Group } from 'src/app/interface/group.interface';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ContactsService {

  contacts: ContactResponse[] = [];
  private apiUrl = `${environment.apiUrl}/contacts`;
  
  constructor(private http: HttpClient, private router: Router) {} 

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwt');
    console.log('Creating auth headers with token:', token ? token.substring(0, 30) + '...' : 'No token');
    
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  addContact(contact: ContactResponse): Observable<ContactResponse> {
    const headers = this.getAuthHeaders();
    console.log('Adding contact with headers:', headers.keys());
    return this.http.post<ContactResponse>(`${this.apiUrl}/add`, contact, { headers });
  }

  // NUEVO MÉTODO PARA BATCH IMPORT
  addContactsBatch(contacts: ContactResponse[]): Observable<ContactResponse[]> {
    return this.http.post<ContactResponse[]>(`${this.apiUrl}/add-batch`, contacts);
  }
  
  addGroup(group: Group): Observable<any> {
    return this.http.post<ContactResponse>(`${this.apiUrl}/createGroup`, group);
  }

  getGroupsById(userId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/groupsById`, { params: { userId: userId.toString() } });
  }

  getContactsByUser(userId: any): Observable<ContactResponse[]> {
    return this.http.get<ContactResponse[]>(`${this.apiUrl}/user/${userId}`);
  }

  updateContact(contactoId: number, contact: ContactResponse) {
    const url = `${this.apiUrl}/edit/${contactoId}`;
    const headers = this.getAuthHeaders();
    console.log('Updating contact', contactoId, 'with body:', contact, 'headers:', headers.keys());
    return this.http.put<ContactResponse>(url, contact, { headers });
  }

  deleteContact(contactoId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${contactoId}`);
  }
}

import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ContactResponse } from 'src/app/interface/contacts.interface';
import { Group } from 'src/app/interface/group.interface';

@Injectable({
  providedIn: 'root'
})
export class ContactsService {

  contacts: ContactResponse[] = [];
  private apiUrl = 'http://localhost:8080/api/contacts';
  
  constructor(private http: HttpClient, private router: Router) {} 
  
  
  // Inject Router

  addContact(contact: ContactResponse): Observable<ContactResponse> {
    return this.http.post<ContactResponse>(`${this.apiUrl}/add`, contact);
    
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
    return this.http.put(url, contact);
  }

  deleteContact(contactoId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${contactoId}`);
  }
}

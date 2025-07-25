import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MaindashinfoService {


  private apiUrl = 'http://localhost:8080/api/contacts';

  constructor() { }
}

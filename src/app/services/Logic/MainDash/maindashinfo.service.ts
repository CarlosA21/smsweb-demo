import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MaindashinfoService {


  private apiUrl = `${environment.apiUrl}/contacts`;

  constructor() { }
}

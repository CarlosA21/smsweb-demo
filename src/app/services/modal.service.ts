// modal.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ContentItem {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
}

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  // Keep the subjects private to maintain encapsulation
  private modalOpenSubject = new BehaviorSubject<boolean>(false);
  private currentItemSubject = new BehaviorSubject<ContentItem | null>(null);

  // Expose observable streams for components to subscribe to
  public isModalOpen = this.modalOpenSubject.asObservable(); // Observable to track if the modal is open
  public currentItem = this.currentItemSubject.asObservable(); // Observable to track the current content item

  openModal(item: ContentItem) {
    this.currentItemSubject.next(item); // Set the current item
    this.modalOpenSubject.next(true); // Open the modal
  }

  closeModal() {
    this.currentItemSubject.next(null); // Reset the current item
    this.modalOpenSubject.next(false); // Close the modal
  }
}


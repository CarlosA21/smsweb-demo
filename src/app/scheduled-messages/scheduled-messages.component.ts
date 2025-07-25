import { Component, OnInit } from '@angular/core';
import { ScheduledMessagesService } from '../services/Logic/Sms/scheduled-messages.service';
import { ScheduledMessage } from '../interface/ScheduledMessage.interface';

@Component({
  selector: 'app-scheduled-messages',
  templateUrl: './scheduled-messages.component.html',
  styleUrls: ['./scheduled-messages.component.scss']
})
export class ScheduledMessagesComponent implements OnInit {
  scheduledMessages: ScheduledMessage[] = [];
  editingMessage: boolean = false;
  currentMessage: ScheduledMessage = this.getEmptyMessage();
  userId: number = 0;

  constructor(private scheduledMessagesService: ScheduledMessagesService) {}

  ngOnInit(): void {
    const storedUserId = localStorage.getItem('userId');
    this.userId = storedUserId ? +storedUserId : 0;
    this.loadMessages();
  }

  loadMessages() {
    if (this.userId) {
      this.scheduledMessagesService.getById(this.userId).subscribe(message => {
        this.scheduledMessages = Array.isArray(message) ? message : [message];
      });
    }
  }

  openNewMessageModal() {
    this.editingMessage = false;
    this.currentMessage = this.getEmptyMessage();
    this.currentMessage.userId = this.userId;
    // @ts-ignore
    const modal = new window.bootstrap.Modal(document.getElementById('messageModal'));
    modal.show();
  }

  editMessage(msg: ScheduledMessage) {
    this.editingMessage = true;
    this.currentMessage = { ...msg };
    // @ts-ignore
    const modal = new window.bootstrap.Modal(document.getElementById('messageModal'));
    modal.show();
  }

  saveMessage() {
    this.currentMessage.userId = this.userId;
    if (this.editingMessage && this.currentMessage.id) {
      this.scheduledMessagesService.update(this.currentMessage.id, this.currentMessage).subscribe(() => {
        this.loadMessages();
      });
    } else {
      this.scheduledMessagesService.create(this.currentMessage).subscribe(() => {
        this.loadMessages();
      });
    }
    // @ts-ignore
    window.bootstrap.Modal.getInstance(document.getElementById('messageModal')).hide();
  }

  deleteMessage(msg: ScheduledMessage) {
    if (msg.id) {
      this.scheduledMessagesService.delete(msg.id).subscribe(() => {
        this.loadMessages();
      });
    }
  }

  private getEmptyMessage(): ScheduledMessage {
    return {
      id: 0,
      message: '',
      phoneNumbers: '',
      scheduledTime: '',
      scheduledDate: new Date(),
      creditValue: 0,
      isSent: false,
      status: 'Scheduled',
      userId: this.userId
    };
  }

  getCreditsForRecipients(recipients: string): number {
    if (!recipients) return 0;
    return recipients.split(',').filter(r => r.trim() !== '').length;
  }

  getCreditsForCurrentMessage(): number {
    return this.getCreditsForRecipients(this.currentMessage.phoneNumbers);
  }
}

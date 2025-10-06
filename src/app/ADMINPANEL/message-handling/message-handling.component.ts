import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { MessageService, MessageResponse } from '../../services/Logic/Message/message.service';

interface MessageStats {
  totalSent: number;
  delivered: number;
  pending: number;
  failed: number;
}

interface Message {
  messageId: number;
  user: string;
  message: string;
  phoneNumber: string;
  date: string;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
  creditvalue: number;
  cancellationReason: string | null;
  denialReason?: string | null; // Add denialReason as optional property
  // Legacy properties for compatibility
  id?: number;
  content?: string;
  createdAt?: Date;
  priority?: 'high' | 'medium' | 'low';
  recipientName?: string;
}

@Component({
  selector: 'app-message-handling',
  templateUrl: './message-handling.component.html',
  styleUrls: ['./message-handling.component.scss']
})
export class MessageHandlingComponent implements OnInit {
  // Data properties
  messages: Message[] = [];
  allmessages: any[] = [];
  pendingMessages: Message[] = [];
  filteredMessages: Message[] = [];
  paginatedMessages: Message[] = [];
  
  // All messages data properties
  filteredAllMessages: Message[] = [];
  paginatedAllMessages: Message[] = [];
  
  // Loading states
  isLoading = false;
  isLoadingPending = false;
  
  // Stats
  messageStats: MessageStats = {
    totalSent: 0,
    delivered: 0,
    pending: 0,
    failed: 0
  };
  
  // Filters
  searchTerm: string = '';
  statusFilter: string = '';
  priorityFilter: string = '';
  dateFilter: string = '';
  
  // Pagination
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 1;
  
  // All messages pagination
  allMessagesCurrentPage: number = 1;
  allMessagesPageSize: number = 10;
  allMessagesTotalPages: number = 1;
  
  // View mode
  viewMode: 'table' | 'cards' = 'table';
  allMessagesViewMode: 'table' | 'cards' = 'table';
  
  // Math reference for template
  Math = Math;

  // Modal state for message details
  selectedMessage: Message | null = null;
  showMessageModal: boolean = false;
  // Controls the Bootstrap "show" class for animation
  modalFadeIn: boolean = false;
  // Animation duration in ms (keep in sync with SCSS transition)
  modalAnimationDurationMs = 250;

  constructor(
    private messageService: MessageService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    // Initialize all messages arrays
    this.filteredAllMessages = [];
    this.paginatedAllMessages = [];
    
    // Load pending messages with full content for the table
    this.loadPendingMessages();
    // Load all messages summary for accurate statistics
    this.loadAllMessages();
  }

  // Load pending messages from API
  loadPendingMessages(): void {
    this.isLoadingPending = true;
    this.messageService.getPendingMessages().subscribe({
      next: (response: MessageResponse[]) => {
        this.pendingMessages = response.map(msg => this.mapApiResponseToMessage(msg));
        // Update the main messages array to show only pending messages with full content
        this.messages = [...this.pendingMessages];
        
        this.isLoadingPending = false;
        this.applyFilters();
        this.toastr.success('Pending messages loaded successfully', 'Success', {
          toastClass: 'toast toast-success',
          timeOut: 3000,
          closeButton: true,
          progressBar: true
        });
      },
      error: (error) => {
        this.isLoadingPending = false;
        this.toastr.error('Failed to load pending messages', 'Error', {
          toastClass: 'toast toast-error',
          timeOut: 5000,
          closeButton: true,
          progressBar: true
        });
      }
    });
  }

  // Load all messages from API
  loadAllMessages(): void {
    this.isLoading = true;
    this.messageService.getAllMessages().subscribe({
      next: (response: any[]) => {
        this.allmessages = response;
        console.log('All messages loaded:', this.allmessages);
        this.calculateStatsFromSummary(this.allmessages);
        this.isLoading = false;
        this.calculateStats(); // Update local stats based on current messages
        this.applyAllMessagesFilters(); // Apply filters for all messages table
        this.toastr.success('All messages loaded successfully', 'Success', {
          toastClass: 'toast toast-success',
          timeOut: 3000,
          closeButton: true,
          progressBar: true
        });
      },
      error: (error) => {
        this.isLoading = false;
        this.toastr.error('Failed to load all messages', 'Error', {
          toastClass: 'toast toast-error',
          timeOut: 5000,
          closeButton: true,
          progressBar: true
        });
      }
    });
  }

  // Calculate statistics from summary data
  private calculateStatsFromSummary(summaryData: any[]): void {
    this.messageStats = {
      totalSent: summaryData.length,
      delivered: summaryData.filter(m => m.status === 'DELIVERED').length,
      pending: summaryData.filter(m => m.status === 'PENDING').length,
      failed: summaryData.filter(m => m.status === 'FAILED').length
    };
  }

  // Map API response to internal Message interface
  private mapApiResponseToMessage(apiResponse: MessageResponse): Message {
    return {
      messageId: apiResponse.messageId,
      user: apiResponse.user,
      message: apiResponse.message,
      phoneNumber: apiResponse.phoneNumber,
      date: apiResponse.date,
      status: apiResponse.status,
      creditvalue: apiResponse.creditvalue,
      cancellationReason: (apiResponse as any).denialReason || apiResponse.cancellationReason,
      denialReason: (apiResponse as any).denialReason,
      // Legacy properties for compatibility
      id: apiResponse.messageId,
      content: apiResponse.message,
      createdAt: new Date(apiResponse.date),
      priority: 'medium', // Default priority since API doesn't provide this
      recipientName: undefined
    };
  }

  // Map all messages API response to internal Message interface
  private mapAllMessageToMessage(apiMessage: any): Message {
    return {
      messageId: apiMessage.messageId || apiMessage.id,
      user: apiMessage.user,
      message: apiMessage.message || apiMessage.content,
      phoneNumber: apiMessage.phoneNumber,
      date: apiMessage.date,
      status: apiMessage.status,
      creditvalue: apiMessage.creditvalue || 0,
      cancellationReason: apiMessage.denialReason || apiMessage.cancellationReason,
      denialReason: apiMessage.denialReason,
      // Legacy properties for compatibility
      id: apiMessage.messageId || apiMessage.id,
      content: apiMessage.message || apiMessage.content,
      createdAt: apiMessage.createdAt ? new Date(apiMessage.createdAt) : new Date(apiMessage.date),
      priority: apiMessage.priority || 'medium',
      recipientName: apiMessage.recipientName
    };
  }

  // Calculate statistics from current messages (mainly for pending counts)
  calculateStats(): void {
    // This method now only used for local message counts, 
    // main statistics come from calculateStatsFromSummary()
    const localStats = {
      totalSent: this.messages.length,
      delivered: this.messages.filter(m => m.status === 'DELIVERED').length,
      pending: this.messages.filter(m => m.status === 'PENDING').length,
      failed: this.messages.filter(m => m.status === 'FAILED').length
    };
    
    // Update pending count from local messages, keep other stats from API
    this.messageStats.pending = localStats.pending;
  }

  // Statistics calculations
  getDeliveryRate(): number {
    if (this.messageStats.totalSent === 0) return 0;
    return Math.round((this.messageStats.delivered / this.messageStats.totalSent) * 100);
  }

  getFailureRate(): number {
    if (this.messageStats.totalSent === 0) return 0;
    return Math.round((this.messageStats.failed / this.messageStats.totalSent) * 100);
  }

  // Filter and search methods
  onSearchChange(): void {
    this.applyFilters();
    this.applyAllMessagesFilters();
  }

  onFilterChange(): void {
    this.applyFilters();
    this.applyAllMessagesFilters();
  }

  applyFilters(): void {
    let filtered = [...this.messages];

    // Apply search filter
    if (this.searchTerm) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(message =>
        message.phoneNumber.toLowerCase().includes(searchLower) ||
        message.message.toLowerCase().includes(searchLower) ||
        (message.content && message.content.toLowerCase().includes(searchLower)) ||
        (message.recipientName && message.recipientName.toLowerCase().includes(searchLower))
      );
    }

    // Apply status filter
    if (this.statusFilter) {
      // Convert filter value to uppercase to match API status format
      const statusUpper = this.statusFilter.toUpperCase() as 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
      filtered = filtered.filter(message => message.status === statusUpper);
    }

    // Apply priority filter
    if (this.priorityFilter && this.priorityFilter !== '') {
      filtered = filtered.filter(message => message.priority === this.priorityFilter);
    }

    // Apply date filter
    if (this.dateFilter) {
      const filterDate = new Date(this.dateFilter);
      filtered = filtered.filter(message => {
        const messageDate = message.createdAt ? new Date(message.createdAt) : new Date(message.date);
        return messageDate.toDateString() === filterDate.toDateString();
      });
    }

    this.filteredMessages = filtered;
    this.currentPage = 1;
    this.updatePagination();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.priorityFilter = '';
    this.dateFilter = '';
    this.applyFilters();
    this.applyAllMessagesFilters();
  }

  // Pagination methods
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredMessages.length / this.pageSize);
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedMessages = this.filteredMessages.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  // View mode methods
  setViewMode(mode: 'table' | 'cards'): void {
    this.viewMode = mode;
  }

  setAllMessagesViewMode(mode: 'table' | 'cards'): void {
    this.allMessagesViewMode = mode;
  }

  // All Messages Filter and Pagination methods
  applyAllMessagesFilters(): void {
    // Map allmessages to properly formatted Message objects
    let filtered = this.allmessages.map(msg => this.mapAllMessageToMessage(msg));

    // Apply search filter
    if (this.searchTerm) {
      const searchLower = this.searchTerm.toLowerCase();
      filtered = filtered.filter(message =>
        (message.phoneNumber && message.phoneNumber.toLowerCase().includes(searchLower)) ||
        (message.message && message.message.toLowerCase().includes(searchLower)) ||
        (message.content && message.content.toLowerCase().includes(searchLower)) ||
        (message.user && message.user.toLowerCase().includes(searchLower))
      );
    }

    // Apply status filter
    if (this.statusFilter) {
      const statusUpper = this.statusFilter.toUpperCase() as 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED';
      filtered = filtered.filter(message => message.status === statusUpper);
    }

    // Apply priority filter
    if (this.priorityFilter && this.priorityFilter !== '') {
      filtered = filtered.filter(message => message.priority === this.priorityFilter);
    }

    // Apply date filter
    if (this.dateFilter) {
      const filterDate = new Date(this.dateFilter);
      filtered = filtered.filter(message => {
        const messageDate = message.createdAt ? new Date(message.createdAt) : new Date(message.date);
        return messageDate.toDateString() === filterDate.toDateString();
      });
    }

    this.filteredAllMessages = filtered;
    this.allMessagesCurrentPage = 1;
    this.updateAllMessagesPagination();
  }

  updateAllMessagesPagination(): void {
    this.allMessagesTotalPages = Math.ceil(this.filteredAllMessages.length / this.allMessagesPageSize);
    const startIndex = (this.allMessagesCurrentPage - 1) * this.allMessagesPageSize;
    const endIndex = startIndex + this.allMessagesPageSize;
    this.paginatedAllMessages = this.filteredAllMessages.slice(startIndex, endIndex);
  }

  goToAllMessagesPage(page: number): void {
    if (page >= 1 && page <= this.allMessagesTotalPages) {
      this.allMessagesCurrentPage = page;
      this.updateAllMessagesPagination();
    }
  }

  getAllMessagesPageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.allMessagesCurrentPage - 2);
    const end = Math.min(this.allMessagesTotalPages, this.allMessagesCurrentPage + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  trackByAllMessageId(index: number, message: any): number {
    return message.messageId || message.id;
  }

  exportAllMessages(): void {
    // Implement export logic for all messages
    this.toastr.info('Export all messages feature coming soon', 'Info', {
      toastClass: 'toast toast-info',
      timeOut: 3000,
      closeButton: true,
      progressBar: true
    });
  }

  // Message operations
  refreshMessages(): void {
    this.loadPendingMessages();
    this.loadAllMessages();
  }

  createNewCampaign(): void {
    // Implement campaign creation logic
    this.toastr.info('Campaign creation feature coming soon', 'Info', {
      toastClass: 'toast toast-info',
      timeOut: 3000,
      closeButton: true,
      progressBar: true
    });
  }

  viewMessage(message: Message): void {
    // Open message details modal with fade animation
    this.selectedMessage = message;
    this.showMessageModal = true;
    // allow template to render then add the show class for transition
    setTimeout(() => this.modalFadeIn = true, 10);
  }

  closeMessageModal(): void {
    // Start fade out
    this.modalFadeIn = false;
    // After animation, remove modal from DOM
    setTimeout(() => {
      this.showMessageModal = false;
      this.selectedMessage = null;
    }, this.modalAnimationDurationMs);
  }

  // Wrapper helpers to call actions with selectedMessage safely from template
  approveSelectedMessage(): void {
    if (this.selectedMessage) {
      this.approveMessage(this.selectedMessage);
      this.closeMessageModal();
    }
  }

  cancelSelectedMessage(): void {
    if (this.selectedMessage) {
      this.cancelMessage(this.selectedMessage);
      this.closeMessageModal();
    }
  }

  // Approve a pending message
  approveMessage(message: Message): void {
    if (message.status !== 'PENDING') {
      this.toastr.warning('Only pending messages can be approved', 'Warning', {
        toastClass: 'toast toast-warning',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
      return;
    }

    this.messageService.approveMessage(message.messageId).subscribe({
      next: (response: MessageResponse) => {
        // Update the message in the local array
        const index = this.messages.findIndex(m => m.messageId === message.messageId);
        if (index !== -1) {
          this.messages[index] = this.mapApiResponseToMessage(response);
        }
        
        // Reload statistics from API to get accurate counts
        this.loadAllMessages();
        this.applyFilters();
        
        this.toastr.success(`Message #${message.messageId} approved and sent successfully`, 'Message Approved', {
          toastClass: 'toast toast-success',
          timeOut: 3000,
          closeButton: true,
          progressBar: true
        });
      },
      error: (error) => {
        this.toastr.error('Failed to approve message', 'Error', {
          toastClass: 'toast toast-error',
          timeOut: 5000,
          closeButton: true,
          progressBar: true
        });
      }
    });
  }

  // Cancel a pending message
  cancelMessage(message: Message): void {
    if (message.status !== 'PENDING') {
      this.toastr.warning('Only pending messages can be cancelled', 'Warning', {
        toastClass: 'toast toast-warning',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
      return;
    }

    const reason = prompt('Please enter the cancellation reason:');
    if (!reason || reason.trim() === '') {
      this.toastr.warning('Cancellation reason is required', 'Warning', {
        toastClass: 'toast toast-warning',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
      return;
    }

    this.messageService.cancelMessage(message.messageId, reason.trim()).subscribe({
      next: (response: MessageResponse) => {
        // Update the message in the local array
        const index = this.messages.findIndex(m => m.messageId === message.messageId);
        if (index !== -1) {
          this.messages[index] = this.mapApiResponseToMessage(response);
        }
        
        // Reload statistics from API to get accurate counts
        this.loadAllMessages();
        this.applyFilters();
        
        this.toastr.success(`Message #${message.messageId} cancelled successfully`, 'Message Cancelled', {
          toastClass: 'toast toast-success',
          timeOut: 3000,
          closeButton: true,
          progressBar: true
        });
      },
      error: (error) => {
        this.toastr.error('Failed to cancel message', 'Error', {
          toastClass: 'toast toast-error',
          timeOut: 5000,
          closeButton: true,
          progressBar: true
        });
      }
    });
  }

  resendMessage(message: Message): void {
    // For failed messages, we can try to approve them again
    if (message.status === 'FAILED') {
      this.toastr.info('Resending failed message...', 'Info', {
        toastClass: 'toast toast-info',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
      // This would require a new API endpoint for resending
      // For now, just show a message
    } else {
      this.toastr.warning('Only failed messages can be resent', 'Warning', {
        toastClass: 'toast toast-warning',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
    }
  }

  deleteMessage(messageId: number): void {
    if (confirm('Are you sure you want to delete this message?')) {
      this.messages = this.messages.filter(m => m.messageId !== messageId);
      this.applyFilters();
      // Note: For local deletion only, no API call needed for statistics
      
      this.toastr.success('Message deleted successfully', 'Success', {
        toastClass: 'toast toast-success',
        timeOut: 3000,
        closeButton: true,
        progressBar: true
      });
    }
  }

  exportMessages(): void {
    // Implement export logic
    this.toastr.info('Export feature coming soon', 'Info', {
      toastClass: 'toast toast-info',
      timeOut: 3000,
      closeButton: true,
      progressBar: true
    });
  }

  // Utility methods
  getMessagePreview(content: string): string {
    return content && content.length > 100 ? content.substring(0, 100) + '...' : content || '';
  }

  getCancellationReasonPreview(message: Message): string {
    const reason = message.cancellationReason || message.denialReason;
    if (!reason) return '';
    return reason.length > 50 ? reason.substring(0, 50) + '...' : reason;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'SENT': return 'status-sent';
      case 'DELIVERED': return 'status-delivered';
      case 'PENDING': return 'status-pending';
      case 'FAILED': return 'status-failed';
      default: return 'status-unknown';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'SENT': return 'fa-paper-plane';
      case 'DELIVERED': return 'fa-check-circle';
      case 'PENDING': return 'fa-clock';
      case 'FAILED': return 'fa-exclamation-triangle';
      default: return 'fa-question-circle';
    }
  }

  getPriorityClass(priority: string | undefined): string {
    return `priority-${priority || 'medium'}`;
  }

  getTimeAgo(date: string | Date | undefined): string {
    if (!date) return 'Unknown';
    
    const messageDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diff = now.getTime() - messageDate.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (minutes > 0) {
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  }

  trackByMessageId(index: number, message: Message): number {
    return message.messageId;
  }
}

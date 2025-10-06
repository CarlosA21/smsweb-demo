import { Component, OnInit } from '@angular/core';
import { HorisenSmsService } from '../services/Logic/Sms/horisen-sms.service';
import { ChartData, ChartOptions, ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { ToastrService } from 'ngx-toastr';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit {

  allmessages: any[] = [];
  messages: any[] = [];
  filteredMessages: any[] = [];
  paginatedMessages: any[] = [];
  selectedMessage: any = null;
  showExportOptions: boolean = false;

  // Chart properties
  chartType: 'pie' | 'doughnut' = 'pie';
  chartData: ChartData<'pie' | 'doughnut'> = {
    labels: ['Exitosos', 'Fallidos', 'Pendientes'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ['#28a745', '#dc3545', '#ffc107']
      }
    ]
  };
  chartOptions: ChartOptions<'pie' | 'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = context.dataset.data.reduce((a: any, b: any) => a + b, 0);
            const percentage = ((context.raw as number / total) * 100).toFixed(1);
            return `${context.label}: ${context.raw} (${percentage}%)`;
          }
        }
      }
    }
  };

  // Filter properties
  dateFrom: string = '';
  dateTo: string = '';
  statusFilter: string = '';
  searchTerm: string = '';

  // Pagination properties
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 0;

  // Sorting properties
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private smsService: HorisenSmsService,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.loadReports();
    this.setDefaultDateRange();
  }

  setDefaultDateRange() {
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    
    this.dateFrom = lastMonth.toISOString().split('T')[0];
    this.dateTo = today.toISOString().split('T')[0];
  }

  loadReports() {
    this.smsService.loadMessages().subscribe(
      messages => {
        // Mapear los mensajes al formato esperado por la tabla
        console.log('Mensajes recibidos del servicio:', messages);
        this.messages = (messages || []).map(msg => ({
          id: msg.id || msg.messageId,
          message: msg.message,
          phoneNumber: msg.phoneNumber,
          date: msg.date,
          user: typeof msg.user === 'object' ? (msg.user?.username || msg.user?.name || msg.user?.email || '') : msg.user,
          creditvalue: msg.creditvalue,
          status: msg.status,
          cancellationReason: msg.cancellationReason
        }));
        console.log('Mensajes mapeados:', this.messages);
        this.applyFilters();
        this.updateChartData();
      },
      error => {
        console.error('Error loading messages:', error);
        this.messages = [];
        this.applyFilters();
        
        this.toastr.error(
          'No se pudieron cargar los mensajes. Revisa tu conexión.',
          'Error de Carga ❌',
          {
            timeOut: 5000,
            progressBar: true,
            toastClass: 'ngx-toastr error-toast'
          }
        );
      }
    );
  }

  refreshData() {
    this.toastr.info(
      'Actualizando datos del reporte...',
      'Cargando 🔄',
      {
        timeOut: 2000,
        progressBar: true,
        toastClass: 'ngx-toastr info-toast'
      }
    );
    
    this.loadReports();
    
    // Show success notification after a delay
    setTimeout(() => {
      if (this.messages.length > 0) {
        this.toastr.success(
          `${this.messages.length} mensajes cargados correctamente`,
          'Datos Actualizados ✅',
          {
            timeOut: 3000,
            progressBar: true,
            toastClass: 'ngx-toastr success-toast'
          }
        );
      }
    }, 1000);
  }

  updateChartData() {
    const successCount = this.filteredMessages.filter(msg => msg.status === 'Enviado').length;
    const failedCount = this.filteredMessages.filter(msg => msg.status === 'Fallido').length;
    const pendingCount = this.filteredMessages.filter(msg => msg.status === 'Pendiente').length;
    
    this.chartData.datasets[0].data = [successCount, failedCount, pendingCount];
  }

  getSuccessCount(): number {
    return this.messages.filter(msg => msg.status === 'Enviado').length;
  }

  getFailedCount(): number {
    return this.messages.filter(msg => msg.status === 'Fallido').length;
  }

  getPendingCount(): number {
    return this.messages.filter(msg => msg.status === 'Pendiente').length;
  }

  getSuccessRate(): number {
    const total = this.messages.length;
    if (total === 0) return 0;
    const success = this.getSuccessCount();
    return Math.round((success / total) * 100);
  }

  changeChartType(type: string) {
    if (type === 'pie' || type === 'doughnut') {
      this.chartType = type;
    }
  }

  applyFilters() {
    // Mostrar todos los mensajes sin filtrar ni paginar
    this.filteredMessages = this.messages;
    this.paginatedMessages = this.messages;
    this.updateChartData();
  }

  clearFilters() {
    this.dateFrom = '';
    this.dateTo = '';
    this.statusFilter = '';
    this.searchTerm = '';
    this.currentPage = 1;
    this.applyFilters();
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredMessages.length / this.pageSize);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
    
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedMessages = this.filteredMessages.slice(startIndex, endIndex);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPages - 1);

    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredMessages.sort((a, b) => {
      let aValue = a[column];
      let bValue = b[column];

      // Handle different data types
      if (column === 'date') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      } else if (column === 'id' || column === 'creditvalue') {
        aValue = Number(aValue) || 0;
        bValue = Number(bValue) || 0;
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });

    this.updatePagination();
  }

  getSortIcon(column: string): string {
    if (this.sortColumn !== column) {
      return 'bi-arrow-down-up';
    }
    return this.sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Enviado':
        return 'status-success';
      case 'Fallido':
        return 'status-danger';
      case 'Pendiente':
        return 'status-warning';
      default:
        return 'status-secondary';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'Enviado':
        return 'bi-check-circle-fill';
      case 'Fallido':
        return 'bi-x-circle-fill';
      case 'Pendiente':
        return 'bi-clock-fill';
      default:
        return 'bi-question-circle-fill';
    }
  }

  formatDate(date: any): string {
    if (!date) return '';
    return new Date(date).toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  viewDetails(message: any) {
    this.selectedMessage = message;
    // If using Bootstrap modal, you can trigger it here
    // const modal = new bootstrap.Modal(document.getElementById('messageDetailsModal'));
    // modal.show();
  }

  resendMessage(message: any) {
    if (confirm(`¿Estás seguro de que deseas reenviar el mensaje a ${message.phoneNumber}?`)) {
      // Implementation for resending message
      console.log('Resending message:', message);
      
      // Here you would call your SMS service to resend
      // For now, just show a notification
      this.toastr.info(
        `Reenviando mensaje a ${message.phoneNumber}...`,
        'Procesando Reenvío 🔄',
        {
          timeOut: 3000,
          progressBar: true,
          toastClass: 'ngx-toastr info-toast'
        }
      );

      // Simulate API call (replace with actual service call)
      setTimeout(() => {
        this.toastr.success(
          `Mensaje reenviado exitosamente a ${message.phoneNumber}`,
          'Reenvío Exitoso ✅',
          {
            timeOut: 5000,
            progressBar: true,
            toastClass: 'ngx-toastr success-toast'
          }
        );
      }, 2000);
    }
  }

  exportData(format: string): void {
    switch (format) {
      case 'pdf':
        this.exportToPDF();
        break;
      case 'excel':
        this.exportToExcel();
        break;
    }
  }

  private exportToPDF() {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Header
      doc.setFontSize(20);
      doc.setTextColor(40, 116, 166);
      doc.text('Reporte de Mensajes SMS', pageWidth / 2, 20, { align: 'center' });
      
      // Date range
      const currentDate = new Date().toLocaleDateString('es-ES');
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generado el: ${currentDate}`, pageWidth - 20, 30, { align: 'right' });
      
      // Statistics
      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.text('Estadísticas Generales', 20, 45);
      
      const stats = [
        ['Total de Mensajes', this.messages.length.toString()],
        ['Mensajes Exitosos', this.getSuccessCount().toString()],
        ['Mensajes Fallidos', this.getFailedCount().toString()],
        ['Mensajes Pendientes', this.getPendingCount().toString()],
        ['Tasa de Éxito', `${this.getSuccessRate()}%`]
      ];
      
      autoTable(doc, {
        startY: 50,
        head: [['Métrica', 'Valor']],
        body: stats,
        theme: 'striped',
        headStyles: { fillColor: [40, 116, 166] },
        styles: { fontSize: 10 }
      });
      
      // Messages table
      const finalY = (doc as any).lastAutoTable.finalY || 50;
      doc.text('Detalle de Mensajes', 20, finalY + 20);
      
      const tableData = this.filteredMessages.map(msg => [
        msg.id?.toString() || '',
        this.formatDate(msg.date),
        msg.phoneNumber || '',
        (msg.message || '').substring(0, 30) + (msg.message?.length > 30 ? '...' : ''),
        msg.status || '',
        msg.user || '',
        msg.creditvalue?.toString() || '0'
      ]);
      
      autoTable(doc, {
        startY: finalY + 25,
        head: [['ID', 'Fecha', 'Número', 'Mensaje', 'Estado', 'Usuario', 'Créditos']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [40, 116, 166] },
        styles: { fontSize: 8 },
        columnStyles: {
          3: { cellWidth: 40 } // Message column wider
        }
      });
      
      // Save the PDF
      const fileName = `reporte-mensajes-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
      // Show success notification
      this.toastr.success(
        `Reporte PDF descargado como: ${fileName}`,
        'Exportación Exitosa 📄',
        {
          timeOut: 5000,
          progressBar: true,
          toastClass: 'ngx-toastr success-toast'
        }
      );
      
      console.log('PDF exported successfully');
    } catch (error) {
      console.error('Error exporting PDF:', error);
      this.toastr.error(
        'No se pudo generar el archivo PDF. Por favor, inténtalo de nuevo.',
        'Error de Exportación ❌',
        {
          timeOut: 5000,
          progressBar: true,
          toastClass: 'ngx-toastr error-toast'
        }
      );
    }
  }

  private exportToExcel() {
    try {
      // Create workbook
      const wb = XLSX.utils.book_new();
      
      // Statistics worksheet
      const statsData = [
        ['Métrica', 'Valor'],
        ['Total de Mensajes', this.messages.length],
        ['Mensajes Exitosos', this.getSuccessCount()],
        ['Mensajes Fallidos', this.getFailedCount()],
        ['Mensajes Pendientes', this.getPendingCount()],
        ['Tasa de Éxito (%)', this.getSuccessRate()],
        [''],
        ['Reporte generado el:', new Date().toLocaleString('es-ES')]
      ];
      
      const statsWS = XLSX.utils.aoa_to_sheet(statsData);
      
      // Style the header
      statsWS['A1'] = { v: 'Métrica', s: { font: { bold: true } } };
      statsWS['B1'] = { v: 'Valor', s: { font: { bold: true } } };
      
      XLSX.utils.book_append_sheet(wb, statsWS, 'Estadísticas');
      
      // Messages worksheet
      const messagesData = this.filteredMessages.map(msg => ({
        'ID': msg.id || '',
        'Fecha': this.formatDate(msg.date),
        'Número': msg.phoneNumber || '',
        'Mensaje': msg.message || '',
        'Estado': msg.status || '',
        'Usuario': msg.user || '',
        'Créditos': msg.creditvalue || 0
      }));
      
      const messagesWS = XLSX.utils.json_to_sheet(messagesData);
      
      // Auto-fit columns
      const colWidths = [
        { wch: 10 }, // ID
        { wch: 20 }, // Fecha
        { wch: 15 }, // Número
        { wch: 50 }, // Mensaje
        { wch: 12 }, // Estado
        { wch: 15 }, // Usuario
        { wch: 10 }  // Créditos
      ];
      messagesWS['!cols'] = colWidths;
      
      XLSX.utils.book_append_sheet(wb, messagesWS, 'Mensajes');
      
      // Save the file
      const fileName = `reporte-mensajes-${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);
      
      // Show success notification
      this.toastr.success(
        `Reporte Excel descargado como: ${fileName}`,
        'Exportación Exitosa 📊',
        {
          timeOut: 5000,
          progressBar: true,
          toastClass: 'ngx-toastr success-toast'
        }
      );
      
      console.log('Excel exported successfully');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      this.toastr.error(
        'No se pudo generar el archivo Excel. Por favor, inténtalo de nuevo.',
        'Error de Exportación ❌',
        {
          timeOut: 5000,
          progressBar: true,
          toastClass: 'ngx-toastr error-toast'
        }
      );
    }
  }

  // Math object for template
  Math = Math;
}

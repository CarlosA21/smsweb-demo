import { Component, OnInit } from '@angular/core';
import { PaymentService } from '../services/Logic/Payment/payment.service';
import { ChartData, ChartOptions } from 'chart.js';
import { HorisenSmsService } from '../services/Logic/Sms/horisen-sms.service';

@Component({
  selector: 'app-quickaccess',
  templateUrl: './quickaccess.component.html',
  styleUrls: ['./quickaccess.component.scss']
})
export class QuickaccessComponent implements OnInit {

  messages: any[] = [];
  creditBalance = 0;

  chartData: ChartData<'pie'> = {
    labels: ['Successful', 'Failed', 'Pending'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ['#007bff', '#dc3545', '#ffc107'],
        borderWidth: 0,
        hoverOffset: 4
      }
    ]
  };

  chartOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false // We'll use custom legend
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = Math.round((context.raw as number / total) * 100);
            return `${context.label}: ${context.raw} (${percentage}%)`;
          }
        }
      }
    }
  };

  constructor(
    private paymentService: PaymentService, 
    private smsService: HorisenSmsService
  ) { } 

  ngOnInit(): void {
    this.loadCredits();
    this.loadReports();
  }

  getCurrentTime(): string {
    return new Date().toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  loadCredits(): void {
    this.paymentService.getCreditBalance().subscribe(
      (credits) => {
        this.creditBalance = credits;
        console.log('Credits:', credits);
      },
      (error) => {
        console.error('Error fetching credits:', error);
      }
    );
  }

  loadReports(): void {
    this.smsService.loadMessages().subscribe(
      messages => {
        this.messages = messages;
        this.updateChartData();
        console.log('Messages loaded:', this.messages);
      },
      error => {
        console.error('Error loading messages:', error);
      }
    );
  }

  updateChartData(): void {
    const successCount = this.messages.filter(msg => msg.status === 'success').length;
    const failedCount = this.messages.filter(msg => msg.status === 'failed').length;
    const pendingCount = this.messages.filter(msg => msg.status === 'pending').length;
    
    this.chartData.datasets[0].data = [successCount, failedCount, pendingCount];
  }
}

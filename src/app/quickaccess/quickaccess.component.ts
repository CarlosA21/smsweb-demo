import { Component } from '@angular/core';
import { PaymentService } from '../services/Logic/Payment/payment.service';
import { ChartData, ChartOptions } from 'chart.js';
import { HorisenSmsService } from '../services/Logic/Sms/horisen-sms.service';


@Component({
  selector: 'app-quickaccess',
  templateUrl: './quickaccess.component.html',
  styleUrls: ['./quickaccess.component.scss']
})
export class QuickaccessComponent {


  messages: any[] = [];

  chartData: ChartData<'pie'> = {
    labels: ['Success', 'Failed'],
    datasets: [
      {
        data: [0, 0],
        backgroundColor: ['#4caf50', '#f44336']
      }
    ]
  };
  chartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.label}: ${context.raw}`;
          }
        }
      }
    }
  };
  creditBalance = 0;
  constructor(private paymentService: PaymentService, private smsService: HorisenSmsService) { } 

  ngOnInit() {
         
    this.loadCredits();
    this.loadReports();

  }


  loadCredits() {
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
  loadReports() {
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

  updateChartData() {
    const successCount = this.messages.filter(msg => msg.status === 'success').length;
    const failedCount = this.messages.filter(msg => msg.status === 'failed').length;
    this.chartData.datasets[0].data = [successCount, failedCount];
  }
}

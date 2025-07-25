import { Component, OnInit } from '@angular/core';
import { HorisenSmsService } from '../services/Logic/Sms/horisen-sms.service';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
})
export class ReportsComponent implements OnInit {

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

  constructor(private smsService: HorisenSmsService) { }

  ngOnInit() {
    this.loadReports();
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

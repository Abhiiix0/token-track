import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PatientLayout } from '../../components/patient-layout/patient-layout';
import { PatientTicket } from '../../services/ticket.service';

@Component({
  selector: 'app-ticket',
  imports: [PatientLayout, RouterLink],
  templateUrl: './ticket.html',
})
export class Ticket {
  code = input.required<string>(); // from /ticket/:code
  ticket = httpResource<PatientTicket>(() => `/api/tickets/${encodeURIComponent(this.code())}`);
}

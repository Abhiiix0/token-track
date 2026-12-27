import { httpResource } from '@angular/common/http';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClinicHeader } from '../../components/clinic-header/clinic-header';
import { TicketNote } from '../../components/ticket-note/ticket-note';
import { QueueTicket, TicketStatus } from '../../services/ticket.service';

@Component({
  selector: 'app-history',
  imports: [ClinicHeader, FormsModule, TicketNote],
  templateUrl: './history.html',
})
export class History {
  date = signal(new Date().toLocaleDateString('en-CA')); // today as YYYY-MM-DD
  status = signal<TicketStatus>('DONE');
  search = signal('');

  // runs again whenever the date or status changes
  tickets = httpResource<QueueTicket[]>(() =>
    this.date()
      ? { url: '/api/admin/tickets', params: { date: this.date(), status: this.status() } }
      : undefined,
  );

  // the search box filters what is already loaded
  matches = computed(() => {
    if (!this.tickets.hasValue()) return [];
    const q = this.search().trim().toLowerCase();
    return this.tickets
      .value()
      .filter(t => [t.patientName, t.phone, t.lookupCode].some(v => v.toLowerCase().includes(q)));
  });
}

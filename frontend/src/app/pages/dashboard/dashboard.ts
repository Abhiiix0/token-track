import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ClinicHeader } from '../../components/clinic-header/clinic-header';
import { JoinQr } from '../../components/join-qr/join-qr';
import { TicketNote } from '../../components/ticket-note/ticket-note';
import { User, errorMessage } from '../../services/auth.service';
import { QueueTicket, TicketService, TicketStatus } from '../../services/ticket.service';

@Component({
  selector: 'app-dashboard',
  imports: [ClinicHeader, JoinQr, RouterLink, TicketNote],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private api = inject(TicketService);

  user = httpResource<User>(() => '/api/auth/me'); // for the join link
  tickets = httpResource<QueueTicket[]>(() => '/api/admin/tickets');

  private all = computed(() => (this.tickets.hasValue() ? this.tickets.value() : []));
  serving = computed(() => this.all().find(t => t.status === 'SERVING'));
  waiting = computed(() => this.all().filter(t => t.status === 'WAITING'));
  skipped = computed(() => this.all().filter(t => t.status === 'SKIPPED'));
  done = computed(() => this.all().filter(t => t.status === 'DONE'));

  error = signal('');
  busy = signal(false); // stops double clicks while a change is saving

  callNext() {
    this.run(this.api.callNext());
  }

  setStatus(ticket: QueueTicket, status: TicketStatus) {
    if (status === 'REMOVED' && !confirm(`Remove token ${ticket.tokenNumber} from the queue?`)) return;
    this.run(this.api.setStatus(ticket.id, status));
  }

  refresh() {
    this.error.set('');
    this.tickets.reload();
  }

  private run(request: Observable<unknown>) {
    this.error.set('');
    this.busy.set(true);

    request.subscribe({
      next: () => {
        this.busy.set(false);
        this.tickets.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
        this.tickets.reload();
      },
    });
  }
}

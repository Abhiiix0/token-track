import { httpResource } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PatientLayout } from '../../components/patient-layout/patient-layout';
import { errorMessage } from '../../services/auth.service';
import { TicketService } from '../../services/ticket.service';

@Component({
  selector: 'app-join',
  imports: [FormsModule, PatientLayout],
  templateUrl: './join.html',
})
export class Join {
  private tickets = inject(TicketService);
  private router = inject(Router);

  slug = input.required<string>(); // from /join/:slug
  clinic = httpResource<{ id: number; name: string }>(
    () => `/api/clinics/${encodeURIComponent(this.slug())}`,
  );

  name = signal('');
  phone = signal('');
  code = signal('');
  error = signal('');
  loading = signal(false);

  submit() {
    if (!this.clinic.hasValue()) return;
    this.error.set('');
    this.loading.set(true);

    this.tickets.join(this.clinic.value().id, { name: this.name(), phone: this.phone() }).subscribe({
      next: ticket => this.router.navigate(['/ticket', ticket.lookupCode]),
      error: err => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  findTicket() {
    const code = this.code().trim().toUpperCase();
    if (code) this.router.navigate(['/ticket', code]);
  }
}

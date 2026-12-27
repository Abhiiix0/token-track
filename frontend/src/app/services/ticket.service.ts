import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export type TicketStatus = 'WAITING' | 'SERVING' | 'DONE' | 'SKIPPED' | 'REMOVED';

// a row on the clinic's dashboard
export interface QueueTicket {
  id: number;
  tokenNumber: number;
  patientName: string;
  phone: string;
  lookupCode: string;
  note: string | null;
  status: TicketStatus;
}

// what a patient sees
export interface PatientTicket {
  lookupCode: string;
  tokenNumber: number;
  patientName: string;
  status: TicketStatus;
  expired: boolean;
  clinic: { id: number; name: string; slug: string };
  nowServing: number | null;
  peopleAhead: number;
  estimatedMinutes: number;
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);

  join(clinicId: number, data: { name: string; phone: string }) {
    return this.http.post<{ tokenNumber: number; lookupCode: string }>(
      `/api/clinics/${clinicId}/tickets`,
      data,
    );
  }

  callNext() {
    return this.http.post<QueueTicket>('/api/admin/queue/next', {});
  }

  saveNote(id: number, note: string) {
    return this.http.patch<{ id: number; note: string | null }>(`/api/admin/tickets/${id}/note`, { note });
  }

  setStatus(id: number, status: TicketStatus) {
    return this.http.patch<QueueTicket>(`/api/admin/tickets/${id}`, { status });
  }
}

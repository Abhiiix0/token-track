import { Component, inject, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { errorMessage } from '../../services/auth.service';
import { TicketService } from '../../services/ticket.service';

// shows a ticket's note and lets the doctor add or change it
@Component({
  selector: 'app-ticket-note',
  imports: [FormsModule],
  templateUrl: './ticket-note.html',
})
export class TicketNote {
  private api = inject(TicketService);

  ticketId = input.required<number>();
  note = input<string | null>(null);

  saved = linkedSignal(() => this.note()); // shown text, updated after saving
  editing = signal(false);
  draft = signal('');
  saving = signal(false);
  error = signal('');

  edit() {
    this.draft.set(this.saved() ?? '');
    this.error.set('');
    this.editing.set(true);
  }

  save() {
    this.saving.set(true);
    this.error.set('');

    this.api.saveNote(this.ticketId(), this.draft()).subscribe({
      next: res => {
        this.saved.set(res.note);
        this.saving.set(false);
        this.editing.set(false);
      },
      error: err => {
        this.error.set(errorMessage(err));
        this.saving.set(false);
      },
    });
  }
}

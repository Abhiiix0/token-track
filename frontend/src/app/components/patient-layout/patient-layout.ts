import { Component } from '@angular/core';

// frame for the screens patients see on their phone
@Component({
  selector: 'app-patient-layout',
  template: `
    <div class="min-h-dvh">
      <header class="bg-petrol px-6 py-4 text-white">
        <p class="mx-auto max-w-sm font-display text-xl font-extrabold">QueueLive</p>
      </header>
      <main class="mx-auto max-w-sm px-6 py-10">
        <ng-content />
      </main>
    </div>
  `,
})
export class PatientLayout {}

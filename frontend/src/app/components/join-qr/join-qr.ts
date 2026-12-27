import { Component, computed, input, resource, signal } from '@angular/core';
import { toDataURL } from 'qrcode';

// the QR code and link a clinic gives to patients
@Component({
  selector: 'app-join-qr',
  templateUrl: './join-qr.html',
})
export class JoinQr {
  slug = input.required<string>();

  link = computed(() => `${location.origin}/join/${this.slug()}`);
  qr = resource({
    params: () => this.link(),
    loader: ({ params }) => toDataURL(params, { width: 320, margin: 1 }),
  });
  copied = signal(false);

  async copy() {
    await navigator.clipboard.writeText(this.link());
    this.copied.set(true);
  }
}

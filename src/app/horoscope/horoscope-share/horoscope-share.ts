import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { ChineseHoroscope, HoroscopeEntry } from '../../models/horoscope';
import {
  buildFacebookShareUrl,
  buildHoroscopeShareText,
  buildWhatsAppShareUrl,
  buildXShareUrl,
} from '../../models/horoscope-share';
import { HoroscopeShareService, ShareActionResult } from '../../services/horoscope-share-service';

interface ShareFeedback {
  readonly kind: 'success' | 'error';
  readonly text: string;
}

@Component({
  selector: 'app-horoscope-share',
  styleUrl: './horoscope-share.css',
  templateUrl: './horoscope-share.html',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class HoroscopeShare {
  private readonly shareService = inject(HoroscopeShareService);

  readonly horoscope = input.required<ChineseHoroscope>();
  readonly entry = input<HoroscopeEntry | null>(null);
  readonly closed = output<void>();

  protected readonly shareText = computed(() =>
    buildHoroscopeShareText(this.horoscope(), this.entry()),
  );

  private readonly pageUrl = this.shareService.getCurrentPageUrl();

  protected readonly facebookUrl = computed(() =>
    buildFacebookShareUrl(this.shareText(), this.pageUrl),
  );
  protected readonly xUrl = computed(() => buildXShareUrl(this.shareText(), this.pageUrl));
  protected readonly whatsAppUrl = computed(() =>
    buildWhatsAppShareUrl(this.shareText(), this.pageUrl),
  );

  protected readonly canNativeShare = this.shareService.canNativeShare();
  protected readonly isBusy = signal(false);

  // Clear stale status messages when the active sign or quote changes
  protected readonly feedback = linkedSignal<string, ShareFeedback | null>({
    source: this.shareText,
    computation: () => null,
  });

  protected async onNativeShare(): Promise<void> {
    if (this.isBusy()) {
      return;
    }
    this.isBusy.set(true);
    try {
      const result = await this.shareService.shareNative(this.horoscope(), this.entry());
      this.applyActionResult(result);
    } finally {
      this.isBusy.set(false);
    }
  }

  protected async onInstagramShare(): Promise<void> {
    if (this.isBusy()) {
      return;
    }
    this.isBusy.set(true);
    try {
      const result = await this.shareService.shareToInstagram(this.horoscope(), this.entry());
      this.applyActionResult(result);
    } finally {
      this.isBusy.set(false);
    }
  }

  protected async onCopyText(): Promise<void> {
    const copied = await this.shareService.copyText(this.shareText());
    this.feedback.set(
      copied
        ? { kind: 'success', text: 'Horoscope text copied to clipboard.' }
        : { kind: 'error', text: 'Could not copy text. Try copying from the preview above.' },
    );
  }

  protected async onDownloadCard(): Promise<void> {
    if (this.isBusy()) {
      return;
    }
    this.isBusy.set(true);
    try {
      const result = await this.shareService.downloadShareCard(this.horoscope(), this.entry());
      this.applyActionResult(result);
    } finally {
      this.isBusy.set(false);
    }
  }

  protected onFacebookClick(): void {
    void this.shareService.copyText(this.shareText()).then((copied) => {
      this.feedback.set({
        kind: 'success',
        text: copied
          ? 'Opened Facebook share and copied your caption.'
          : 'Opened Facebook share in a new tab.',
      });
    });
  }

  protected onClose(): void {
    this.closed.emit();
  }

  protected onEscape(): void {
    this.closed.emit();
  }

  private applyActionResult(result: ShareActionResult): void {
    if (result.status === 'cancelled' || !result.message) {
      return;
    }
    this.feedback.set({
      kind: result.status === 'error' ? 'error' : 'success',
      text: result.message,
    });
  }
}

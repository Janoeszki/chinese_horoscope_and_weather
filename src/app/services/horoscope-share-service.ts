import { DOCUMENT, inject, Service } from '@angular/core';
import { ChineseHoroscope, HoroscopeEntry } from '../models/horoscope';
import {
  buildHoroscopeShareText,
  buildShareCardFilename,
  ELEMENT_CARD_THEMES,
  isPublicHttpUrl,
} from '../models/horoscope-share';

export interface ShareActionResult {
  readonly status: 'shared' | 'downloaded' | 'copied' | 'cancelled' | 'error';
  readonly message: string;
}

@Service()
export class HoroscopeShareService {
  private readonly document = inject(DOCUMENT);

  getCurrentPageUrl(): string {
    return this.document.defaultView?.location?.href ?? '';
  }

  canNativeShare(): boolean {
    const nav = this.document.defaultView?.navigator;
    return typeof nav?.share === 'function';
  }

  canShareFiles(files: File[]): boolean {
    const nav = this.document.defaultView?.navigator;
    if (typeof nav?.canShare !== 'function') {
      return false;
    }

    try {
      return nav.canShare({ files });
    } catch {
      return false;
    }
  }

  async copyText(text: string): Promise<boolean> {
    const nav = this.document.defaultView?.navigator;
    if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
      try {
        await nav.clipboard.writeText(text);
        return true;
      } catch {
        // Fall back to execCommand when clipboard permission is blocked
      }
    }

    const body = this.document.body;
    if (!body) {
      return false;
    }

    const textarea = this.document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    body.appendChild(textarea);

    try {
      textarea.select();
      return this.document.execCommand('copy');
    } catch {
      return false;
    } finally {
      textarea.remove();
    }
  }

  async generateShareCardBlob(
    horoscope: ChineseHoroscope,
    entry: HoroscopeEntry | null,
  ): Promise<Blob | null> {
    const canvas = this.document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }

    const theme = ELEMENT_CARD_THEMES[horoscope.element];
    const size = 1080;
    const fontStack = "PingFang SC, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

    const bgGradient = ctx.createLinearGradient(0, 0, size, size);
    bgGradient.addColorStop(0, theme.surface);
    bgGradient.addColorStop(1, '#f7f7f7');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, size, size);

    const cardX = 72;
    const cardY = 72;
    const cardWidth = size - cardX * 2;
    const cardHeight = size - cardY * 2;

    ctx.save();
    this.roundedRectPath(ctx, cardX, cardY, cardWidth, cardHeight, 36);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#e5e5e5';
    ctx.stroke();
    ctx.clip();

    // Top accent stripe clipped cleanly inside the rounded card
    ctx.fillStyle = theme.accent;
    ctx.fillRect(cardX, cardY, cardWidth, 16);
    ctx.restore();

    const innerX = cardX + 64;
    const innerWidth = cardWidth - 128;
    let cursorY = cardY + 84;

    ctx.fillStyle = theme.accentDark;
    ctx.font = `700 26px ${fontStack}`;
    ctx.textBaseline = 'top';
    ctx.fillText('CHINESE HOROSCOPE', innerX, cursorY);

    // Element pill on the right of the card header
    const badgeLabel = `Element: ${horoscope.element}`;
    ctx.font = `600 26px ${fontStack}`;
    const badgeTextWidth = ctx.measureText(badgeLabel).width;
    const badgePadX = 24;
    const badgeWidth = badgeTextWidth + badgePadX * 2;
    const badgeHeight = 48;
    const badgeX = cardX + cardWidth - 64 - badgeWidth;
    const badgeY = cursorY - 8;

    this.roundedRectPath(ctx, badgeX, badgeY, badgeWidth, badgeHeight, 24);
    ctx.fillStyle = theme.badgeBg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = theme.badgeBorder;
    ctx.stroke();

    ctx.fillStyle = theme.badgeText;
    ctx.fillText(badgeLabel, badgeX + badgePadX, badgeY + 11);

    cursorY += 72;

    ctx.fillStyle = '#191919';
    ctx.font = `700 68px ${fontStack}`;
    ctx.fillText(`${horoscope.element} ${horoscope.animal}`, innerX, cursorY);
    cursorY += 78;

    ctx.fillStyle = '#565656';
    ctx.font = `500 40px ${fontStack}`;
    ctx.fillText(horoscope.chineseName, innerX, cursorY);
    cursorY += 54;

    if (horoscope.zodiacYear !== null) {
      ctx.fillStyle = '#565656';
      ctx.font = `500 28px ${fontStack}`;
      ctx.fillText(`Chinese zodiac year: ${horoscope.zodiacYear}`, innerX, cursorY);
      cursorY += 54;
    } else {
      cursorY += 14;
    }

    ctx.fillStyle = '#565656';
    ctx.font = `400 30px ${fontStack}`;
    cursorY = this.drawWrappedText(ctx, horoscope.elementSummary, innerX, cursorY, innerWidth, 44, 3);
    cursorY += 32;

    const traits = [...horoscope.animalTraits, ...horoscope.elementTraits];
    cursorY = this.drawTraitPills(ctx, traits, innerX, cursorY, innerWidth, fontStack);
    cursorY += 36;

    if (entry) {
      const entryLabel = `${entry.source === 'animal' ? 'Animal' : 'Element'} ${entry.kind}`.toUpperCase();
      const entryText = entry.kind === 'quote' ? `"${entry.text}"` : entry.text;

      ctx.font = `${entry.kind === 'quote' ? 'italic ' : ''}400 29px ${fontStack}`;
      const wrappedLines = this.wrapText(ctx, entryText, innerWidth - 64, 4);
      const boxHeight = 84 + wrappedLines.length * 42 + 28;
      const maxBoxBottom = cardY + cardHeight - 96;
      const safeBoxHeight = Math.min(boxHeight, Math.max(140, maxBoxBottom - cursorY));

      ctx.save();
      this.roundedRectPath(ctx, innerX, cursorY, innerWidth, safeBoxHeight, 18);
      ctx.fillStyle = '#f7f7f7';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e5e5e5';
      ctx.stroke();
      ctx.clip();

      ctx.fillStyle = theme.accent;
      ctx.fillRect(innerX, cursorY, 10, safeBoxHeight);
      ctx.restore();

      ctx.fillStyle = theme.accentDark;
      ctx.font = `700 22px ${fontStack}`;
      ctx.fillText(entryLabel, innerX + 32, cursorY + 26);

      ctx.fillStyle = '#191919';
      ctx.font = `${entry.kind === 'quote' ? 'italic ' : ''}400 29px ${fontStack}`;
      let lineY = cursorY + 68;
      for (const line of wrappedLines) {
        if (lineY + 34 > cursorY + safeBoxHeight - 16) {
          break;
        }
        ctx.fillText(line, innerX + 32, lineY);
        lineY += 42;
      }
    }

    ctx.fillStyle = '#666666';
    ctx.font = `600 24px ${fontStack}`;
    ctx.fillText('Storms & Dragons | Forecast & Fortune', innerX, cardY + cardHeight - 60);

    return new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  downloadBlob(blob: Blob, filename: string): void {
    const view = this.document.defaultView;
    const urlApi = view?.URL ?? URL;
    const objectUrl = urlApi.createObjectURL(blob);

    const anchor = this.document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.style.display = 'none';
    this.document.body?.appendChild(anchor);
    anchor.click();
    anchor.remove();

    urlApi.revokeObjectURL(objectUrl);
  }

  async shareNative(
    horoscope: ChineseHoroscope,
    entry: HoroscopeEntry | null,
  ): Promise<ShareActionResult> {
    const nav = this.document.defaultView?.navigator;
    if (typeof nav?.share !== 'function') {
      return {
        status: 'error',
        message: 'Could not open the device share sheet.',
      };
    }

    const text = buildHoroscopeShareText(horoscope, entry);
    const title = `${horoscope.element} ${horoscope.animal} | Storms & Dragons`;
    const filename = buildShareCardFilename(horoscope);

    try {
      const blob = await this.generateShareCardBlob(horoscope, entry);
      if (blob) {
        const file = new File([blob], filename, { type: 'image/png' });
        if (this.canShareFiles([file])) {
          await nav.share({ title, text, files: [file] });
          return { status: 'shared', message: 'Opened share sheet.' };
        }
      }

      const pageUrl = this.getCurrentPageUrl();
      const shareData: ShareData = isPublicHttpUrl(pageUrl)
        ? { title, text, url: pageUrl }
        : { title, text };

      await nav.share(shareData);
      return { status: 'shared', message: 'Opened share sheet.' };
    } catch (error) {
      if (this.isAbortError(error)) {
        return { status: 'cancelled', message: '' };
      }
      return {
        status: 'error',
        message: 'Could not open the device share sheet.',
      };
    }
  }

  async shareToInstagram(
    horoscope: ChineseHoroscope,
    entry: HoroscopeEntry | null,
  ): Promise<ShareActionResult> {
    const text = buildHoroscopeShareText(horoscope, entry);
    const filename = buildShareCardFilename(horoscope);
    const blob = await this.generateShareCardBlob(horoscope, entry);

    if (blob && this.canNativeShare()) {
      const file = new File([blob], filename, { type: 'image/png' });
      if (this.canShareFiles([file])) {
        const nav = this.document.defaultView?.navigator;
        try {
          await nav!.share({
            title: `${horoscope.element} ${horoscope.animal} | Storms & Dragons`,
            text,
            files: [file],
          });
          return { status: 'shared', message: 'Opened share sheet.' };
        } catch (error) {
          if (this.isAbortError(error)) {
            return { status: 'cancelled', message: '' };
          }
          // Fall through to download + copy if native share fails on this device
        }
      }
    }

    let downloaded = false;
    if (blob) {
      this.downloadBlob(blob, filename);
      downloaded = true;
    }

    const copied = await this.copyText(text);

    if (downloaded && copied) {
      return {
        status: 'downloaded',
        message: 'Share card saved and caption copied. Upload it on Instagram.',
      };
    }
    if (downloaded) {
      return {
        status: 'downloaded',
        message: 'Share card saved. Upload it on Instagram.',
      };
    }
    if (copied) {
      return {
        status: 'copied',
        message: 'Caption copied. Paste it when posting to Instagram.',
      };
    }
    return {
      status: 'error',
      message: 'Could not prepare Instagram share. Try copying the text manually.',
    };
  }

  async downloadShareCard(
    horoscope: ChineseHoroscope,
    entry: HoroscopeEntry | null,
  ): Promise<ShareActionResult> {
    const blob = await this.generateShareCardBlob(horoscope, entry);
    if (!blob) {
      return {
        status: 'error',
        message: 'Could not generate share card image in this browser.',
      };
    }

    this.downloadBlob(blob, buildShareCardFilename(horoscope));
    return {
      status: 'downloaded',
      message: 'Share card PNG downloaded.',
    };
  }

  private isAbortError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'name' in error &&
      (error as { name: unknown }).name === 'AbortError'
    );
  }

  private roundedRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ): void {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, radius);
      return;
    }
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  private wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    maxLines: number,
  ): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          lines.push(currentLine);
        }
        currentLine = word;
        if (lines.length === maxLines - 1) {
          break;
        }
      }
    }

    if (currentLine && lines.length < maxLines) {
      lines.push(currentLine);
    }
    return lines;
  }

  private drawWrappedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    startY: number,
    maxWidth: number,
    lineHeight: number,
    maxLines: number,
  ): number {
    const lines = this.wrapText(ctx, text, maxWidth, maxLines);
    let y = startY;
    for (const line of lines) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  private drawTraitPills(
    ctx: CanvasRenderingContext2D,
    traits: readonly string[],
    startX: number,
    startY: number,
    maxWidth: number,
    fontStack: string,
  ): number {
    ctx.font = `500 24px ${fontStack}`;
    let x = startX;
    let y = startY;
    const pillHeight = 44;
    const padX = 20;
    const gap = 12;

    for (const trait of traits) {
      const textWidth = ctx.measureText(trait).width;
      const pillWidth = textWidth + padX * 2;
      if (x + pillWidth > startX + maxWidth && x > startX) {
        x = startX;
        y += pillHeight + gap;
      }

      this.roundedRectPath(ctx, x, y, pillWidth, pillHeight, 22);
      ctx.fillStyle = '#f7f7f7';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#d9d9d9';
      ctx.stroke();

      ctx.fillStyle = '#191919';
      ctx.fillText(trait, x + padX, y + 10);

      x += pillWidth + gap;
    }

    return y + pillHeight;
  }
}

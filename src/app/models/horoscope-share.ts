import { ChineseElement, ChineseHoroscope, HoroscopeEntry } from './horoscope';

export interface ElementCardTheme {
  readonly accent: string;
  readonly accentDark: string;
  readonly surface: string;
  readonly badgeBg: string;
  readonly badgeText: string;
  readonly badgeBorder: string;
}

export const ELEMENT_CARD_THEMES: Readonly<Record<ChineseElement, ElementCardTheme>> = {
  Wood: {
    accent: '#047857',
    accentDark: '#065f46',
    surface: '#ecfdf5',
    badgeBg: '#ecfdf5',
    badgeText: '#065f46',
    badgeBorder: '#047857',
  },
  Fire: {
    accent: '#b91c1c',
    accentDark: '#991b1b',
    surface: '#fef2f2',
    badgeBg: '#fef2f2',
    badgeText: '#991b1b',
    badgeBorder: '#b91c1c',
  },
  Earth: {
    accent: '#b45309',
    accentDark: '#92400e',
    surface: '#fffbeb',
    badgeBg: '#fffbeb',
    badgeText: '#92400e',
    badgeBorder: '#b45309',
  },
  Metal: {
    accent: '#475569',
    accentDark: '#334155',
    surface: '#f1f5f9',
    badgeBg: '#f1f5f9',
    badgeText: '#334155',
    badgeBorder: '#475569',
  },
  Water: {
    accent: '#1d4ed8',
    accentDark: '#1e40af',
    surface: '#eff6ff',
    badgeBg: '#eff6ff',
    badgeText: '#1e40af',
    badgeBorder: '#1d4ed8',
  },
};

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]', '0.0.0.0']);

export function isPublicHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    return !LOCAL_HOSTNAMES.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function buildHoroscopeShareText(
  horoscope: ChineseHoroscope,
  entry: HoroscopeEntry | null,
): string {
  const yearSuffix =
    horoscope.zodiacYear !== null ? `, Chinese zodiac year ${horoscope.zodiacYear}` : '';
  const header = `My Chinese Horoscope: ${horoscope.element} ${horoscope.animal} (Element: ${horoscope.element})${yearSuffix}`;
  const traits = [...horoscope.animalTraits, ...horoscope.elementTraits].join(', ');

  const lines = [header, horoscope.elementSummary, `Traits: ${traits}`];

  if (entry) {
    lines.push(entry.kind === 'quote' ? `"${entry.text}"` : entry.text);
  }

  lines.push(
    `#ChineseHoroscope #${horoscope.element}${horoscope.animal} #${horoscope.element}Element`,
  );

  return lines.join('\n\n');
}

export function buildShareCardFilename(horoscope: ChineseHoroscope): string {
  return `${horoscope.element.toLowerCase()}-${horoscope.animal.toLowerCase()}-horoscope.png`;
}

export function buildFacebookShareUrl(shareText: string, pageUrl: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}&quote=${encodeURIComponent(shareText)}`;
}

export function buildXShareUrl(shareText: string, pageUrl?: string): string {
  let url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
  if (pageUrl && isPublicHttpUrl(pageUrl)) {
    url += `&url=${encodeURIComponent(pageUrl)}`;
  }
  return url;
}

export function buildWhatsAppShareUrl(shareText: string, pageUrl?: string): string {
  const payload =
    pageUrl && isPublicHttpUrl(pageUrl) ? `${shareText}\n\n${pageUrl}` : shareText;
  return `https://wa.me/?text=${encodeURIComponent(payload)}`;
}

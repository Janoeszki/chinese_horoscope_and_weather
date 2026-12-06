import { ChineseHoroscope, HoroscopeEntry } from './horoscope';
import {
  buildFacebookShareUrl,
  buildHoroscopeShareText,
  buildShareCardFilename,
  buildWhatsAppShareUrl,
  buildXShareUrl,
  isPublicHttpUrl,
} from './horoscope-share';

const SAMPLE_HOROSCOPE: ChineseHoroscope = {
  birthDate: '2024-06-15',
  zodiacYear: 2024,
  animal: 'Dragon',
  element: 'Wood',
  chineseName: '木龙',
  elementSummary: 'Wood adds growth, flexibility, and a cooperative outlook to your sign.',
  animalTraits: ['Ambitious', 'Charismatic', 'Visionary'],
  elementTraits: ['Growth-minded', 'Cooperative', 'Creative'],
  matches: {
    jobs: ['Creative director', 'Architect', 'Executive leader', 'Urban planner', 'Educator'],
    friends: ['Rat', 'Monkey', 'Rabbit'],
    romantic: ['Rooster', 'Rat', 'Monkey'],
    hobbies: ['Public speaking', 'Sailing', 'Screenwriting', 'Bonsai care', 'Language learning'],
  },
  famousPeople: [
    { name: 'Keanu Reeves', birthDate: '1964-09-02', birthYear: 1964, role: 'Actor' },
  ],
};

const SAMPLE_QUOTE: HoroscopeEntry = {
  id: 'dragon-quote-1',
  kind: 'quote',
  source: 'animal',
  text: 'Big horizons reward those who build wings before they jump.',
};

const SAMPLE_FEATURE: HoroscopeEntry = {
  id: 'wood-feature-1',
  kind: 'feature',
  source: 'element',
  text: 'Wood energy encourages steady personal growth, learning, and generous teamwork.',
};

describe('horoscope-share helpers', () => {
  it('builds share text with zodiac year, summary, traits, quote, and hashtags', () => {
    const text = buildHoroscopeShareText(SAMPLE_HOROSCOPE, SAMPLE_QUOTE);

    expect(text).toContain('My Chinese Horoscope: Wood Dragon (Element: Wood), Chinese zodiac year 2024');
    expect(text).toContain(SAMPLE_HOROSCOPE.elementSummary);
    expect(text).toContain('Traits: Ambitious, Charismatic, Visionary, Growth-minded, Cooperative, Creative');
    expect(text).toContain(`"${SAMPLE_QUOTE.text}"`);
    expect(text).toContain('#ChineseHoroscope #WoodDragon #WoodElement');
  });

  it('omits zodiac year when null and formats features without quotes', () => {
    const manualHoroscope: ChineseHoroscope = {
      ...SAMPLE_HOROSCOPE,
      birthDate: null,
      zodiacYear: null,
    };

    const text = buildHoroscopeShareText(manualHoroscope, SAMPLE_FEATURE);

    expect(text).toContain('My Chinese Horoscope: Wood Dragon (Element: Wood)');
    expect(text).not.toContain('Chinese zodiac year');
    expect(text).toContain(SAMPLE_FEATURE.text);
    expect(text).not.toContain(`"${SAMPLE_FEATURE.text}"`);
  });

  it('builds a lowercase png filename from element and animal', () => {
    expect(buildShareCardFilename(SAMPLE_HOROSCOPE)).toBe('wood-dragon-horoscope.png');
  });

  it('detects public http/https URLs and rejects local or invalid URLs', () => {
    expect(isPublicHttpUrl('https://example.com/horoscope')).toBe(true);
    expect(isPublicHttpUrl('http://my-site.org/app')).toBe(true);
    expect(isPublicHttpUrl('http://localhost:4200/')).toBe(false);
    expect(isPublicHttpUrl('http://127.0.0.1:4200/')).toBe(false);
    expect(isPublicHttpUrl('http://[::1]:4200/')).toBe(false);
    expect(isPublicHttpUrl('http://0.0.0.0:4200/')).toBe(false);
    expect(isPublicHttpUrl('ftp://example.com/file')).toBe(false);
    expect(isPublicHttpUrl('not-a-url')).toBe(false);
  });

  it('encodes Facebook, X, and WhatsApp share URLs and omits local URLs from X and WhatsApp', () => {
    const shareText = 'My Chinese Horoscope: Wood Dragon';
    const localUrl = 'http://localhost:4200/';
    const publicUrl = 'https://example.com/horoscope';

    const fb = buildFacebookShareUrl(shareText, publicUrl);
    expect(fb).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}&quote=${encodeURIComponent(shareText)}`,
    );

    expect(buildXShareUrl(shareText, localUrl)).toBe(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
    );
    expect(buildXShareUrl(shareText, publicUrl)).toBe(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(publicUrl)}`,
    );

    expect(buildWhatsAppShareUrl(shareText, localUrl)).toBe(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
    );
    expect(buildWhatsAppShareUrl(shareText, publicUrl)).toBe(
      `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${publicUrl}`)}`,
    );
  });
});

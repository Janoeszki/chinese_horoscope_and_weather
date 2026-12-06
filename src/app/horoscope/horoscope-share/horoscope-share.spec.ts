import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChineseHoroscope, HoroscopeEntry } from '../../models/horoscope';
import { buildHoroscopeShareText } from '../../models/horoscope-share';
import { HoroscopeShareService } from '../../services/horoscope-share-service';
import { HoroscopeShare } from './horoscope-share';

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

const OTHER_HOROSCOPE: ChineseHoroscope = {
  birthDate: '2026-06-01',
  zodiacYear: 2026,
  animal: 'Horse',
  element: 'Fire',
  chineseName: '火马',
  elementSummary: 'Fire brings warmth, enthusiasm, and bold initiative to your sign.',
  animalTraits: ['Energetic', 'Independent', 'Warm'],
  elementTraits: ['Passionate', 'Bold', 'Expressive'],
  matches: {
    jobs: ['Travel journalist', 'Event producer', 'Athletic coach', 'Brand storyteller', 'Stage director'],
    friends: ['Tiger', 'Dog', 'Snake'],
    romantic: ['Goat', 'Tiger', 'Dog'],
    hobbies: ['Cycling', 'Road trips', 'Improvisational comedy', 'Salsa dancing', 'Live concerts'],
  },
  famousPeople: [
    { name: 'Halle Berry', birthDate: '1966-08-14', birthYear: 1966, role: 'Actress' },
  ],
};

const SAMPLE_ENTRY: HoroscopeEntry = {
  id: 'dragon-quote-1',
  kind: 'quote',
  source: 'animal',
  text: 'Big horizons reward those who build wings before they jump.',
};

function createMockShareService(nativeShareEnabled = false) {
  return {
    getCurrentPageUrl: vi.fn(() => 'https://example.com/horoscope'),
    canNativeShare: vi.fn(() => nativeShareEnabled),
    copyText: vi.fn(async () => true),
    shareNative: vi.fn(async () => ({
      status: 'shared' as const,
      message: 'Opened share sheet.',
    })),
    shareToInstagram: vi.fn(async () => ({
      status: 'downloaded' as const,
      message: 'Share card saved and caption copied. Upload it on Instagram.',
    })),
    downloadShareCard: vi.fn(async () => ({
      status: 'downloaded' as const,
      message: 'Share card PNG downloaded.',
    })),
  };
}

describe('HoroscopeShare', () => {
  function setup(nativeShareEnabled = false) {
    const mockService = createMockShareService(nativeShareEnabled);

    TestBed.configureTestingModule({
      imports: [HoroscopeShare],
      providers: [{ provide: HoroscopeShareService, useValue: mockService }],
    });

    const fixture: ComponentFixture<HoroscopeShare> = TestBed.createComponent(HoroscopeShare);
    fixture.componentRef.setInput('horoscope', SAMPLE_HOROSCOPE);
    fixture.componentRef.setInput('entry', SAMPLE_ENTRY);
    fixture.detectChanges();

    return { fixture, mockService };
  }

  it('renders the share caption preview and social links', () => {
    const { fixture } = setup(false);
    const el = fixture.nativeElement as HTMLElement;

    const preview = el.querySelector('.share-preview');
    expect(preview?.textContent).toBe(buildHoroscopeShareText(SAMPLE_HOROSCOPE, SAMPLE_ENTRY));

    const links = Array.from(el.querySelectorAll('a.share-option'));
    expect(links).toHaveLength(3);

    const facebookLink = links.find((a) => a.textContent?.includes('Facebook'));
    const xLink = links.find((a) => a.textContent?.includes('X'));
    const whatsAppLink = links.find((a) => a.textContent?.includes('WhatsApp'));

    for (const link of [facebookLink, xLink, whatsAppLink]) {
      expect(link).toBeTruthy();
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    }

    expect(facebookLink?.getAttribute('href')).toContain('facebook.com/sharer/sharer.php');
    expect(facebookLink?.getAttribute('href')).toContain(encodeURIComponent('Wood Dragon'));
    expect(xLink?.getAttribute('href')).toContain('twitter.com/intent/tweet');
    expect(whatsAppLink?.getAttribute('href')).toContain('wa.me/');
  });

  it('calls shareToInstagram and displays the status message', async () => {
    const { fixture, mockService } = setup(false);
    const el = fixture.nativeElement as HTMLElement;

    const instagramBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Instagram'),
    );
    instagramBtn?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(mockService.shareToInstagram).toHaveBeenCalledWith(SAMPLE_HOROSCOPE, SAMPLE_ENTRY);
    const status = el.querySelector('[role="status"]');
    expect(status?.textContent?.trim()).toBe(
      'Share card saved and caption copied. Upload it on Instagram.',
    );
  });

  it('calls copyText and displays success or error feedback', async () => {
    const { fixture, mockService } = setup(false);
    const el = fixture.nativeElement as HTMLElement;

    const copyBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Copy text'),
    );

    copyBtn?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(mockService.copyText).toHaveBeenCalledWith(
      buildHoroscopeShareText(SAMPLE_HOROSCOPE, SAMPLE_ENTRY),
    );
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Horoscope text copied to clipboard.',
    );

    mockService.copyText.mockResolvedValueOnce(false);
    copyBtn?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    const errorStatus = el.querySelector('[role="status"]');
    expect(errorStatus?.classList.contains('share-feedback-error')).toBe(true);
    expect(errorStatus?.textContent?.trim()).toContain('Could not copy text.');
  });

  it('calls downloadShareCard and displays confirmation', async () => {
    const { fixture, mockService } = setup(false);
    const el = fixture.nativeElement as HTMLElement;

    const downloadBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Download card'),
    );
    downloadBtn?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(mockService.downloadShareCard).toHaveBeenCalledWith(SAMPLE_HOROSCOPE, SAMPLE_ENTRY);
    expect(el.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Share card PNG downloaded.',
    );
  });

  it('shows Share via device button only when native share is supported', async () => {
    const firstSetup = setup(false);
    const hiddenBtn = Array.from(
      firstSetup.fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Share via device'));
    expect(hiddenBtn).toBeUndefined();

    TestBed.resetTestingModule();

    const secondSetup = setup(true);
    const nativeBtn = Array.from(
      secondSetup.fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Share via device'));
    expect(nativeBtn).toBeTruthy();

    nativeBtn?.click();
    await secondSetup.fixture.whenStable();
    secondSetup.fixture.detectChanges();

    expect(secondSetup.mockService.shareNative).toHaveBeenCalledWith(
      SAMPLE_HOROSCOPE,
      SAMPLE_ENTRY,
    );
    expect(secondSetup.fixture.nativeElement.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Opened share sheet.',
    );
  });

  it('emits closed on Close button click and Escape key', () => {
    const { fixture } = setup(false);
    const el = fixture.nativeElement as HTMLElement;
    const closedSpy = vi.fn();
    fixture.componentRef.instance.closed.subscribe(closedSpy);

    const closeBtn = el.querySelector('.share-close-btn') as HTMLButtonElement;
    closeBtn.click();
    expect(closedSpy).toHaveBeenCalledTimes(1);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(closedSpy).toHaveBeenCalledTimes(2);
  });

  it('clears previous status feedback when horoscope input changes', async () => {
    const { fixture } = setup(false);
    const el = fixture.nativeElement as HTMLElement;

    const copyBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Copy text'),
    );
    copyBtn?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.querySelector('[role="status"]')).toBeTruthy();

    fixture.componentRef.setInput('horoscope', OTHER_HOROSCOPE);
    fixture.detectChanges();

    expect(el.querySelector('[role="status"]')).toBeNull();
  });
});

import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  CHINESE_ANIMALS,
  CHINESE_ELEMENTS,
  ChineseHoroscope,
  HoroscopeEntry,
} from '../models/horoscope';
import { HoroscopeService } from '../services/horoscope-service';
import { Horoscope } from './horoscope';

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
    { name: 'Sandra Bullock', birthDate: '1964-07-26', birthYear: 1964, role: 'Actress' },
    { name: 'Salvador Dalí', birthDate: '1904-05-11', birthYear: 1904, role: 'Artist' },
  ],
};

const SAMPLE_QUOTE_ENTRY: HoroscopeEntry = {
  id: 'dragon-quote-1',
  kind: 'quote',
  source: 'animal',
  text: 'Big horizons reward those who build wings before they jump.',
};

const SAMPLE_FEATURE_ENTRY: HoroscopeEntry = {
  id: 'wood-feature-1',
  kind: 'feature',
  source: 'element',
  text: 'Wood energy encourages steady personal growth, learning, and generous teamwork.',
};

function createMockHoroscopeService() {
  const horoscopeState = signal<ChineseHoroscope | null>(null);
  const currentEntryState = signal<HoroscopeEntry | null>(null);

  return {
    animals: CHINESE_ANIMALS,
    elements: CHINESE_ELEMENTS,
    horoscope: horoscopeState.asReadonly(),
    currentEntry: currentEntryState.asReadonly(),
    setBirthDate: vi.fn((_date: string) => true),
    selectSign: vi.fn(),
    nextRandomEntry: vi.fn(),
    clear: vi.fn(() => {
      horoscopeState.set(null);
      currentEntryState.set(null);
    }),
    horoscopeState,
    currentEntryState,
  };
}

describe('Horoscope', () => {
  let mockService: ReturnType<typeof createMockHoroscopeService>;

  beforeEach(async () => {
    mockService = createMockHoroscopeService();

    await TestBed.configureTestingModule({
      imports: [Horoscope],
      providers: [{ provide: HoroscopeService, useValue: mockService }],
    }).compileComponents();
  });

  function createHoroscopeFixture(): ComponentFixture<Horoscope> {
    const fixture = TestBed.createComponent(Horoscope);
    fixture.detectChanges();
    return fixture;
  }

  it('starts empty with a prompt and no sign details', () => {
    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('#horoscope-heading')?.textContent?.trim()).toBe('Chinese Horoscope');
    expect(el.querySelector('#birth-date')).toBeTruthy();
    expect(el.querySelector('#horoscope-animal')).toBeTruthy();
    expect(el.querySelector('#horoscope-element')).toBeTruthy();

    const resultBlock = el.querySelector('.result-block');
    expect(resultBlock?.getAttribute('aria-live')).toBe('polite');
    expect(el.querySelector('.empty-prompt')?.textContent).toContain('Enter your birth date above');
    expect(el.querySelector('.sign-title')).toBeNull();
    expect(el.querySelector('.sign-title-chinese')).toBeNull();
    expect(el.querySelector('.entry-box')).toBeNull();
    expect(el.querySelector('app-horoscope-details')).toBeNull();
  });

  it('shows a required validation alert when submitting an empty birth date', async () => {
    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;
    const formEl = el.querySelector('form.birth-form') as HTMLFormElement;
    const dateInput = el.querySelector('#birth-date') as HTMLInputElement;

    formEl.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    const errorEl = el.querySelector('#birth-date-error[role="alert"]');
    expect(errorEl?.textContent?.trim()).toBe('Enter your birth date.');
    expect(dateInput.getAttribute('aria-invalid')).toBe('true');
    expect(dateInput.getAttribute('aria-describedby')).toBe('birth-date-error');
    expect(mockService.setBirthDate).not.toHaveBeenCalled();
  });

  it('shows a date range validation alert when submitting an out-of-range birth date', async () => {
    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;
    const formEl = el.querySelector('form.birth-form') as HTMLFormElement;
    const dateInput = el.querySelector('#birth-date') as HTMLInputElement;

    dateInput.value = '1899-12-31';
    dateInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    formEl.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    const errorEl = el.querySelector('#birth-date-error[role="alert"]');
    expect(errorEl?.textContent).toContain('1900-01-01');
    expect(errorEl?.textContent).toContain('2100-12-31');
    expect(mockService.setBirthDate).not.toHaveBeenCalled();
  });

  it('submits a valid birth date and renders the sign, element, traits, and quote', async () => {
    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;
    const formEl = el.querySelector('form.birth-form') as HTMLFormElement;
    const dateInput = el.querySelector('#birth-date') as HTMLInputElement;

    dateInput.value = '2024-06-15';
    dateInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    formEl.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(mockService.setBirthDate).toHaveBeenCalledWith('2024-06-15');

    mockService.horoscopeState.set(SAMPLE_HOROSCOPE);
    mockService.currentEntryState.set(SAMPLE_QUOTE_ENTRY);
    fixture.detectChanges();

    expect(el.querySelector('.sign-title')?.textContent?.trim()).toBe('Wood Dragon');
    const chineseTitle = el.querySelector('.sign-title-chinese');
    expect(chineseTitle?.textContent?.trim()).toBe('木龙');
    expect(chineseTitle?.getAttribute('lang')).toBe('zh-Hans');
    expect(el.querySelector('.sign-title')?.nextElementSibling).toBe(chineseTitle);
    const headerAnimalSymbol = el.querySelector('.sign-identity .animal-symbol');
    expect(headerAnimalSymbol?.getAttribute('data-symbol')).toBe('dragon');
    expect(headerAnimalSymbol?.getAttribute('data-element')).toBe('wood');
    const badge = el.querySelector('.element-badge');
    expect(badge?.classList.contains('element-badge-wood')).toBe(true);
    expect(badge?.textContent?.trim()).toBe('Element: Wood');
    expect(badge?.querySelector('.element-symbol')?.getAttribute('data-symbol')).toBe('wood');
    expect(el.querySelector('.zodiac-year')?.textContent).toContain('2024');
    expect(el.querySelector('.element-summary')?.textContent).toContain(
      SAMPLE_HOROSCOPE.elementSummary,
    );
    expect(el.querySelectorAll('.trait-chip')).toHaveLength(6);
    expect(el.querySelector('.entry-tag')?.textContent?.trim()).toBe('Animal quote');
    expect(el.querySelector('blockquote.entry-quote')?.textContent?.trim()).toBe(
      SAMPLE_QUOTE_ENTRY.text,
    );

    const detailsEl = el.querySelector('app-horoscope-details');
    expect(detailsEl).toBeTruthy();
    expect(detailsEl?.querySelectorAll('.match-card')).toHaveLength(4);
    expect(detailsEl?.textContent).toContain('Keanu Reeves');
  });

  it('cycles random quote or feature when clicking New quote or feature', () => {
    mockService.horoscopeState.set(SAMPLE_HOROSCOPE);
    mockService.currentEntryState.set(SAMPLE_QUOTE_ENTRY);

    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;
    const nextButton = Array.from(el.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'New quote or feature',
    );

    nextButton?.click();
    expect(mockService.nextRandomEntry).toHaveBeenCalledTimes(1);

    mockService.currentEntryState.set(SAMPLE_FEATURE_ENTRY);
    fixture.detectChanges();

    expect(el.querySelector('.entry-tag')?.textContent?.trim()).toBe('Element feature');
    expect(el.querySelector('blockquote.entry-quote')).toBeNull();
    expect(el.querySelector('p.entry-text')?.textContent?.trim()).toBe(SAMPLE_FEATURE_ENTRY.text);
  });

  it('updates via manual animal and element selects and updates explorer symbols', () => {
    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;
    const animalSelect = el.querySelector('#horoscope-animal') as HTMLSelectElement;
    const elementSelect = el.querySelector('#horoscope-element') as HTMLSelectElement;
    const explorerAnimalSymbol = el.querySelector('.explorer-group .animal-symbol');
    const explorerElementSymbol = el.querySelector('.explorer-group .element-symbol');

    expect(explorerAnimalSymbol?.getAttribute('data-symbol')).toBe('rat');
    expect(explorerElementSymbol?.getAttribute('data-symbol')).toBe('wood');

    animalSelect.value = 'Tiger';
    animalSelect.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(mockService.selectSign).toHaveBeenCalledWith('Tiger', 'Wood');
    expect(explorerAnimalSymbol?.getAttribute('data-symbol')).toBe('tiger');
    expect(explorerAnimalSymbol?.getAttribute('data-element')).toBe('wood');

    elementSelect.value = 'Fire';
    elementSelect.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(mockService.selectSign).toHaveBeenCalledWith('Tiger', 'Fire');
    expect(explorerElementSymbol?.getAttribute('data-symbol')).toBe('fire');
    expect(explorerAnimalSymbol?.getAttribute('data-element')).toBe('fire');
  });

  it('clears active horoscope and birth date input when Clear is clicked', () => {
    mockService.horoscopeState.set(SAMPLE_HOROSCOPE);
    mockService.currentEntryState.set(SAMPLE_QUOTE_ENTRY);

    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;
    const dateInput = el.querySelector('#birth-date') as HTMLInputElement;

    dateInput.value = '2024-06-15';
    dateInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    const clearButton = Array.from(el.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'Clear',
    );
    clearButton?.click();
    fixture.detectChanges();

    expect(mockService.clear).toHaveBeenCalledTimes(1);
    expect(dateInput.value).toBe('');
    expect(el.querySelector('.empty-prompt')).toBeTruthy();
    expect(el.querySelector('.sign-title')).toBeNull();
    expect(el.querySelector('.sign-title-chinese')).toBeNull();
    expect(el.querySelector('app-horoscope-details')).toBeNull();
  });

  it('toggles the share panel for an active horoscope and closes it on close or clear', () => {
    const fixture = createHoroscopeFixture();
    const el = fixture.nativeElement as HTMLElement;

    const getShareButton = () =>
      Array.from(el.querySelectorAll('button')).find(
        (btn) => btn.textContent?.trim() === 'Share',
      );

    expect(getShareButton()).toBeUndefined();
    expect(el.querySelector('app-horoscope-share')).toBeNull();

    mockService.horoscopeState.set(SAMPLE_HOROSCOPE);
    mockService.currentEntryState.set(SAMPLE_QUOTE_ENTRY);
    fixture.detectChanges();

    const shareButton = getShareButton();
    expect(shareButton).toBeTruthy();
    expect(shareButton?.getAttribute('aria-expanded')).toBe('false');

    shareButton?.click();
    fixture.detectChanges();

    expect(shareButton?.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('app-horoscope-share')).toBeTruthy();

    const closeShareBtn = el.querySelector('.share-close-btn') as HTMLButtonElement | null;
    closeShareBtn?.click();
    fixture.detectChanges();

    expect(shareButton?.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('app-horoscope-share')).toBeNull();

    shareButton?.click();
    fixture.detectChanges();
    expect(el.querySelector('app-horoscope-share')).toBeTruthy();

    const clearButton = Array.from(el.querySelectorAll('button')).find(
      (btn) => btn.textContent?.trim() === 'Clear',
    );
    clearButton?.click();
    fixture.detectChanges();

    expect(el.querySelector('app-horoscope-share')).toBeNull();
  });
});

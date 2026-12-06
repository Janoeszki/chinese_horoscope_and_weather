import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OpenMeteoGeocodingResult, WeatherLocation } from '../../models/weather';
import { LocationSearchService } from '../../services/location-search-service';
import { LocationSearch } from './location-search';

function createMockSearchService() {
  const queryState = signal('');
  const resultsState = signal<readonly OpenMeteoGeocodingResult[]>([]);
  const isSearchingState = signal(false);
  const errorState = signal<string | null>(null);
  const hasSearchedState = signal(false);

  return {
    query: queryState.asReadonly(),
    results: resultsState.asReadonly(),
    isSearching: isSearchingState.asReadonly(),
    error: errorState.asReadonly(),
    hasSearched: hasSearchedState.asReadonly(),
    setQuery: vi.fn((value: string) => queryState.set(value)),
    searchNow: vi.fn(),
    clear: vi.fn(() => {
      queryState.set('');
      resultsState.set([]);
      hasSearchedState.set(false);
    }),
    queryState,
    resultsState,
    isSearchingState,
    errorState,
    hasSearchedState,
  };
}

@Component({
  imports: [LocationSearch],
  template: `<app-location-search (locationSelected)="selected.set($event)" />`,
})
class TestHost {
  readonly selected = signal<WeatherLocation | null>(null);
}

describe('LocationSearch', () => {
  let mockService: ReturnType<typeof createMockSearchService>;

  beforeEach(async () => {
    mockService = createMockSearchService();

    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [{ provide: LocationSearchService, useValue: mockService }],
    }).compileComponents();
  });

  function createFixture(): ComponentFixture<TestHost> {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    return fixture;
  }

  it('forwards input changes and renders matching listbox options', () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#weather-location-search')!;

    input.value = 'Paris';
    input.dispatchEvent(new Event('input'));
    mockService.resultsState.set([
      {
        id: 2988507,
        name: 'Paris',
        latitude: 48.8534,
        longitude: 2.3488,
        country: 'France',
        admin1: 'Ile-de-France',
        timezone: 'Europe/Paris',
      },
      {
        id: 4717560,
        name: 'Paris',
        latitude: 33.6609,
        longitude: -95.5555,
        country: 'United States',
        admin1: 'Texas',
        timezone: 'America/Chicago',
      },
    ]);
    fixture.detectChanges();

    expect(mockService.setQuery).toHaveBeenCalledWith('Paris');
    expect(input.getAttribute('aria-expanded')).toBe('true');

    const options = Array.from(el.querySelectorAll<HTMLElement>('[role="option"]'));
    expect(options).toHaveLength(2);
    expect(options[0].textContent).toContain('Ile-de-France, France');
    expect(options[1].textContent).toContain('Texas, United States');
  });

  it('supports keyboard navigation with ArrowDown, ArrowUp, Enter, and Escape', () => {
    mockService.queryState.set('Paris');
    mockService.resultsState.set([
      {
        id: 2988507,
        name: 'Paris',
        latitude: 48.8534,
        longitude: 2.3488,
        country: 'France',
        timezone: 'Europe/Paris',
      },
      {
        id: 4717560,
        name: 'Paris',
        latitude: 33.6609,
        longitude: -95.5555,
        country: 'United States',
        timezone: 'America/Chicago',
      },
    ]);

    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#weather-location-search')!;

    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe('location-option-0');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe('location-option-1');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe('location-option-0');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(el.querySelector('[role="listbox"]')).toBeNull();

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toEqual({
      id: 'search-2988507',
      city: 'Paris',
      country: 'France',
      latitude: 48.8534,
      longitude: 2.3488,
      timeZone: 'Europe/Paris',
    });
    expect(mockService.clear).toHaveBeenCalled();
  });

  it('displays loading, empty, and error states and clears via the Clear button', () => {
    mockService.queryState.set('Atlantis');
    mockService.isSearchingState.set(true);

    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#weather-location-search')!;

    input.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Searching places...');

    mockService.isSearchingState.set(false);
    mockService.hasSearchedState.set(true);
    fixture.detectChanges();
    expect(el.querySelector('[role="status"]')?.textContent).toContain(
      'No matching cities or countries found.',
    );

    mockService.errorState.set('Unable to search locations right now. Please try again.');
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain(
      'Unable to search locations right now.',
    );

    const clearBtn = el.querySelector<HTMLButtonElement>('.clear-btn');
    clearBtn?.click();
    fixture.detectChanges();

    expect(mockService.clear).toHaveBeenCalled();
    expect(el.querySelector('.search-dropdown')).toBeNull();
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LocationSearchService } from './location-search-service';

describe('LocationSearchService', () => {
  let service: LocationSearchService;
  let httpTesting: HttpTestingController;
  let appRef: ApplicationRef;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(LocationSearchService);
    httpTesting = TestBed.inject(HttpTestingController);
    appRef = TestBed.inject(ApplicationRef);
  });

  afterEach(() => {
    vi.useRealTimers();
    httpTesting.verify();
  });

  it('does not fetch for queries shorter than 2 characters', () => {
    vi.useFakeTimers();

    service.setQuery('P');
    vi.advanceTimersByTime(500);
    TestBed.tick();

    httpTesting.expectNone((r) => r.url.startsWith('https://geocoding-api.open-meteo.com'));
    expect(service.results()).toEqual([]);
    expect(service.isSearching()).toBe(false);
    expect(service.hasSearched()).toBe(false);
  });

  it('debounces queries and returns geocoding results', async () => {
    vi.useFakeTimers();

    service.setQuery('Pa');
    vi.advanceTimersByTime(150);
    service.setQuery('Paris');
    vi.advanceTimersByTime(299);
    TestBed.tick();

    httpTesting.expectNone((r) => r.url.startsWith('https://geocoding-api.open-meteo.com'));

    vi.advanceTimersByTime(1);
    TestBed.tick();

    const req = httpTesting.expectOne(
      (request) =>
        request.url === 'https://geocoding-api.open-meteo.com/v1/search' &&
        request.params.get('name') === 'Paris' &&
        request.params.get('count') === '6',
    );
    expect(service.isSearching()).toBe(true);

    req.flush({
      results: [
        {
          id: 2988507,
          name: 'Paris',
          latitude: 48.8534,
          longitude: 2.3488,
          country: 'France',
          admin1: 'Ile-de-France',
          timezone: 'Europe/Paris',
        },
      ],
    });
    vi.useRealTimers();
    await appRef.whenStable();

    expect(service.isSearching()).toBe(false);
    expect(service.hasSearched()).toBe(true);
    expect(service.error()).toBeNull();
    expect(service.results()).toHaveLength(1);
    expect(service.results()[0].name).toBe('Paris');
  });

  it('triggers immediate search on searchNow() and resets on clear()', async () => {
    service.setQuery('Tokyo');
    service.searchNow();
    TestBed.tick();

    const req = httpTesting.expectOne(
      (request) =>
        request.url === 'https://geocoding-api.open-meteo.com/v1/search' &&
        request.params.get('name') === 'Tokyo',
    );
    req.flush({
      results: [
        {
          id: 1850147,
          name: 'Tokyo',
          latitude: 35.6895,
          longitude: 139.6917,
          country: 'Japan',
          timezone: 'Asia/Tokyo',
        },
      ],
    });
    await appRef.whenStable();

    expect(service.results()).toHaveLength(1);

    service.clear();
    expect(service.query()).toBe('');
    expect(service.results()).toEqual([]);
    expect(service.hasSearched()).toBe(false);
  });

  it('exposes an error message when the geocoding request fails', async () => {
    service.setQuery('Berlin');
    service.searchNow();
    TestBed.tick();

    const req = httpTesting.expectOne((r) =>
      r.url.startsWith('https://geocoding-api.open-meteo.com'),
    );
    req.flush('Error', { status: 503, statusText: 'Service Unavailable' });
    await appRef.whenStable();

    expect(service.isSearching()).toBe(false);
    expect(service.error()).toBe('Unable to search locations right now. Please try again.');
    expect(service.results()).toEqual([]);
  });
});

import { httpResource } from '@angular/common/http';
import { computed, DestroyRef, inject, Service, signal } from '@angular/core';
import { OpenMeteoGeocodingResponse, OpenMeteoGeocodingResult } from '../models/weather';

const OPEN_METEO_GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const SEARCH_DEBOUNCE_MS = 300;

@Service()
export class LocationSearchService {
  private readonly destroyRef = inject(DestroyRef);

  private readonly rawQuery = signal('');
  private readonly committedQuery = signal('');
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  readonly query = this.rawQuery.asReadonly();

  private readonly searchResource = httpResource<OpenMeteoGeocodingResponse>(() => {
    const q = this.committedQuery();
    if (q.length < 2) {
      return undefined;
    }

    return {
      url: OPEN_METEO_GEOCODING_URL,
      params: {
        name: q,
        count: '6',
        language: 'en',
        format: 'json',
      },
    };
  });

  readonly results = computed<readonly OpenMeteoGeocodingResult[]>(() =>
    this.committedQuery().length >= 2 && this.searchResource.hasValue()
      ? (this.searchResource.value().results ?? [])
      : [],
  );

  readonly isSearching = computed(
    () => this.committedQuery().length >= 2 && this.searchResource.isLoading(),
  );

  readonly error = computed<string | null>(() =>
    this.committedQuery().length >= 2 && this.searchResource.error()
      ? 'Unable to search locations right now. Please try again.'
      : null,
  );

  readonly hasSearched = computed(
    () => this.committedQuery().length >= 2 && !this.isSearching() && !this.error(),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.clearTimer());
  }

  setQuery(value: string): void {
    this.rawQuery.set(value);
    this.clearTimer();

    const trimmed = value.trim();
    if (trimmed.length < 2) {
      this.committedQuery.set('');
      return;
    }

    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.committedQuery.set(trimmed);
    }, SEARCH_DEBOUNCE_MS);
  }

  searchNow(): void {
    this.clearTimer();
    const trimmed = this.rawQuery().trim();
    this.committedQuery.set(trimmed.length >= 2 ? trimmed : '');
  }

  clear(): void {
    this.clearTimer();
    this.rawQuery.set('');
    this.committedQuery.set('');
  }

  private clearTimer(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}

import { Component, computed, ElementRef, inject, output, signal } from '@angular/core';
import {
  formatCoordinates,
  mapGeocodingResultToLocation,
  OpenMeteoGeocodingResult,
  WeatherLocation,
} from '../../models/weather';
import { LocationSearchService } from '../../services/location-search-service';

@Component({
  selector: 'app-location-search',
  styleUrl: './location-search.css',
  templateUrl: './location-search.html',
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class LocationSearch {
  private readonly searchService = inject(LocationSearchService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  readonly locationSelected = output<WeatherLocation>();

  protected readonly query = this.searchService.query;
  protected readonly results = this.searchService.results;
  protected readonly isSearching = this.searchService.isSearching;
  protected readonly error = this.searchService.error;
  protected readonly hasSearched = this.searchService.hasSearched;

  protected readonly isOpen = signal(false);
  protected readonly activeIndex = signal(-1);

  protected readonly showDropdown = computed(
    () =>
      this.isOpen() &&
      this.query().trim().length >= 2 &&
      (this.isSearching() ||
        this.error() !== null ||
        this.results().length > 0 ||
        this.hasSearched()),
  );

  protected readonly activeOptionId = computed(() => {
    const idx = this.activeIndex();
    const list = this.results();
    if (!this.showDropdown() || idx < 0 || idx >= list.length) {
      return null;
    }
    return `location-option-${idx}`;
  });

  protected onDocumentClick(event: Event): void {
    const target = event.target as Node | null;
    if (target && !this.hostRef.nativeElement.contains(target)) {
      this.isOpen.set(false);
      this.activeIndex.set(-1);
    }
  }

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchService.setQuery(value);
    this.activeIndex.set(-1);
    this.isOpen.set(value.trim().length >= 2);
  }

  protected onFocus(): void {
    if (this.query().trim().length >= 2) {
      this.isOpen.set(true);
    }
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const list = this.results();
    const idx = this.activeIndex();

    if (this.showDropdown() && idx >= 0 && idx < list.length) {
      this.selectResult(list[idx]);
      return;
    }

    if (list.length > 0 && !this.isSearching()) {
      this.selectResult(list[0]);
      return;
    }

    this.isOpen.set(this.query().trim().length >= 2);
    this.searchService.searchNow();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const list = this.results();

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.isOpen() && this.query().trim().length >= 2) {
        this.isOpen.set(true);
      }
      if (list.length > 0) {
        this.activeIndex.update((idx) => (idx + 1) % list.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen() && this.query().trim().length >= 2) {
        this.isOpen.set(true);
      }
      if (list.length > 0) {
        this.activeIndex.update((idx) => (idx <= 0 ? list.length - 1 : idx - 1));
      }
      return;
    }

    if (event.key === 'Enter' && this.showDropdown()) {
      const idx = this.activeIndex();
      if (idx >= 0 && idx < list.length) {
        event.preventDefault();
        this.selectResult(list[idx]);
      }
      return;
    }

    if (event.key === 'Escape') {
      this.isOpen.set(false);
      this.activeIndex.set(-1);
    }
  }

  protected selectResult(result: OpenMeteoGeocodingResult): void {
    this.locationSelected.emit(mapGeocodingResultToLocation(result));
    this.searchService.clear();
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  protected clearSearch(): void {
    this.searchService.clear();
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }

  protected formatRegion(result: OpenMeteoGeocodingResult): string {
    const parts = [result.admin1, result.country].filter(
      (part): part is string => Boolean(part && part.trim() && part !== result.name),
    );
    return parts.join(', ');
  }

  protected formatResultCoords(result: OpenMeteoGeocodingResult): string {
    return formatCoordinates(result.latitude, result.longitude);
  }
}

import { Service, signal } from '@angular/core';
import {
  CHINESE_ANIMALS,
  CHINESE_ELEMENTS,
  ChineseAnimal,
  ChineseElement,
  ChineseHoroscope,
  HoroscopeEntry,
  getEntriesForHoroscope,
  resolveHoroscopeByBirthDate,
  resolveHoroscopeBySelection,
} from '../models/horoscope';

@Service()
export class HoroscopeService {
  readonly animals: readonly ChineseAnimal[] = CHINESE_ANIMALS;
  readonly elements: readonly ChineseElement[] = CHINESE_ELEMENTS;

  private readonly horoscopeState = signal<ChineseHoroscope | null>(null);
  readonly horoscope = this.horoscopeState.asReadonly();

  private readonly currentEntryState = signal<HoroscopeEntry | null>(null);
  readonly currentEntry = this.currentEntryState.asReadonly();

  setBirthDate(birthDate: string): boolean {
    const resolved = resolveHoroscopeByBirthDate(birthDate);
    if (!resolved) {
      return false;
    }

    const previousId = this.currentEntryState()?.id ?? null;
    this.horoscopeState.set(resolved);
    this.currentEntryState.set(
      this.pickRandomEntry(resolved.animal, resolved.element, previousId),
    );
    return true;
  }

  selectSign(animal: ChineseAnimal, element: ChineseElement): void {
    const resolved = resolveHoroscopeBySelection(animal, element);
    const previousId = this.currentEntryState()?.id ?? null;
    this.horoscopeState.set(resolved);
    this.currentEntryState.set(this.pickRandomEntry(animal, element, previousId));
  }

  nextRandomEntry(): void {
    const active = this.horoscopeState();
    if (!active) {
      return;
    }

    const previousId = this.currentEntryState()?.id ?? null;
    this.currentEntryState.set(this.pickRandomEntry(active.animal, active.element, previousId));
  }

  clear(): void {
    this.horoscopeState.set(null);
    this.currentEntryState.set(null);
  }

  private pickRandomEntry(
    animal: ChineseAnimal,
    element: ChineseElement,
    excludeId: string | null,
  ): HoroscopeEntry | null {
    const pool = getEntriesForHoroscope(animal, element);
    if (pool.length === 0) {
      return null;
    }

    const candidates =
      excludeId && pool.length > 1 ? pool.filter((entry) => entry.id !== excludeId) : pool;

    return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
  }
}

import { Component, computed, ElementRef, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { FormField, FormRoot, form, required, validate } from '@angular/forms/signals';
import {
  ChineseAnimal,
  ChineseElement,
  MAX_HOROSCOPE_DATE,
  MIN_HOROSCOPE_DATE,
  parseIsoDate,
} from '../models/horoscope';
import { HoroscopeService } from '../services/horoscope-service';
import { AnimalSymbol } from './animal-symbol/animal-symbol';
import { ElementSymbol } from './element-symbol/element-symbol';
import { HoroscopeDetails } from './horoscope-details/horoscope-details';
import { HoroscopeShare } from './horoscope-share/horoscope-share';

@Component({
  imports: [FormRoot, FormField, AnimalSymbol, ElementSymbol, HoroscopeDetails, HoroscopeShare],
  selector: 'app-horoscope',
  styleUrl: './horoscope.css',
  templateUrl: './horoscope.html',
})
export class Horoscope {
  private readonly horoscopeService = inject(HoroscopeService);

  protected readonly animals = this.horoscopeService.animals;
  protected readonly elements = this.horoscopeService.elements;
  protected readonly horoscope = this.horoscopeService.horoscope;
  protected readonly currentEntry = this.horoscopeService.currentEntry;
  protected readonly shareOpen = signal(false);

  private readonly shareButton = viewChild<ElementRef<HTMLButtonElement>>('shareButton');

  protected readonly minDate = MIN_HOROSCOPE_DATE;
  protected readonly maxDate = MAX_HOROSCOPE_DATE;

  private readonly birthDateModel = signal({
    birthDate: this.horoscopeService.horoscope()?.birthDate ?? '',
  });

  protected readonly horoscopeForm = form(
    this.birthDateModel,
    (schemaPath) => {
      required(schemaPath.birthDate, { message: 'Enter your birth date.' });
      // HTML date inputs emit ISO strings, so validate bounds via parseIsoDate instead of Date validators
      validate(schemaPath.birthDate, ({ value }) => {
        const raw = value();
        if (!raw) {
          return null;
        }
        return parseIsoDate(raw)
          ? null
          : {
              kind: 'dateRange',
              message: 'Enter a valid date between 1900-01-01 and 2100-12-31.',
            };
      });
    },
    {
      submission: {
        action: async (fieldTree) => {
          this.horoscopeService.setBirthDate(fieldTree.birthDate().value());
          return undefined;
        },
      },
    },
  );

  protected readonly birthDateError = computed<string | null>(() => {
    const field = this.horoscopeForm.birthDate();
    if (!field.touched() || !field.invalid()) {
      return null;
    }
    return field.errors()[0]?.message ?? 'Enter a valid birth date.';
  });

  protected readonly selectedAnimal = linkedSignal<ChineseAnimal>(
    () => this.horoscope()?.animal ?? this.animals[0],
  );

  protected readonly selectedElement = linkedSignal<ChineseElement>(
    () => this.horoscope()?.element ?? this.elements[0],
  );

  protected readonly elementClass = computed(() => {
    const el = this.horoscope()?.element;
    return el ? 'element-badge-' + el.toLowerCase() : '';
  });

  protected readonly entryLabel = computed(() => {
    const entry = this.currentEntry();
    if (!entry) {
      return '';
    }
    const sourceLabel = entry.source === 'animal' ? 'Animal' : 'Element';
    const kindLabel = entry.kind === 'quote' ? 'quote' : 'feature';
    return `${sourceLabel} ${kindLabel}`;
  });

  protected onAnimalChange(event: Event): void {
    const animal = (event.target as HTMLSelectElement).value as ChineseAnimal;
    this.selectedAnimal.set(animal);
    this.horoscopeService.selectSign(animal, this.selectedElement());
  }

  protected onElementChange(event: Event): void {
    const element = (event.target as HTMLSelectElement).value as ChineseElement;
    this.selectedElement.set(element);
    this.horoscopeService.selectSign(this.selectedAnimal(), element);
  }

  protected showAnotherEntry(): void {
    this.horoscopeService.nextRandomEntry();
  }

  protected toggleSharePanel(): void {
    this.shareOpen.update((open) => !open);
  }

  protected closeSharePanel(): void {
    this.shareOpen.set(false);
    this.shareButton()?.nativeElement.focus();
  }

  protected clearHoroscope(): void {
    this.shareOpen.set(false);
    this.horoscopeService.clear();
    this.birthDateModel.set({ birthDate: '' });
    this.horoscopeForm().reset();
  }
}

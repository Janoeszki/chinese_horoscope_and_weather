import { Component, computed, input } from '@angular/core';
import {
  ChineseAnimal,
  ChineseElement,
  getAnimalSymbolKey,
  getElementSymbolKey,
} from '../../models/horoscope';

@Component({
  selector: 'app-animal-symbol',
  styleUrl: './animal-symbol.css',
  templateUrl: './animal-symbol.html',
})
export class AnimalSymbol {
  readonly animal = input.required<ChineseAnimal>();
  readonly element = input<ChineseElement | null>(null);
  readonly size = input<'xs' | 'md' | 'lg'>('lg');
  readonly decorative = input(true);

  protected readonly symbolKey = computed(() => getAnimalSymbolKey(this.animal()));
  protected readonly elementKey = computed(() => {
    const el = this.element();
    return el ? getElementSymbolKey(el) : null;
  });
  protected readonly toneClass = computed(() => {
    const key = this.elementKey();
    return key ? `tone-${key}` : 'tone-default';
  });
  protected readonly wrapperClass = computed(
    () => `animal-symbol animal-symbol-${this.size()} ${this.toneClass()}`,
  );
  protected readonly accessibleLabel = computed(() => {
    const el = this.element();
    return el ? `${el} ${this.animal()}` : this.animal();
  });
}

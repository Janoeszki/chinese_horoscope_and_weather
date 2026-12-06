import { Component, input } from '@angular/core';
import { CHINESE_ANIMAL_CHARACTERS, ChineseHoroscope } from '../../models/horoscope';
import { AnimalSymbol } from '../animal-symbol/animal-symbol';

@Component({
  imports: [AnimalSymbol],
  selector: 'app-horoscope-details',
  styleUrl: './horoscope-details.css',
  templateUrl: './horoscope-details.html',
})
export class HoroscopeDetails {
  readonly horoscope = input.required<ChineseHoroscope>();
  protected readonly animalCharacters = CHINESE_ANIMAL_CHARACTERS;
}

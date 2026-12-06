import { Component, input } from '@angular/core';
import { CHINESE_ANIMAL_CHARACTERS, ChineseHoroscope } from '../../models/horoscope';

@Component({
  selector: 'app-horoscope-details',
  styleUrl: './horoscope-details.css',
  templateUrl: './horoscope-details.html',
})
export class HoroscopeDetails {
  readonly horoscope = input.required<ChineseHoroscope>();
  protected readonly animalCharacters = CHINESE_ANIMAL_CHARACTERS;
}

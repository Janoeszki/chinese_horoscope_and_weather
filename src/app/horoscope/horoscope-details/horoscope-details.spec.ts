import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChineseHoroscope } from '../../models/horoscope';
import { HoroscopeDetails } from './horoscope-details';

const WOOD_DRAGON_HOROSCOPE: ChineseHoroscope = {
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

const FIRE_HORSE_HOROSCOPE: ChineseHoroscope = {
  birthDate: '2026-06-01',
  zodiacYear: 2026,
  animal: 'Horse',
  element: 'Fire',
  chineseName: '火马',
  elementSummary: 'Fire brings passion, warmth, and visible drive to your sign.',
  animalTraits: ['Energetic', 'Independent', 'Warm'],
  elementTraits: ['Passionate', 'Expressive', 'Dynamic'],
  matches: {
    jobs: ['Travel journalist', 'Event producer', 'Athletic coach', 'Brand storyteller', 'Stage director'],
    friends: ['Tiger', 'Dog', 'Snake'],
    romantic: ['Goat', 'Tiger', 'Dog'],
    hobbies: ['Cycling', 'Road trips', 'Improvisational comedy', 'Salsa dancing', 'Live concerts'],
  },
  famousPeople: [
    { name: 'Halle Berry', birthDate: '1966-08-14', birthYear: 1966, role: 'Actress' },
    { name: 'Gordon Ramsay', birthDate: '1966-11-08', birthYear: 1966, role: 'Chef' },
  ],
};

describe('HoroscopeDetails', () => {
  function setup(horoscope: ChineseHoroscope = WOOD_DRAGON_HOROSCOPE): ComponentFixture<HoroscopeDetails> {
    TestBed.configureTestingModule({
      imports: [HoroscopeDetails],
    });

    const fixture = TestBed.createComponent(HoroscopeDetails);
    fixture.componentRef.setInput('horoscope', horoscope);
    fixture.detectChanges();
    return fixture;
  }

  it('renders all four match categories with their expected items and Chinese characters', () => {
    const fixture = setup();
    const el = fixture.nativeElement as HTMLElement;

    const titles = Array.from(el.querySelectorAll('.match-title')).map((node) =>
      node.textContent?.trim(),
    );
    expect(titles).toEqual(['Job matches', 'Friend matches', 'Romantic matches', 'Hobby matches']);

    const jobItems = Array.from(el.querySelectorAll('ul[aria-label="Job matches"] li')).map((li) =>
      li.textContent?.trim(),
    );
    expect(jobItems).toEqual(WOOD_DRAGON_HOROSCOPE.matches.jobs);

    const friendList = el.querySelector('ul[aria-label="Friend matches"]');
    expect(friendList?.textContent).toContain('Rat');
    expect(friendList?.textContent).toContain('Monkey');
    expect(friendList?.textContent).toContain('Rabbit');

    const romanticList = el.querySelector('ul[aria-label="Romantic matches"]');
    expect(romanticList?.textContent).toContain('Rooster');
    expect(romanticList?.textContent).toContain('Rat');
    expect(romanticList?.textContent).toContain('Monkey');

    const hanziBadges = el.querySelectorAll('.match-hanzi[lang="zh-Hans"]');
    expect(hanziBadges).toHaveLength(6);
    expect(hanziBadges[0]?.textContent?.trim()).toBe('鼠');

    const matchSymbols = Array.from(el.querySelectorAll('.match-chip-sign .animal-symbol')).map(
      (node) => node.getAttribute('data-symbol'),
    );
    expect(matchSymbols).toEqual(['rat', 'monkey', 'rabbit', 'rooster', 'rat', 'monkey']);

    const hobbyItems = Array.from(el.querySelectorAll('ul[aria-label="Hobby matches"] li')).map(
      (li) => li.textContent?.trim(),
    );
    expect(hobbyItems).toEqual(WOOD_DRAGON_HOROSCOPE.matches.hobbies);
  });

  it('renders famous people sharing the active element and animal', () => {
    const fixture = setup();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('#horoscope-famous-heading')?.textContent?.trim()).toBe(
      'Famous people',
    );
    expect(el.querySelector('.details-subtitle')?.textContent?.trim()).toBe(
      'People who share the Wood Dragon sign.',
    );

    const items = Array.from(el.querySelectorAll('.famous-item'));
    expect(items).toHaveLength(3);
    expect(items[0]?.querySelector('.famous-name')?.textContent?.trim()).toBe('Keanu Reeves');
    expect(items[0]?.querySelector('.famous-role')?.textContent?.trim()).toBe('Actor');
    expect(items[0]?.querySelector('.famous-year')?.textContent?.trim()).toBe('1964');
  });

  it('updates matches and famous people when the horoscope input changes', () => {
    const fixture = setup();
    const el = fixture.nativeElement as HTMLElement;

    fixture.componentRef.setInput('horoscope', FIRE_HORSE_HOROSCOPE);
    fixture.detectChanges();

    expect(el.querySelector('.details-subtitle')?.textContent?.trim()).toBe(
      'People who share the Fire Horse sign.',
    );
    const famousNames = Array.from(el.querySelectorAll('.famous-name')).map((node) =>
      node.textContent?.trim(),
    );
    expect(famousNames).toEqual(['Halle Berry', 'Gordon Ramsay']);

    const jobItems = Array.from(el.querySelectorAll('ul[aria-label="Job matches"] li')).map((li) =>
      li.textContent?.trim(),
    );
    expect(jobItems).toEqual(FIRE_HORSE_HOROSCOPE.matches.jobs);
  });
});

import { TestBed } from '@angular/core/testing';
import {
  CHINESE_ANIMALS,
  CHINESE_ELEMENTS,
  getChineseHoroscopeName,
  getEntriesForHoroscope,
  resolveHoroscopeByBirthDate,
} from '../models/horoscope';
import { HoroscopeService } from './horoscope-service';

describe('HoroscopeService', () => {
  let service: HoroscopeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HoroscopeService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts empty and exposes all 12 animals and 5 elements', () => {
    expect(service.horoscope()).toBeNull();
    expect(service.currentEntry()).toBeNull();
    expect(service.animals).toEqual(CHINESE_ANIMALS);
    expect(service.elements).toEqual(CHINESE_ELEMENTS);
    expect(service.animals).toHaveLength(12);
    expect(service.elements).toHaveLength(5);
  });

  it('resolves Lunar New Year boundary dates accurately', () => {
    expect(service.setBirthDate('2024-02-09')).toBe(true);
    expect(service.horoscope()).toMatchObject({
      birthDate: '2024-02-09',
      zodiacYear: 2023,
      animal: 'Rabbit',
      element: 'Water',
      chineseName: '水兔',
    });

    expect(service.setBirthDate('2024-02-10')).toBe(true);
    expect(service.horoscope()).toMatchObject({
      birthDate: '2024-02-10',
      zodiacYear: 2024,
      animal: 'Dragon',
      element: 'Wood',
      chineseName: '木龙',
    });

    expect(service.setBirthDate('1984-02-02')).toBe(true);
    expect(service.horoscope()).toMatchObject({
      birthDate: '1984-02-02',
      zodiacYear: 1984,
      animal: 'Rat',
      element: 'Wood',
      chineseName: '木鼠',
    });

    expect(service.setBirthDate('2026-02-17')).toBe(true);
    expect(service.horoscope()).toMatchObject({
      birthDate: '2026-02-17',
      zodiacYear: 2026,
      animal: 'Horse',
      element: 'Fire',
      chineseName: '火马',
    });
  });

  it('maps all 5 elements across the 10-year Heavenly Stem cycle', () => {
    const cases = [
      { date: '2020-06-01', animal: 'Rat', element: 'Metal' },
      { date: '2022-06-01', animal: 'Tiger', element: 'Water' },
      { date: '2024-06-01', animal: 'Dragon', element: 'Wood' },
      { date: '2026-06-01', animal: 'Horse', element: 'Fire' },
      { date: '2028-06-01', animal: 'Monkey', element: 'Earth' },
    ] as const;

    for (const item of cases) {
      expect(service.setBirthDate(item.date)).toBe(true);
      expect(service.horoscope()?.animal).toBe(item.animal);
      expect(service.horoscope()?.element).toBe(item.element);
    }
  });

  it('rejects invalid or out-of-range dates and preserves existing state', () => {
    expect(service.setBirthDate('')).toBe(false);
    expect(service.horoscope()).toBeNull();
    expect(service.currentEntry()).toBeNull();

    expect(service.setBirthDate('2024-06-15')).toBe(true);
    const previousHoroscope = service.horoscope();
    const previousEntry = service.currentEntry();

    for (const badDate of ['', '2023-02-29', '1899-12-31', '2101-01-01', 'not-a-date']) {
      expect(service.setBirthDate(badDate)).toBe(false);
      expect(service.horoscope()).toEqual(previousHoroscope);
      expect(service.currentEntry()).toEqual(previousEntry);
    }
  });

  it('picks entries from the active pool and avoids immediate repeats on nextRandomEntry()', () => {
    service.nextRandomEntry();
    expect(service.currentEntry()).toBeNull();

    vi.spyOn(Math, 'random').mockReturnValue(0);

    service.setBirthDate('2024-06-15');
    const pool = getEntriesForHoroscope('Dragon', 'Wood');
    const poolIds = pool.map((entry) => entry.id);

    const first = service.currentEntry();
    expect(first).not.toBeNull();
    expect(poolIds).toContain(first!.id);
    expect(first!.id).toBe(pool[0].id);

    service.nextRandomEntry();
    const second = service.currentEntry();
    expect(second).not.toBeNull();
    expect(poolIds).toContain(second!.id);
    expect(second!.id).not.toBe(first!.id);
    expect(second!.id).toBe(pool[1].id);
  });

  it('supports manual animal and element selection via selectSign()', () => {
    service.selectSign('Snake', 'Earth');

    const horoscope = service.horoscope();
    expect(horoscope).not.toBeNull();
    expect(horoscope?.birthDate).toBeNull();
    expect(horoscope?.zodiacYear).toBeNull();
    expect(horoscope?.animal).toBe('Snake');
    expect(horoscope?.element).toBe('Earth');
    expect(horoscope?.chineseName).toBe('土蛇');

    const poolIds = getEntriesForHoroscope('Snake', 'Earth').map((entry) => entry.id);
    const entry = service.currentEntry();
    expect(entry).not.toBeNull();
    expect(poolIds).toContain(entry!.id);
  });

  it('maps Fire Ox and every element/animal combination to Simplified Chinese characters', () => {
    expect(getChineseHoroscopeName('Fire', 'Ox')).toBe('火牛');

    const names = new Set<string>();
    for (const element of CHINESE_ELEMENTS) {
      for (const animal of CHINESE_ANIMALS) {
        const chineseName = getChineseHoroscopeName(element, animal);
        expect(chineseName).toMatch(/^[\u4e00-\u9fff]{2}$/);
        names.add(chineseName);
      }
    }
    expect(names.size).toBe(60);
  });

  it('resets horoscope and entry to null on clear()', () => {
    service.setBirthDate('2026-06-01');
    expect(service.horoscope()).not.toBeNull();
    expect(service.currentEntry()).not.toBeNull();

    service.clear();
    expect(service.horoscope()).toBeNull();
    expect(service.currentEntry()).toBeNull();
  });

  it('populates matches and famous people for both birth date and manual sign selection', () => {
    expect(service.setBirthDate('2024-06-15')).toBe(true);
    const byDate = service.horoscope();
    expect(byDate?.matches.jobs).toHaveLength(5);
    expect(byDate?.matches.friends).toEqual(['Rat', 'Monkey', 'Rabbit']);
    expect(byDate?.matches.romantic).toEqual(['Rooster', 'Rat', 'Monkey']);
    expect(byDate?.matches.hobbies).toHaveLength(5);
    expect(byDate?.famousPeople.some((person) => person.name === 'Keanu Reeves')).toBe(true);

    service.selectSign('Rooster', 'Metal');
    const bySelection = service.horoscope();
    expect(bySelection?.matches.jobs).toHaveLength(5);
    expect(bySelection?.matches.friends).toEqual(['Ox', 'Snake', 'Monkey']);
    expect(bySelection?.matches.romantic).toEqual(['Dragon', 'Ox', 'Snake']);
    expect(bySelection?.matches.hobbies).toHaveLength(5);
    expect(bySelection?.famousPeople.some((person) => person.name === 'Beyoncé')).toBe(true);
  });

  it('provides valid matches and birth-date-verified famous people for all 60 element and animal pairs', () => {
    for (const element of CHINESE_ELEMENTS) {
      for (const animal of CHINESE_ANIMALS) {
        service.selectSign(animal, element);
        const active = service.horoscope();
        expect(active).not.toBeNull();

        const { matches, famousPeople } = active!;
        expect(matches.jobs).toHaveLength(5);
        expect(new Set(matches.jobs).size).toBe(5);
        expect(matches.jobs.every((job) => job.trim().length > 0)).toBe(true);

        expect(matches.hobbies).toHaveLength(5);
        expect(new Set(matches.hobbies).size).toBe(5);
        expect(matches.hobbies.every((hobby) => hobby.trim().length > 0)).toBe(true);

        expect(matches.friends).toHaveLength(3);
        expect(new Set(matches.friends).size).toBe(3);
        expect(matches.friends).not.toContain(animal);

        expect(matches.romantic).toHaveLength(3);
        expect(new Set(matches.romantic).size).toBe(3);
        expect(matches.romantic).not.toContain(animal);

        expect(famousPeople.length).toBeGreaterThanOrEqual(3);
        for (const person of famousPeople) {
          expect(person.name.trim().length).toBeGreaterThan(0);
          expect(person.role.trim().length).toBeGreaterThan(0);
          expect(person.birthYear).toBe(Number(person.birthDate.slice(0, 4)));

          const resolved = resolveHoroscopeByBirthDate(person.birthDate);
          expect(resolved).not.toBeNull();
          expect(resolved?.element).toBe(element);
          expect(resolved?.animal).toBe(animal);
        }
      }
    }
  });
});

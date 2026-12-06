import type { ChineseAnimal, ChineseElement, FamousPerson } from './horoscope';

export const FAMOUS_PEOPLE_BY_SIGN: Readonly<
  Record<ChineseElement, Readonly<Record<ChineseAnimal, readonly FamousPerson[]>>>
> = {
  Wood: {
    Rat: [
      { name: 'Mark Zuckerberg', birthDate: '1984-05-14', birthYear: 1984, role: 'Entrepreneur' },
      { name: 'Scarlett Johansson', birthDate: '1984-11-22', birthYear: 1984, role: 'Actress' },
      { name: 'Jimmy Carter', birthDate: '1924-10-01', birthYear: 1924, role: 'Former US President' },
    ],
    Ox: [
      { name: 'Gal Gadot', birthDate: '1985-04-30', birthYear: 1985, role: 'Actress' },
      { name: 'Bruno Mars', birthDate: '1985-10-08', birthYear: 1985, role: 'Musician' },
      {
        name: 'Margaret Thatcher',
        birthDate: '1925-10-13',
        birthYear: 1925,
        role: 'Former UK Prime Minister',
      },
    ],
    Tiger: [
      { name: 'Leonardo DiCaprio', birthDate: '1974-11-11', birthYear: 1974, role: 'Actor' },
      { name: 'Penélope Cruz', birthDate: '1974-04-28', birthYear: 1974, role: 'Actress' },
      { name: 'Jonas Salk', birthDate: '1914-10-28', birthYear: 1914, role: 'Virologist' },
    ],
    Rabbit: [
      {
        name: 'Angelina Jolie',
        birthDate: '1975-06-04',
        birthYear: 1975,
        role: 'Actress & filmmaker',
      },
      { name: 'David Beckham', birthDate: '1975-05-02', birthYear: 1975, role: 'Footballer' },
      { name: 'Frank Sinatra', birthDate: '1915-12-12', birthYear: 1915, role: 'Singer & actor' },
    ],
    Dragon: [
      { name: 'Keanu Reeves', birthDate: '1964-09-02', birthYear: 1964, role: 'Actor' },
      { name: 'Sandra Bullock', birthDate: '1964-07-26', birthYear: 1964, role: 'Actress' },
      { name: 'Salvador Dalí', birthDate: '1904-05-11', birthYear: 1904, role: 'Artist' },
    ],
    Snake: [
      { name: 'Robert Downey Jr.', birthDate: '1965-04-04', birthYear: 1965, role: 'Actor' },
      { name: 'J. K. Rowling', birthDate: '1965-07-31', birthYear: 1965, role: 'Author' },
      { name: 'Björk', birthDate: '1965-11-21', birthYear: 1965, role: 'Musician' },
    ],
    Horse: [
      { name: 'Denzel Washington', birthDate: '1954-12-28', birthYear: 1954, role: 'Actor' },
      {
        name: 'Jackie Chan',
        birthDate: '1954-04-07',
        birthYear: 1954,
        role: 'Actor & martial artist',
      },
      { name: 'James Cameron', birthDate: '1954-08-16', birthYear: 1954, role: 'Filmmaker' },
    ],
    Goat: [
      {
        name: 'Bill Gates',
        birthDate: '1955-10-28',
        birthYear: 1955,
        role: 'Technologist & philanthropist',
      },
      { name: 'Steve Jobs', birthDate: '1955-02-24', birthYear: 1955, role: 'Entrepreneur' },
      {
        name: 'Tim Berners-Lee',
        birthDate: '1955-06-08',
        birthYear: 1955,
        role: 'Computer scientist',
      },
    ],
    Monkey: [
      { name: 'George Lucas', birthDate: '1944-05-14', birthYear: 1944, role: 'Filmmaker' },
      { name: 'Diana Ross', birthDate: '1944-03-26', birthYear: 1944, role: 'Singer' },
      { name: 'Michael Douglas', birthDate: '1944-09-25', birthYear: 1944, role: 'Actor' },
    ],
    Rooster: [
      { name: 'Helen Mirren', birthDate: '1945-07-26', birthYear: 1945, role: 'Actress' },
      { name: 'Eric Clapton', birthDate: '1945-03-30', birthYear: 1945, role: 'Musician' },
      { name: 'Steve Martin', birthDate: '1945-08-14', birthYear: 1945, role: 'Actor & comedian' },
    ],
    Dog: [
      { name: 'Justin Bieber', birthDate: '1994-03-01', birthYear: 1994, role: 'Singer' },
      { name: 'Jane Goodall', birthDate: '1934-04-03', birthYear: 1934, role: 'Primatologist' },
      { name: 'Carl Sagan', birthDate: '1934-11-09', birthYear: 1934, role: 'Astronomer' },
    ],
    Pig: [
      { name: 'Dua Lipa', birthDate: '1995-08-22', birthYear: 1995, role: 'Singer' },
      { name: 'Timothée Chalamet', birthDate: '1995-12-27', birthYear: 1995, role: 'Actor' },
      { name: 'Julie Andrews', birthDate: '1935-10-01', birthYear: 1935, role: 'Actress & singer' },
    ],
  },
  Fire: {
    Rat: [
      { name: 'Zendaya', birthDate: '1996-09-01', birthYear: 1996, role: 'Actress & singer' },
      { name: 'Tom Holland', birthDate: '1996-06-01', birthYear: 1996, role: 'Actor' },
      { name: 'Pope Francis', birthDate: '1936-12-17', birthYear: 1936, role: 'Religious leader' },
    ],
    Ox: [
      { name: 'Morgan Freeman', birthDate: '1937-06-01', birthYear: 1937, role: 'Actor' },
      { name: 'Anthony Hopkins', birthDate: '1937-12-31', birthYear: 1937, role: 'Actor' },
      { name: 'Simone Biles', birthDate: '1997-03-14', birthYear: 1997, role: 'Gymnast' },
    ],
    Tiger: [
      { name: 'Lady Gaga', birthDate: '1986-03-28', birthYear: 1986, role: 'Musician & actress' },
      { name: 'Usain Bolt', birthDate: '1986-08-21', birthYear: 1986, role: 'Sprinter' },
      { name: 'Marilyn Monroe', birthDate: '1926-06-01', birthYear: 1926, role: 'Actress' },
    ],
    Rabbit: [
      { name: 'Lionel Messi', birthDate: '1987-06-24', birthYear: 1987, role: 'Footballer' },
      { name: 'Novak Djokovic', birthDate: '1987-05-22', birthYear: 1987, role: 'Tennis player' },
      { name: 'Gabriel García Márquez', birthDate: '1927-03-06', birthYear: 1927, role: 'Author' },
    ],
    Dragon: [
      { name: 'Ryan Reynolds', birthDate: '1976-10-23', birthYear: 1976, role: 'Actor' },
      { name: 'Reese Witherspoon', birthDate: '1976-03-22', birthYear: 1976, role: 'Actress' },
      { name: 'Roald Dahl', birthDate: '1916-09-13', birthYear: 1916, role: 'Author' },
    ],
    Snake: [
      {
        name: 'John F. Kennedy',
        birthDate: '1917-05-29',
        birthYear: 1917,
        role: 'Former US President',
      },
      { name: 'Tom Hardy', birthDate: '1977-09-15', birthYear: 1977, role: 'Actor' },
      { name: 'Jessica Chastain', birthDate: '1977-03-24', birthYear: 1977, role: 'Actress' },
    ],
    Horse: [
      { name: 'Halle Berry', birthDate: '1966-08-14', birthYear: 1966, role: 'Actress' },
      { name: 'Salma Hayek', birthDate: '1966-09-02', birthYear: 1966, role: 'Actress' },
      { name: 'Gordon Ramsay', birthDate: '1966-11-08', birthYear: 1966, role: 'Chef' },
    ],
    Goat: [
      { name: 'Frida Kahlo', birthDate: '1907-07-06', birthYear: 1907, role: 'Painter' },
      { name: 'Nicole Kidman', birthDate: '1967-06-20', birthYear: 1967, role: 'Actress' },
      { name: 'Julia Roberts', birthDate: '1967-10-28', birthYear: 1967, role: 'Actress' },
    ],
    Monkey: [
      { name: 'Tom Hanks', birthDate: '1956-07-09', birthYear: 1956, role: 'Actor' },
      { name: 'Carrie Fisher', birthDate: '1956-10-21', birthYear: 1956, role: 'Actress & writer' },
      { name: 'Bryan Cranston', birthDate: '1956-03-07', birthYear: 1956, role: 'Actor' },
    ],
    Rooster: [
      { name: 'Hans Zimmer', birthDate: '1957-09-12', birthYear: 1957, role: 'Composer' },
      { name: 'Daniel Day-Lewis', birthDate: '1957-04-29', birthYear: 1957, role: 'Actor' },
      { name: 'Frances McDormand', birthDate: '1957-06-23', birthYear: 1957, role: 'Actress' },
    ],
    Dog: [
      { name: 'Steven Spielberg', birthDate: '1946-12-18', birthYear: 1946, role: 'Filmmaker' },
      { name: 'Freddie Mercury', birthDate: '1946-09-05', birthYear: 1946, role: 'Musician' },
      { name: 'Cher', birthDate: '1946-05-20', birthYear: 1946, role: 'Singer & actress' },
    ],
    Pig: [
      { name: 'Elton John', birthDate: '1947-03-25', birthYear: 1947, role: 'Musician' },
      { name: 'Stephen King', birthDate: '1947-09-21', birthYear: 1947, role: 'Author' },
      {
        name: 'Arnold Schwarzenegger',
        birthDate: '1947-07-30',
        birthYear: 1947,
        role: 'Actor & former governor',
      },
    ],
  },
  Earth: {
    Rat: [
      { name: 'Samuel L. Jackson', birthDate: '1948-12-21', birthYear: 1948, role: 'Actor' },
      { name: 'George R. R. Martin', birthDate: '1948-09-20', birthYear: 1948, role: 'Author' },
      { name: 'Ozzy Osbourne', birthDate: '1948-12-03', birthYear: 1948, role: 'Musician' },
    ],
    Ox: [
      { name: 'Meryl Streep', birthDate: '1949-06-22', birthYear: 1949, role: 'Actress' },
      { name: 'Bruce Springsteen', birthDate: '1949-09-23', birthYear: 1949, role: 'Musician' },
      { name: 'Sigourney Weaver', birthDate: '1949-10-08', birthYear: 1949, role: 'Actress' },
    ],
    Tiger: [
      { name: 'Shawn Mendes', birthDate: '1998-08-08', birthYear: 1998, role: 'Musician' },
      { name: 'Kylian Mbappé', birthDate: '1998-12-20', birthYear: 1998, role: 'Footballer' },
      {
        name: 'Kofi Annan',
        birthDate: '1938-04-08',
        birthYear: 1938,
        role: 'Former UN Secretary-General',
      },
    ],
    Rabbit: [
      { name: 'Tina Turner', birthDate: '1939-11-26', birthYear: 1939, role: 'Singer' },
      { name: 'Ian McKellen', birthDate: '1939-05-25', birthYear: 1939, role: 'Actor' },
      { name: 'Francis Ford Coppola', birthDate: '1939-04-07', birthYear: 1939, role: 'Filmmaker' },
    ],
    Dragon: [
      { name: 'Adele', birthDate: '1988-05-05', birthYear: 1988, role: 'Singer' },
      {
        name: 'Rihanna',
        birthDate: '1988-02-20',
        birthYear: 1988,
        role: 'Singer & entrepreneur',
      },
      { name: 'Emma Stone', birthDate: '1988-11-06', birthYear: 1988, role: 'Actress' },
    ],
    Snake: [
      { name: 'Taylor Swift', birthDate: '1989-12-13', birthYear: 1989, role: 'Singer-songwriter' },
      { name: 'Daniel Radcliffe', birthDate: '1989-07-23', birthYear: 1989, role: 'Actor' },
      { name: 'Audrey Hepburn', birthDate: '1929-05-04', birthYear: 1929, role: 'Actress' },
    ],
    Horse: [
      {
        name: 'Nelson Mandela',
        birthDate: '1918-07-18',
        birthYear: 1918,
        role: 'Former South African President',
      },
      { name: 'Kobe Bryant', birthDate: '1978-08-23', birthYear: 1978, role: 'Basketball player' },
      { name: 'Zoe Saldaña', birthDate: '1978-06-19', birthYear: 1978, role: 'Actress' },
    ],
    Goat: [
      { name: 'Heath Ledger', birthDate: '1979-04-04', birthYear: 1979, role: 'Actor' },
      { name: 'Chris Pratt', birthDate: '1979-06-21', birthYear: 1979, role: 'Actor' },
      { name: 'Jason Momoa', birthDate: '1979-08-01', birthYear: 1979, role: 'Actor' },
    ],
    Monkey: [
      { name: 'Will Smith', birthDate: '1968-09-25', birthYear: 1968, role: 'Actor & musician' },
      { name: 'Hugh Jackman', birthDate: '1968-10-12', birthYear: 1968, role: 'Actor' },
      { name: 'Céline Dion', birthDate: '1968-03-30', birthYear: 1968, role: 'Singer' },
    ],
    Rooster: [
      {
        name: 'Jennifer Lopez',
        birthDate: '1969-07-24',
        birthYear: 1969,
        role: 'Singer & actress',
      },
      { name: 'Cate Blanchett', birthDate: '1969-05-14', birthYear: 1969, role: 'Actress' },
      { name: 'Matthew McConaughey', birthDate: '1969-11-04', birthYear: 1969, role: 'Actor' },
    ],
    Dog: [
      { name: 'Madonna', birthDate: '1958-08-16', birthYear: 1958, role: 'Singer' },
      { name: 'Michael Jackson', birthDate: '1958-08-29', birthYear: 1958, role: 'Musician' },
      { name: 'Prince', birthDate: '1958-06-07', birthYear: 1958, role: 'Musician' },
    ],
    Pig: [
      { name: 'Emma Thompson', birthDate: '1959-04-15', birthYear: 1959, role: 'Actress' },
      { name: 'Hugh Laurie', birthDate: '1959-06-11', birthYear: 1959, role: 'Actor & musician' },
      { name: 'Magic Johnson', birthDate: '1959-08-14', birthYear: 1959, role: 'Basketball player' },
    ],
  },
  Metal: {
    Rat: [
      { name: 'Bono', birthDate: '1960-05-10', birthYear: 1960, role: 'Musician' },
      { name: 'Diego Maradona', birthDate: '1960-10-30', birthYear: 1960, role: 'Footballer' },
      { name: 'Antonio Banderas', birthDate: '1960-08-10', birthYear: 1960, role: 'Actor' },
    ],
    Ox: [
      {
        name: 'Barack Obama',
        birthDate: '1961-08-04',
        birthYear: 1961,
        role: 'Former US President',
      },
      { name: 'George Clooney', birthDate: '1961-05-06', birthYear: 1961, role: 'Actor' },
      {
        name: 'Walt Disney',
        birthDate: '1901-12-05',
        birthYear: 1901,
        role: 'Animator & filmmaker',
      },
    ],
    Tiger: [
      { name: 'Stevie Wonder', birthDate: '1950-05-13', birthYear: 1950, role: 'Musician' },
      { name: 'Bill Murray', birthDate: '1950-09-21', birthYear: 1950, role: 'Actor' },
      { name: 'Steve Wozniak', birthDate: '1950-08-11', birthYear: 1950, role: 'Computer engineer' },
    ],
    Rabbit: [
      { name: 'Robin Williams', birthDate: '1951-07-21', birthYear: 1951, role: 'Actor & comedian' },
      { name: 'Sting', birthDate: '1951-10-02', birthYear: 1951, role: 'Musician' },
      { name: 'Sally Ride', birthDate: '1951-05-26', birthYear: 1951, role: 'Astronaut' },
    ],
    Dragon: [
      { name: 'John Lennon', birthDate: '1940-10-09', birthYear: 1940, role: 'Musician' },
      {
        name: 'Bruce Lee',
        birthDate: '1940-11-27',
        birthYear: 1940,
        role: 'Martial artist & actor',
      },
      { name: 'Pelé', birthDate: '1940-10-23', birthYear: 1940, role: 'Footballer' },
    ],
    Snake: [
      { name: 'Bob Dylan', birthDate: '1941-05-24', birthYear: 1941, role: 'Singer-songwriter' },
      { name: 'Billie Eilish', birthDate: '2001-12-18', birthYear: 2001, role: 'Musician' },
      { name: 'Paul Simon', birthDate: '1941-10-13', birthYear: 1941, role: 'Musician' },
    ],
    Horse: [
      { name: 'Neil Armstrong', birthDate: '1930-08-05', birthYear: 1930, role: 'Astronaut' },
      { name: 'Emma Watson', birthDate: '1990-04-15', birthYear: 1990, role: 'Actress' },
      { name: 'Margot Robbie', birthDate: '1990-07-02', birthYear: 1990, role: 'Actress' },
    ],
    Goat: [
      { name: 'Ed Sheeran', birthDate: '1991-02-17', birthYear: 1991, role: 'Singer-songwriter' },
      { name: 'Toni Morrison', birthDate: '1931-02-18', birthYear: 1931, role: 'Author' },
      { name: 'Leonard Nimoy', birthDate: '1931-03-26', birthYear: 1931, role: 'Actor' },
    ],
    Monkey: [
      { name: 'Ryan Gosling', birthDate: '1980-11-12', birthYear: 1980, role: 'Actor' },
      { name: 'Venus Williams', birthDate: '1980-06-17', birthYear: 1980, role: 'Tennis player' },
      { name: 'Rosalind Franklin', birthDate: '1920-07-25', birthYear: 1920, role: 'Chemist' },
    ],
    Rooster: [
      { name: 'Beyoncé', birthDate: '1981-09-04', birthYear: 1981, role: 'Singer' },
      { name: 'Serena Williams', birthDate: '1981-09-26', birthYear: 1981, role: 'Tennis player' },
      { name: 'Roger Federer', birthDate: '1981-08-08', birthYear: 1981, role: 'Tennis player' },
    ],
    Dog: [
      { name: 'Christopher Nolan', birthDate: '1970-07-30', birthYear: 1970, role: 'Filmmaker' },
      { name: 'Matt Damon', birthDate: '1970-10-08', birthYear: 1970, role: 'Actor' },
      { name: 'Tina Fey', birthDate: '1970-05-18', birthYear: 1970, role: 'Writer & actress' },
    ],
    Pig: [
      { name: 'Elon Musk', birthDate: '1971-06-28', birthYear: 1971, role: 'Entrepreneur' },
      { name: 'Snoop Dogg', birthDate: '1971-10-20', birthYear: 1971, role: 'Musician' },
      { name: 'Amy Poehler', birthDate: '1971-09-16', birthYear: 1971, role: 'Actress & comedian' },
    ],
  },
  Water: {
    Rat: [
      {
        name: 'Alan Turing',
        birthDate: '1912-06-23',
        birthYear: 1912,
        role: 'Mathematician & computer scientist',
      },
      { name: 'Dwayne Johnson', birthDate: '1972-05-02', birthYear: 1972, role: 'Actor' },
      { name: 'Eminem', birthDate: '1972-10-17', birthYear: 1972, role: 'Musician' },
    ],
    Ox: [
      {
        name: 'Albert Camus',
        birthDate: '1913-11-07',
        birthYear: 1913,
        role: 'Author & philosopher',
      },
      {
        name: 'Pharrell Williams',
        birthDate: '1973-04-05',
        birthYear: 1973,
        role: 'Musician & producer',
      },
      { name: 'Jim Parsons', birthDate: '1973-03-24', birthYear: 1973, role: 'Actor' },
    ],
    Tiger: [
      { name: 'Tom Cruise', birthDate: '1962-07-03', birthYear: 1962, role: 'Actor' },
      { name: 'Michelle Yeoh', birthDate: '1962-08-06', birthYear: 1962, role: 'Actress' },
      { name: 'John Steinbeck', birthDate: '1902-02-27', birthYear: 1902, role: 'Author' },
    ],
    Rabbit: [
      { name: 'Michael Jordan', birthDate: '1963-02-17', birthYear: 1963, role: 'Basketball player' },
      { name: 'Brad Pitt', birthDate: '1963-12-18', birthYear: 1963, role: 'Actor' },
      { name: 'George Orwell', birthDate: '1903-06-25', birthYear: 1903, role: 'Author' },
    ],
    Dragon: [
      { name: 'Liam Neeson', birthDate: '1952-06-07', birthYear: 1952, role: 'Actor' },
      { name: 'Jeff Goldblum', birthDate: '1952-10-22', birthYear: 1952, role: 'Actor' },
      { name: 'Patrick Swayze', birthDate: '1952-08-18', birthYear: 1952, role: 'Actor' },
    ],
    Snake: [
      { name: 'Pierce Brosnan', birthDate: '1953-05-16', birthYear: 1953, role: 'Actor' },
      { name: 'Cyndi Lauper', birthDate: '1953-06-22', birthYear: 1953, role: 'Musician' },
      {
        name: 'Tony Blair',
        birthDate: '1953-05-06',
        birthYear: 1953,
        role: 'Former UK Prime Minister',
      },
    ],
    Horse: [
      { name: 'Paul McCartney', birthDate: '1942-06-18', birthYear: 1942, role: 'Musician' },
      { name: 'Harrison Ford', birthDate: '1942-07-13', birthYear: 1942, role: 'Actor' },
      { name: 'Aretha Franklin', birthDate: '1942-03-25', birthYear: 1942, role: 'Singer' },
    ],
    Goat: [
      { name: 'Mick Jagger', birthDate: '1943-07-26', birthYear: 1943, role: 'Musician' },
      { name: 'Robert De Niro', birthDate: '1943-08-17', birthYear: 1943, role: 'Actor' },
      {
        name: 'Olivia Rodrigo',
        birthDate: '2003-02-20',
        birthYear: 2003,
        role: 'Singer-songwriter',
      },
    ],
    Monkey: [
      { name: 'Selena Gomez', birthDate: '1992-07-22', birthYear: 1992, role: 'Singer & actress' },
      { name: 'Miley Cyrus', birthDate: '1992-11-23', birthYear: 1992, role: 'Singer & actress' },
      { name: 'Johnny Cash', birthDate: '1932-02-26', birthYear: 1932, role: 'Musician' },
    ],
    Rooster: [
      { name: 'Ariana Grande', birthDate: '1993-06-26', birthYear: 1993, role: 'Singer & actress' },
      {
        name: 'Ruth Bader Ginsburg',
        birthDate: '1933-03-15',
        birthYear: 1933,
        role: 'Supreme Court Justice',
      },
      { name: 'Michael Caine', birthDate: '1933-03-14', birthYear: 1933, role: 'Actor' },
    ],
    Dog: [
      { name: 'Anne Hathaway', birthDate: '1982-11-12', birthYear: 1982, role: 'Actress' },
      { name: 'Prince William', birthDate: '1982-06-21', birthYear: 1982, role: 'British royal' },
      { name: 'Stan Lee', birthDate: '1922-12-28', birthYear: 1922, role: 'Comic book writer' },
    ],
    Pig: [
      { name: 'Chris Hemsworth', birthDate: '1983-08-11', birthYear: 1983, role: 'Actor' },
      { name: 'Mila Kunis', birthDate: '1983-08-14', birthYear: 1983, role: 'Actress' },
      { name: 'Amy Winehouse', birthDate: '1983-09-14', birthYear: 1983, role: 'Singer' },
    ],
  },
};

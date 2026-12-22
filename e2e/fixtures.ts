import { test as base, expect } from '@playwright/test';

/**
 * E2E tests never call the real Rick & Morty API: it can be down or rate-limited, and its data can change.
 * This fixture (`auto: true`) mocks the API before every test. A test can change the answers through `api`.
 */
export interface MockApi {
  /** HTTP status for the list request; set e.g. 500 to test the error state. */
  listStatus: number;
}

const PAGE_SIZE = 10;

const NAMES = [
  'Rick Sanchez',
  'Morty Smith',
  'Summer Smith',
  'Beth Smith',
  'Jerry Smith',
  'Toxic Rick',
  'Doofus Rick',
  'Squanchy',
  'Birdperson',
  'Mr. Meeseeks',
  'Abradolf Lincler',
  'Krombopulos Michael',
  'Unity',
  'Mr. Poopybutthole',
  'Scary Terry',
  'Gearhead',
  'Tammy Guetermann',
  'Pickle Rick',
  'Evil Morty',
  'Noob-Noob',
  'Snuffles',
  'Revolio Clockberg Jr.',
  'Ice-T',
  'Jessica',
  'Principal Vagina',
];

const characters = NAMES.map((name, index) => ({
  id: index + 1,
  name,
  status: index % 4 === 3 ? 'Dead' : 'Alive',
  species: 'Human',
  gender: 'Male',
  image: `https://rickandmortyapi.com/api/character/avatar/${index + 1}.jpeg`,
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
}));

const AVATAR_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#8fd16a"/></svg>';

export const test = base.extend<{ api: MockApi }>({
  api: [
    async ({ page }, provide) => {
      const api: MockApi = { listStatus: 200 };

      await page.route('https://rickandmortyapi.com/api/**', async (route) => {
        const url = new URL(route.request().url());

        if (url.pathname.includes('/avatar/')) {
          await route.fulfill({ contentType: 'image/svg+xml', body: AVATAR_SVG });
          return;
        }

        const detail = /\/character\/(\d+)$/u.exec(url.pathname);
        if (detail) {
          const character = characters.find(({ id }) => id === Number(detail[1]));
          if (!character) {
            await route.fulfill({ status: 404, json: { error: 'x' } });
            return;
          }
          await route.fulfill({ json: character });
          return;
        }

        const name = (url.searchParams.get('name') ?? '').toLowerCase();
        const pageNumber = Number(url.searchParams.get('page') ?? '1');
        const found = characters.filter((character) => character.name.toLowerCase().includes(name));
        const pages = Math.ceil(found.length / PAGE_SIZE);
        if (api.listStatus !== 200 || pageNumber > pages) {
          await route.fulfill({
            status: api.listStatus === 200 ? 404 : api.listStatus,
            json: { error: 'x' },
          });
          return;
        }
        await route.fulfill({
          json: {
            info: { count: found.length, pages, next: null, prev: null },
            results: found.slice((pageNumber - 1) * PAGE_SIZE, pageNumber * PAGE_SIZE),
          },
        });
      });

      await provide(api);
    },
    { auto: true },
  ],
});

export { expect };

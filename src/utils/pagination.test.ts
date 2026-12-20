import { getPageHref, parsePage } from './pagination';

describe('pagination utils', () => {
  it('parses only positive whole numbers', () => {
    expect(parsePage('3')).toBe(3);
    expect(parsePage(null)).toBeNull();
    expect(parsePage('abc')).toBeNull();
    expect(parsePage('0')).toBeNull();
    expect(parsePage('-5')).toBeNull();
  });

  it('keeps other params when building a page link', () => {
    const params = new URLSearchParams('page=2&search=rick');
    expect(getPageHref(params, 3)).toBe('?page=3&search=rick');
    expect(params.get('page')).toBe('2');
  });
});

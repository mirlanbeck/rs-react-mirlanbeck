import { getPageHref, parseId, parsePage, parseSearch } from './pagination';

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

  it('reads the search trimmed, or an empty string', () => {
    expect(parseSearch(new URLSearchParams('search=%20rick%20'))).toBe('rick');
    expect(parseSearch(new URLSearchParams('page=1'))).toBe('');
  });

  it('parses a character id the same way as a page', () => {
    expect(parseId('5')).toBe(5);
    expect(parseId('')).toBeNull();
    expect(parseId('abc')).toBeNull();
    expect(parseId('0')).toBeNull();
  });
});

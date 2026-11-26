import { describe, expect, it } from 'vitest';
import { skills } from '../data.js';
import { tokenize } from '../lib/highlight.js';

const kinds = (line, lang) =>
  tokenize(line, lang)
    .filter((part) => part.kind !== 'plain')
    .map((part) => [part.text, part.kind]);

describe('tokenize', () => {
  it('keeps every character of the line', () => {
    const line = '  const inCart = useSelector(selectInCart(product.id)); // why';
    expect(
      tokenize(line, 'jsx')
        .map((part) => part.text)
        .join(''),
    ).toBe(line);
  });

  it('colours keywords, components, strings and comments in JSX', () => {
    expect(
      kinds("export function Card() { return <Button>{'Add'}</Button>; } // ok", 'jsx'),
    ).toEqual([
      ['export', 'keyword'],
      ['function', 'keyword'],
      ['Card', 'type'],
      ['return', 'keyword'],
      ['<Button', 'tag'],
      ['>', 'tag'],
      ["'Add'", 'string'],
      ['</Button', 'tag'],
      ['>', 'tag'],
      ['// ok', 'comment'],
    ]);
  });

  it('reads SQL keywords in any case and -- comments', () => {
    expect(kinds('-- top ten', 'sql')).toEqual([['-- top ten', 'comment']]);
    expect(kinds('SELECT TOP (10) Name', 'sql')).toEqual([
      ['SELECT', 'keyword'],
      ['TOP', 'keyword'],
      ['10', 'number'],
    ]);
  });

  it('does not treat C# decrement-like text as a comment', () => {
    expect(kinds('var x = y--;', 'cs')).not.toContainEqual(['--;', 'comment']);
  });

  it('has a snippet for every skill area, short enough for the editor', () => {
    for (const skill of skills) {
      expect(skill.sample?.code, skill.title).toBeTruthy();
      expect(skill.sample.code.split('\n').length, skill.title).toBeLessThanOrEqual(16);
    }
  });
});

/**
 * A tiny syntax highlighter for the short snippets in the skills showcase.
 * It only needs to colour a handful of token kinds believably, so a single
 * regular expression per line is enough (no parser, no dependency).
 */
const KEYWORDS = {
  js: 'export default function const let return import from if else await async new typeof null undefined true false',
  cs: 'public private protected readonly class async await return var new is null int string void',
  sql: 'select top from join on where group by order desc asc as and or inner left',
};
KEYWORDS.jsx = KEYWORDS.js;
KEYWORDS.tsx = `${KEYWORDS.js} type interface`;

const keywordSets = Object.fromEntries(
  Object.entries(KEYWORDS).map(([lang, words]) => [lang, new Set(words.split(' '))]),
);

const TOKEN =
  /(\/\/.*$|--.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`[^`]*`)|(<\/?[A-Za-z][\w.]*|\/>|(?<![=\s-])>)|(\b\d+\b)|([A-Za-z_][\w]*)/g;

/**
 * Splits one line of `lang` code into `{ text, kind }` parts, where kind is
 * comment | string | tag | number | keyword | type | plain.
 */
export function tokenize(line, lang = 'js') {
  const keywords = keywordSets[lang] ?? keywordSets.js;
  const caseless = lang === 'sql';
  const parts = [];
  let last = 0;

  for (const match of line.matchAll(TOKEN)) {
    const [text, comment, string, tag, number, word] = match;
    if (match.index > last) parts.push({ text: line.slice(last, match.index), kind: 'plain' });
    let kind = 'plain';
    if (comment) kind = lang === 'sql' || comment.startsWith('//') ? 'comment' : 'plain';
    else if (string) kind = 'string';
    else if (tag) kind = lang === 'jsx' || lang === 'tsx' ? 'tag' : 'plain';
    else if (number) kind = 'number';
    else if (word && keywords.has(caseless ? word.toLowerCase() : word)) kind = 'keyword';
    else if (word && /^[A-Z]/.test(word) && !caseless) kind = 'type';
    parts.push({ text, kind });
    last = match.index + text.length;
  }
  if (last < line.length) parts.push({ text: line.slice(last), kind: 'plain' });
  return parts;
}

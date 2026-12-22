import assert from 'node:assert/strict';
import test from 'node:test';
import { findGroup, toDomain } from '../rules.js';

test('toDomain cleans up what people paste', () => {
  const cases = {
    'example.com': 'example.com',
    'https://www.Example.com/some/page?q=1': 'example.com',
    'www.example.com': 'example.com',
    '*.example.com': 'example.com',
    'example.com:8080': 'example.com',
    'example.com.': 'example.com',
    'user@example.com': 'example.com',
    'münchen.de': 'xn--mnchen-3ya.de',
    'mail.example.com': 'mail.example.com',
    'www.com': 'www.com',
    localhost: 'localhost',
    'https://': '',
    'exa<mple.com': '',
  };
  for (const [input, expected] of Object.entries(cases)) assert.equal(toDomain(input), expected, input);
});

test('findGroup matches subdomains, and the most specific domain wins', () => {
  const groups = [
    { name: 'A', domains: ['example.com'] },
    { name: 'B', domains: ['mail.example.com', 'other.com', 'example.com'] },
  ];
  for (const order of [groups, groups.toReversed()]) {
    assert.equal(findGroup(order, 'https://mail.example.com/x').name, 'B');
    assert.equal(findGroup(order, 'https://a.mail.example.com/x').name, 'B');
  }
  assert.equal(findGroup(groups, 'https://docs.example.com').name, 'A'); // same domain twice: top one
  assert.equal(findGroup(groups, 'https://other.com').name, 'B');
  assert.equal(findGroup(groups, 'https://notexample.com'), undefined);
  assert.equal(findGroup(groups, 'not a url'), undefined);
});

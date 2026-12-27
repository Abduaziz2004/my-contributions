import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readme, tanla } from './royxat.js';

const repo = (o) => ({ name: 'x', url: 'https://github.com/a/x', description: 'tavsif', language: 'Go', topics: [], sayt: null, yaratilgan: '2026-01-01', ...o });

test('faqat ochiq, tavsifli va o\'zimniki tanlanadi', () => {
  const r = [
    { name: 'yaxshi', description: 'bor' },
    { name: 'tavsifsiz', description: null },
    { name: 'yopiq', description: 'bor', private: true },
    { name: 'nusxa', description: 'bor', fork: true },
    { name: 'eski', description: 'bor', archived: true },
    { name: 'my-contributions', description: 'bor' },
    { name: 'Ali', description: 'bor' },
    { name: 'ali.github.io', description: 'bor' },
  ];
  assert.deepEqual(tanla(r, 'Ali').map((x) => x.name), ['yaxshi']);
});

test('har loyiha bitta guruhda, yangisi tepada', () => {
  const matn = readme({
    login: 'Ali',
    hissalar: [],
    repolar: [repo({ name: 'eski', topics: ['crm', 'tutorial'] }), repo({ name: 'yangi', topics: ['crm'], yaratilgan: '2026-05-01' }), repo({ name: 'sayt' })],
  });
  assert.equal(matn.match(/\[eski\]/g).length, 1);
  assert.ok(matn.indexOf('[yangi]') < matn.indexOf('[eski]'));
  assert.ok(matn.includes('## Saytlar va ilovalar') && !matn.includes('## O\'quv materiallari'));
  assert.ok(!matn.includes('Boshqa loyihalarga'));
});

test('tavsif jadvalni buzmaydi, tili yo\'q bo\'lsa chiziqcha chiqadi', () => {
  const matn = readme({ login: 'Ali', hissalar: [], repolar: [repo({ description: 'a | b\n<img>', language: null })] });
  assert.ok(matn.includes('| a \\| b &lt;img> | — |'));
});

test('tashqi hissa chiqadi', () => {
  const hissalar = [{ repo: 'b/c', title: 'Fix', url: 'https://github.com/b/c/pull/1', sana: '2026-01-02' }];
  assert.ok(readme({ login: 'Ali', hissalar, repolar: [] }).includes('| [b/c](https://github.com/b/c) | [Fix](https://github.com/b/c/pull/1) | 2026-01-02 |'));
});

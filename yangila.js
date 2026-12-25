// GitHub'dan ma'lumot olib, README.md ni yangilaydi.
//   node yangila.js            (GITHUB_TOKEN bo'lsa, so'rovlar chegarasi kattaroq bo'ladi)
import { writeFile } from 'node:fs/promises';
import { readme, tanla } from './royxat.js';

const LOGIN = process.env.LOGIN || 'Abduaziz2004';
const token = process.env.GITHUB_TOKEN;

/** Xato bo'lsa to'xtaymiz: chala ro'yxat yozilgandan ko'ra eskisi qolgani yaxshi. */
async function api(yol) {
  const javob = await fetch(`https://api.github.com/${yol}`, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'my-contributions',
      ...(token && { authorization: `Bearer ${token}` }),
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!javob.ok) throw new Error(`${yol}: ${javob.status} ${await javob.text()}`);
  return { data: await javob.json(), link: javob.headers.get('link') ?? '' };
}

/** Hamma sahifalarni yig'adi. */
async function hammasi(yol, ichidan = (d) => d) {
  const natija = [];
  for (let sahifa = 1; ; sahifa++) {
    const { data, link } = await api(`${yol}&per_page=100&page=${sahifa}`);
    natija.push(...ichidan(data));
    if (!link.includes('rel="next"')) return natija;
  }
}

const xom = await hammasi(`users/${LOGIN}/repos?type=owner`);
const repolar = tanla(xom, LOGIN).map((r) => ({
  name: r.name,
  url: r.html_url,
  description: r.description,
  language: r.language,
  topics: r.topics ?? [],
  sayt: r.homepage || (r.has_pages ? `https://${LOGIN.toLowerCase()}.github.io/${r.name}/` : null),
  yaratilgan: r.created_at,
}));
const sorov = encodeURIComponent(`author:${LOGIN} -user:${LOGIN} type:pr is:merged is:public`);
const hissalar = (await hammasi(`search/issues?q=${sorov}&sort=created`, (d) => d.items)).map((p) => ({
  repo: p.repository_url.split('/').slice(-2).join('/'),
  title: p.title,
  url: p.html_url,
  sana: p.closed_at.slice(0, 10),
}));

await writeFile(new URL('README.md', import.meta.url), readme({ login: LOGIN, repolar, hissalar }));
console.log(`${repolar.length} ta loyiha, ${hissalar.length} ta tashqi hissa`);

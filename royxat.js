// Ma'lumotdan README matnini yasaydi. Internetga chiqmaydi, shuning uchun oson testlanadi.

/** Guruhlar tartib bilan: loyiha birinchi mos kelganiga tushadi. */
const GURUHLAR = [
  { nomi: 'CRM tizimlari', mos: (r) => r.topics.includes('crm') },
  { nomi: 'O\'quv materiallari', mos: (r) => r.topics.includes('tutorial') },
  { nomi: 'Saytlar va ilovalar', mos: () => true },
];

// Repo tavsifi jadvalni buzmasin
const katak = (matn) => String(matn).replace(/\s+/g, ' ').replaceAll('|', '\\|').replaceAll('<', '&lt;').trim();

/** Ro'yxatga faqat tavsifi bor, ochiq va o'zim yaratgan loyihalar kiradi. */
export function tanla(repolar, login) {
  const kirmaydi = [login, `${login}.github.io`, 'my-contributions'].map((n) => n.toLowerCase());
  return repolar.filter(
    (r) => !r.private && !r.fork && !r.archived && r.description && !kirmaydi.includes(r.name.toLowerCase()),
  );
}

export function readme({ login, repolar, hissalar }) {
  const qatorlar = [
    '# Hissalarim',
    '',
    `[${login}](https://github.com/${login}) ochiq kodda qilgan ishlar: ${repolar.length} ta loyiha.`,
    '',
  ];

  if (hissalar.length > 0) {
    qatorlar.push('## Boshqa loyihalarga qo\'shgan hissam', '', '| Loyiha | Pull request | Sana |', '|---|---|---|');
    for (const h of hissalar) {
      qatorlar.push(`| [${h.repo}](https://github.com/${h.repo}) | [${katak(h.title)}](${h.url}) | ${h.sana} |`);
    }
    qatorlar.push('');
  }

  const qolgan = new Set(repolar);
  for (const guruh of GURUHLAR) {
    const ichida = [...qolgan].filter(guruh.mos).sort((a, b) => b.yaratilgan.localeCompare(a.yaratilgan) || a.name.localeCompare(b.name));
    if (ichida.length === 0) continue;
    qatorlar.push(`## ${guruh.nomi}`, '', '| Loyiha | Nima qiladi | Til |', '|---|---|---|');
    for (const r of ichida) {
      qolgan.delete(r);
      const jonli = r.sayt ? `<br>[Jonli ko'rish](${r.sayt})` : '';
      qatorlar.push(`| [${r.name}](${r.url})${jonli} | ${katak(r.description.replace(/\s*Jonli demo ↓$/, ''))} | ${r.language ?? '—'} |`);
    }
    qatorlar.push('');
  }

  qatorlar.push(
    '---',
    '',
    'Bu sahifani [`yangila.js`](yangila.js) har hafta GitHub ma\'lumotidan o\'zi yasaydi, qo\'lda tahrirlanmaydi. '
      + 'Ro\'yxatga tavsifi yozilgan ochiq loyihalar va boshqalarning loyihalarida qabul qilingan pull request\'lar kiradi. '
      + 'Shu reponing o\'zi hisobga olinmaydi.',
    '',
  );
  return qatorlar.join('\n');
}

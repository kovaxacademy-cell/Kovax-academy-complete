// Tèks sou sètifika a: dire kou a (h), sa etidyan an aprann (s, yon liy pou chak bagay) ak pawòl ankourajman an (m).
// Se tèks nòmal yo. Admin lan ka chanje yo pa kou ak pa lang (settings._cert_txt), oswa sou yon sèl sètifika.
const M = { ht: 'Efò ou fè jodi a ap louvri pòt demen ou.', fr: 'Vos efforts d’aujourd’hui ouvriront vos portes de demain.', en: 'The work you put in here will open doors tomorrow.', es: 'Su esfuerzo de hoy abrirá las puertas de mañana.', pt: 'O seu esforço de hoje abrirá as portas de amanhã.' };
const H = (n) => ({ ht: `${n} mwa, 6 èdtan klas pa semèn`, fr: `${n} mois, 6 heures de cours par semaine`, en: `${n} months, 6 class hours per week`, es: `${n} meses, 6 horas de clase por semana`, pt: `${n} meses, 6 horas de aula por semana` });
const S = {
  anglais: {
    ht: 'Pale ak konprann anglè chak jou\nEkri mesaj ak email pou travay\nVokabilè travay, lekòl, lopital ak magazen\nPoze kesyon epi reponn an anglè',
    fr: 'Parler et comprendre l’anglais du quotidien\nÉcrire des messages et des e-mails de travail\nVocabulaire du travail, de l’école, de la santé et des achats\nPoser des questions et répondre en anglais',
    en: 'Speaking and understanding everyday English\nWriting messages and emails for work\nVocabulary for work, school, health care and shopping\nAsking and answering questions in English',
    es: 'Hablar y comprender el inglés cotidiano\nEscribir mensajes y correos de trabajo\nVocabulario del trabajo, la escuela, la salud y las compras\nHacer preguntas y responder en inglés',
    pt: 'Falar e compreender o inglês do dia a dia\nEscrever mensagens e e-mails de trabalho\nVocabulário do trabalho, da escola, da saúde e das compras\nFazer perguntas e responder em inglês'
  },
  informatique: {
    ht: 'Sèvi ak òdinatè ak entènèt\nZouti travay tankou Microsoft Office\nBaz rezo enfòmatik\nPwoteje kont ak enfòmasyon sou entènèt',
    fr: 'Utiliser un ordinateur et Internet\nOutils de bureau comme Microsoft Office\nBases des réseaux informatiques\nProtéger ses comptes et ses données en ligne',
    en: 'Using a computer and the internet\nOffice tools such as Microsoft Office\nComputer networking basics\nProtecting accounts and personal data online',
    es: 'Usar la computadora e internet\nHerramientas de oficina como Microsoft Office\nBases de las redes informáticas\nProteger cuentas y datos en línea',
    pt: 'Usar o computador e a internet\nFerramentas de escritório como o Microsoft Office\nNoções básicas de redes\nProteger contas e dados na internet'
  }
};
const LGS = ['ht', 'fr', 'en', 'es', 'pt'], HH = { anglais: H(12), informatique: H(4) };
export const certDef = Object.fromEntries(['anglais', 'informatique', 'lot'].map(c => [c, Object.fromEntries(LGS.map(l => [l, { h: HH[c]?.[l] || '', s: S[c]?.[l] || '', m: M[l] }]))]));
const line = (v, n) => String(v ?? '').replace(/[<>]/g, '').replace(/[^\S\n]+/g, ' ').trim().slice(0, n);
export const cleanTx = (x = {}) => Object.fromEntries([['h', line(x.h, 90).replace(/\n/g, ' ')], ['s', line(x.s, 700).split('\n').map(y => y.replace(/^[\s•*-]+(?=\S)/, '').trim().slice(0, 80)).filter(Boolean).slice(0, 6).join('\n') || (/^\s*-\s*$/.test(x.s || '') ? '-' : '')], ['m', line(x.m, 130).replace(/\n/g, ' ')]].filter(([, v]) => v));
// Tèks nòmal kou a nan lang sa a, ak chanjman admin lan
export const baseTx = (saved, cid, lang) => { const c = certDef[cid] ? cid : 'lot', l = LGS.includes(lang) ? lang : 'en'; return { ...certDef[c][l], ...(saved?.[c]?.[l] || {}) }; };
// Yon sètifika ki siyen kenbe tèks li te genyen jou a (z), menm si modèl la chanje apre
export function fullTx(c, saved) {
  const { z, ...own } = c.texts || {}, b = z && z.c === c.course_id && z.l === c.lang ? z.v : baseTx(saved, c.course_id, c.lang), o = { ...own };
  for (const k of ['h', 's', 'm']) { const v = own[k] || b[k] || ''; o[k] = v.trim() === '-' ? '' : v; }
  return o;
}
export const freeze = (c, saved) => { const z = c.texts?.z; return z && z.c === c.course_id && z.l === c.lang ? z : { c: c.course_id, l: c.lang, v: baseTx(saved, c.course_id, c.lang) }; };

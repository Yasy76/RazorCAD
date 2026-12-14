// Languages of the interface (View ▸ Language). t(text) gives the English text in the language chosen, from its
// dictionary (app/js/i18n/<code>.js: { "English": "Translation" }); anything not in it stays English. Labels made of
// parts ("Features ▸ Fillet…", "● Shaded") are translated part by part.
//
// Only what is shown is translated: commands keep their English names inside (macros, shortcuts and the command
// search use them), and documents are the same in every language.
export const LANGUAGES = [['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español']];

let lang = 'en', dict = null;

export const language = () => lang;
export function t(s) {
  if (!dict || s == null) return s;
  const str = String(s);
  const hit = dict[str];
  if (hit != null) return hit;
  const m = /^([●　\s]*)([\s\S]*?)(…?)$/.exec(str);
  const pre = m[1], core = m[2], ell = m[3];
  if (core.includes(' ▸ ')) return pre + core.split(' ▸ ').map((x) => dict[x] ?? dict[x + '…']?.replace(/…$/, '') ?? x).join(' ▸ ') + ell;
  if (pre || ell) { const c = dict[core]; if (c != null) return pre + c + ell; }
  // (a count after it: "Mates (2)")
  const n = /^(.*?)(\s?\(\d+\))$/.exec(str);
  if (n && dict[n[1]] != null) return dict[n[1]] + n[2];
  return str;
}

// The language set (loading its dictionary); the 'razorcad-lang' event tells the interface to draw itself again.
export async function setLanguage(code) {
  const known = LANGUAGES.some(([c]) => c === code) ? code : 'en';
  if (known === 'en') dict = null;
  else {
    try { dict = (await import(`./i18n/${known}.js`)).default; } catch { dict = null; return setLanguage('en'); }
  }
  lang = known;
  document.documentElement.lang = known;
  window.dispatchEvent(new CustomEvent('razorcad-lang', { detail: known }));
  return known;
}

// Traduction des panneaux : textes affichés dans #pm sans passer par t()
const RULES = [
  [/^Dimension ID (\S+): type it in another value to drive it from this one\. Click the tag to rename\.$/, (m) => `Repère de cote ${m[1]} : saisissez-le dans une autre valeur pour la piloter. Cliquez sur l'étiquette pour renommer.`],
  [/^(.*) in the manual \(F1\)$/, (m) => `${t(m[1])} dans le manuel (F1)`],
];
function trDom(s) {
  if (!s) return s;
  const core = s.trim();
  if (!core) return s;
  let out = t(core);
  if (out === core && lang === 'fr') for (const [re, f] of RULES) { const m = re.exec(core); if (m) { out = f(m); break; } }
  return out === core ? s : s.replace(core, () => out);
}
function trNode(n) {
  if (n.nodeType === 3) {
    const e = n.parentElement;
    if (!e || e.closest('textarea, code')) return;
    if (e.tagName === 'OPTION' && !e.hasAttribute('value')) e.setAttribute('value', n.textContent);
    const v = trDom(n.textContent);
    if (v !== n.textContent) n.textContent = v;
  } else if (n.nodeType === 1) {
    for (const a of ['title', 'placeholder']) {
      const old = n.getAttribute(a), v = trDom(old);
      if (v !== old) n.setAttribute(a, v);
    }
    n.childNodes.forEach(trNode);
  }
}
if (typeof document !== 'undefined') {
  new MutationObserver((list) => {
    if (!dict) return;
    for (const m of list) if (m.target.closest?.('#pm')) m.addedNodes.forEach(trNode);
  }).observe(document.documentElement, { childList: true, subtree: true });
}

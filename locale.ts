import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

type Project = { slug: string; [key: string]: unknown };
type Locale = 'es' | 'en' | 'pt';
type TranslationFile = { ui: [string, string, string][]; projects: Record<string, [string[], string[]]> };

const locales = ['es', 'en', 'pt'] as const;
const names = { es: 'Español', en: 'English', pt: 'Português (Brasil)' };
const tags = { es: 'es', en: 'en', pt: 'pt-BR' };
const group = { es: 'Idioma del sitio', en: 'Site language', pt: 'Idioma do site' };
const phoneLabel = { es: 'Teléfono', en: 'Phone', pt: 'Telefone' };
const fields = ['name', 'kind', 'status', 'role', 'intro', 'problem', 'work', 'decision', 'scope', 'caption', 'alt'] as const;
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
const prefix = (locale: Locale) => locale === 'en' ? '' : locale + '/';

function translations(locale: Exclude<Locale, 'en'>, projects: Project[], data: TranslationFile) {
  const index = locale === 'es' ? 0 : 1;
  const entries = data.ui.map(([english, spanish, portuguese]) => [
    english === 'Web scraping &amp; data pipelines' ? english : escapeHtml(english),
    escapeHtml(index === 0 ? spanish : portuguese),
  ]);
  for (const project of projects) {
    const translated = data.projects[project.slug]?.[index];
    if (!translated) throw Error('Missing translation for ' + project.slug);
    fields.forEach((field, position) => {
      entries.push([escapeHtml(String(project[field])), escapeHtml(translated[position])]);
    });
    entries.push([
      'Read ' + escapeHtml(String(project.name)) + ' case study',
      escapeHtml((index === 0 ? 'Leer caso de estudio: ' : 'Ler estudo de caso: ') + translated[0]),
    ]);
  }
  return new Map(entries.filter(([source, target]) => source !== target));
}

const switchStyles = '<style>.mast{flex-wrap:wrap}.language-menu{display:flex;gap:.25rem;margin-left:auto}.language-menu a{display:block;padding:.3rem .42rem;border:1px solid transparent;border-radius:.25rem;color:var(--muted);font:650 .72rem/1.4 ui-monospace,monospace}.language-menu a[aria-current]{color:var(--accent);border-color:var(--line)}.language-menu a:hover{color:var(--accent)}@media(max-width:470px){.mast{column-gap:.6rem;row-gap:.65rem}.mast nav{gap:.65rem;font-size:.82rem}.language-menu{flex-basis:100%;justify-content:flex-end}}</style>';

function localize(html: string, dictionary: Map<string, string>) {
  const alternatives = [...dictionary.keys()].sort((a, b) => b.length - a.length)
    .map(key => key.replace(/[.*+?^$${}()|[\]\\]/g, '\\$&'));
  if (!alternatives.length) return html;
  return html.replace(new RegExp(alternatives.join('|'), 'g'), match => dictionary.get(match)!);
}

export function publishLanguages(projects: Project[], site?: string) {
  const data: TranslationFile = JSON.parse(readFileSync('translations.json', 'utf8'));
  const routes = ['', ...projects.map(project => 'projects/' + project.slug + '/')];
  for (const route of routes) {
    const english = readFileSync('dist/' + route + 'index.html', 'utf8');
    for (const locale of locales) {
      const base = '../'.repeat((route ? 2 : 0) + (locale === 'en' ? 0 : 1)) || './';
      const languageLinks = locales.map(option =>
        '<a data-language="' + option + '" lang="' + tags[option] + '" hreflang="' + tags[option] +
        '" aria-label="' + names[option] + '"' + (option === locale ? ' aria-current="page"' : '') +
        ' href="' + base + prefix(option) + route + 'index.html">' + option.toUpperCase() + '</a>').join('');
      const alternates = site ? locales.map(option =>
        '<link rel="alternate" hreflang="' + tags[option] + '" href="' + site + '/' + prefix(option) + route + '">').join('') +
        '<link rel="alternate" hreflang="x-default" href="' + site + '/' + route + '">' : '';
      let html = locale === 'en' ? english : localize(english, translations(locale, projects, data));
      html = html.replace('<html lang="en">', '<html lang="' + tags[locale] + '">')
        .replace('</nav></header>', '</nav><nav class="language-menu" aria-label="' + group[locale] + '">' + languageLinks + '</nav></header>')
        .replace('href="https://github.com/lucho9595">GitHub ↗</a></div></section>',
          'href="https://github.com/lucho9595">GitHub ↗</a><a class="button" href="https://wa.me/5491137601819">' + phoneLabel[locale] + ' · +54 9 1137601819 ↗</a></div></section>');
      if (locale !== 'en') {
        html = html.replace(/(href|src)="(?:\.\/|\.\.\/\.\.\/)assets\//g, '$1="' + base + 'assets/');
        if (site) html = html.replaceAll('="' + site + '/' + route + '"', '="' + site + '/' + prefix(locale) + route + '"');
      }
      html = html.replace('</head>', alternates + switchStyles + '</head>');
      const script = '<script>(()=>{const links=[...document.querySelectorAll("[data-language]")];' +
        'for(const link of links){link.href+=location.hash;link.addEventListener("click",()=>{try{localStorage.setItem("portfolio-lang",link.dataset.language)}catch{}})}' +
        (locale === 'en' && !route ? 'if(location.pathname.endsWith("/")){try{const chosen=localStorage.getItem("portfolio-lang");if(chosen==="es"||chosen==="pt")location.replace(links.find(link=>link.dataset.language===chosen).href)}catch{}}' : '') +
        '})();</script>';
      html = html.replace('</body>', script + '</body>');
      mkdirSync('dist/' + prefix(locale) + route, { recursive: true });
      writeFileSync('dist/' + prefix(locale) + route + 'index.html', html);
    }
  }
}


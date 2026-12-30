import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { publishLanguages } from './locale.ts';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));

type Project = {
  slug: string; name: string; kind: string; status: string; role: string;
  stack: string[]; intro: string; problem: string; work: string; decision: string;
  scope: string; caption: string; alt?: string; image?: string; links?: Record<string, string>;
};

const projects: Project[] = JSON.parse(readFileSync('projects.json', 'utf8'));
const site = process.env.PORTFOLIO_URL?.replace(/\/$/, '');
const email = 'mailto:lucianocoronel48@gmail.com';
const github = 'https://github.com/lucho9595';
const linkedin = 'https://www.linkedin.com/in/luciano-coronel-90503bb8/';
const escape = (value: string) => value.replace(/[&<>"']/g, (character) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

function layout(title: string, description: string, content: string, route = '', root = './') {
  return `<!doctype html><html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title><meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#101411">${site ? `<link rel="canonical" href="${site}/${route}">` : ''}
  <meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  ${site ? `<meta property="og:url" content="${site}/${route}"><meta property="og:image" content="${site}/assets/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${root}assets/favicon.svg"><link rel="stylesheet" href="${root}assets/site.css">
  </head><body><a class="skip" href="#content">Skip to content</a>
  <header class="wrap mast"><a class="brand" href="${root}index.html" aria-label="Luciano Coronel home">LC<span>.</span></a>
  <nav aria-label="Main navigation"><a href="${root}index.html#work">Work</a><a href="${root}index.html#experience">Experience</a><a href="${root}index.html#contact">Contact</a></nav></header>
  <main id="content" class="wrap">${content}</main>
  <footer class="wrap footer"><span>Luciano Coronel · Argentina</span><div><a href="${github}">GitHub ↗</a><a href="${linkedin}">LinkedIn ↗</a></div></footer>
  </body></html>`;
}

function picture(project: Project, root: string, lazy = true) {
  if (!project.image || !project.alt) throw Error(`Missing reviewed image for ${project.slug}`);
  return `<img src="${root}assets/${escape(project.image)}" alt="${escape(project.alt)}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'}>`;
}

function stack(project: Project) {
  return `<ul class="stack" aria-label="Technologies">${project.stack.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
}

type Group = {title:string; items: {slug:string; name:string; tech:string; summary:string; repo:string|null}[]};
const groups:Group[] = JSON.parse(readFileSync('catalog.json','utf8'));
const catalog = groups.map(group => `<section class="collection"><h3>${escape(group.title)}</h3><div>${group.items.map(item =>
  `<article id="${item.slug}"><h4>${escape(item.name)}</h4><p>${escape(item.summary)}</p><div class="details"><span>${escape(item.tech)}</span>${item.repo ? `<a href="${github}/${item.repo}">Source code ↗</a>` : ''}</div></article>`
).join('')}</div></section>`).join('');
const gallery = `<div class="gallery">${[
  ['orilla','Nina at the river crossing in level 2.'],
  ['faroles','Mochi and Nina at the Lantern Festival.']
].map(([key,caption])=>`<figure><a href="../../assets/paws-${key}-19.webp"><img src="../../assets/paws-${key}-19.webp" alt="${caption}" loading="lazy"></a><figcaption>${caption}</figcaption></figure>`).join('')}</div>`;
const published = projects.filter(project => project.image && existsSync('assets/' + project.image));
function card(project: Project, index: number) {
  return `<article class="card">
  <a class="shot" href="projects/${project.slug}/index.html" aria-label="Read ${escape(project.name)} case study">${picture(project, './', index > 1)}</a>
  <div class="card-copy"><p class="eyebrow">${escape(project.kind)} <span>·</span> ${escape(project.status)}</p>
  <h3><a href="projects/${project.slug}/index.html">${escape(project.name)} <span aria-hidden="true">↗</span></a></h3>
  <p>${escape(project.intro)}</p><p class="role">${escape(project.role)}</p>${stack(project)}</div></article>`;
}

const home = `<section class="hero" aria-labelledby="name">
<div class="hero-copy"><p class="eyebrow"><span class="dot"></span> Full-Stack Developer · Argentina</p>
<h1 id="name">Luciano<br><em>Coronel.</em></h1>
<p class="lede">I build web applications, automate public document processing and design games.</p>
<div class="actions"><a class="button primary" href="#work">Explore my work <span aria-hidden="true">↓</span></a><a class="button" href="${email}">Get in touch <span aria-hidden="true">↗</span></a></div>
<div class="cv"><span>Download my résumé</span><a download lang="es" href="./assets/CV-Luciano-Coronel-ES.pdf">Español ↓</a><a download lang="en" href="./assets/CV-Luciano-Coronel-EN.pdf">English ↓</a></div></div>
<aside class="hero-aside" aria-label="Areas of work"><div class="orbit" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
<ul><li>React / TypeScript / Node.js</li><li>Web scraping &amp; data pipelines</li><li>Game development with Godot</li></ul></aside></section>
<section id="work" class="section"><p class="eyebrow">Portfolio</p><h2>Selected work</h2><div class="cards">${published.map(card).join('')}</div></section>
<section class="section extra" id="projects"><h2>More projects</h2>${catalog}</section>
<section id="experience" class="section experience"><div><p class="eyebrow">Since 2018</p><h2>Experience</h2></div>
<div class="jobs"><article><h3>Stefanini <span>2024–present</span></h3><p>Full-stack development for Interbanking, Toyota and Ford. Built investment workflows and worked on SQL business rules for a billing engine.</p></article>
<article><h3>Magnar <span>2026</span></h3><p>I built scrapers for legislation and case law in five countries. The Peruvian Ministry of Economy and Finance alone accounted for 28,967 records across 27 document types.</p></article>
<article><h3>Click Ecommerce <span>2024–present</span></h3><p>I customize Shopify storefronts and build features around each store’s sales process.</p></article>
<article><h3>InfoSystema <span>2018–2024</span></h3><p>Developed web applications and maintained MySQL databases.</p></article>
<article><h3>Full-stack teaching assistant <span>2022–2023</span></h3><p>I helped students learn to build full-stack web applications.</p></article></div></section>
<section id="contact" class="section contact"><p class="eyebrow">Remote · LATAM</p><h2>Let's work together.</h2><p>Open to remote roles in full-stack development and data automation.</p><div class="actions"><a class="button primary" href="${email}">Email me ↗</a><a class="button" href="${linkedin}">LinkedIn ↗</a><a class="button" href="${github}">GitHub ↗</a></div></section>`;

mkdirSync('dist', { recursive: true });
cpSync('assets', 'dist/assets', { recursive: true });
writeFileSync('dist/.nojekyll', '');
writeFileSync('dist/index.html', layout('Luciano Coronel | Full-Stack Developer', 'Luciano Coronel builds web products, data pipelines and automation from Argentina.', home));

for (const project of published) {
  const route = `projects/${project.slug}/`;
  const content = `<article class="case"><a class="back" href="../../index.html#work">← All projects</a>
  <p class="eyebrow">${escape(project.kind)} · ${escape(project.status)}</p><h1>${escape(project.name)}</h1>
  <p class="lede">${escape(project.intro)}</p><p class="role">${escape(project.role)}</p>${stack(project)}
  <figure class="case-figure">${picture(project, '../../', false)}<figcaption>${escape(project.caption)}</figcaption></figure>
  ${project.slug === 'paws-and-clouds' ? gallery : ''}
  <dl class="case-copy">${[['The problem', project.problem], ['My contribution', project.work], ['Technical decision', project.decision], ['Current state', project.scope]].map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
  <div class="actions">${Object.entries(project.links ?? {}).map(([label, url]) => `<a class="button" href="${escape(url)}">${escape(label)} ↗</a>`).join('')}</div></article>`;
  mkdirSync(`dist/${route}`, { recursive: true });
  writeFileSync(`dist/${route}index.html`, layout(`${project.name} | Luciano Coronel`, project.intro, content, route, '../../'));
}
publishLanguages(published, site);
// Keep previously shared case study links working in each language.
for (const [prefix, language] of [['', 'en'], ['es/', 'es'], ['pt/', 'pt-BR']]) {
  const legacy = 'dist/' + prefix + 'projects/ironbot/';
  const target = '../radarnexo/index.html';
  mkdirSync(legacy, { recursive: true });
  writeFileSync(legacy + 'index.html', `<!doctype html><html lang="${language}"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}">
    <title>RadarNexo | Luciano Coronel</title></head><body><a href="${target}">RadarNexo</a></body></html>`);
}
console.log(`Built homepage and ${published.length} case studies in EN, ES and PT.`);


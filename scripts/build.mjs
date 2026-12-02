import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapeHTML as e, icon, articleContent, articleToc, markdownImage, markdownFence, closesMarkdownFence, readTime, dateText } from '../lib.js';
import { LANGUAGES, localizedIndex, localizedSite, feedFile, postInLanguage, publishedPosts, startHerePost, messages } from '../i18n.js';
import { renderProfileLinks, renderActivity, renderProjects, renderTimeline } from '../profile.js';
import { localizedCategory, categoryForPost, categoryPosts, renderCategoryCards, renderCategoryIndex, renderCategoryPage, renderCategoryBreadcrumb, renderCategoryReturn } from '../categories.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const content = JSON.parse(await readFile(resolve(root, 'data/content.json'), 'utf8'));
const { site, categories = [] } = content;
const publicPosts = content.posts.filter(post => !post.draft);
const slugs = new Set();
const validSlug = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value || '');
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
if (!/^https:\/\/.+\/$/.test(site.url || '')) throw new Error('site.url must be the absolute HTTPS blog URL, ending in /.');
for (const post of content.posts) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) || slugs.has(post.slug)) throw new Error(`Invalid or duplicate post slug: ${post.slug}`);
  slugs.add(post.slug);
  if (!validDate(post.date)) throw new Error(`Invalid date in ${post.slug}`);
  if (!post.title || !post.body || !Array.isArray(post.tags)) throw new Error(`Incomplete post: ${post.slug}`);
}
if (!Array.isArray(categories)) throw new Error('categories must be an array.');
const categorySlugs = new Set();
for (const category of categories) {
  if (!validSlug(category.slug) || categorySlugs.has(category.slug)) throw new Error(`Invalid or duplicate category slug: ${category.slug}`);
  categorySlugs.add(category.slug);
  if (!category.title || !category.description || !Array.isArray(category.groups)) throw new Error(`Incomplete category: ${category.slug}`);
  const groups = new Set();
  for (const group of category.groups) {
    if (!validSlug(group.slug) || groups.has(group.slug) || !group.title) throw new Error(`Invalid or duplicate group in ${category.slug}: ${group.slug}`);
    groups.add(group.slug);
  }
  for (const group of category.translations?.en?.groups || []) {
    if (!groups.has(group.slug)) throw new Error(`Unknown translated group in ${category.slug}: ${group.slug}`);
  }
}
for (const post of publicPosts) {
  const category = categoryForPost(categories, post);
  if (!category) throw new Error(`Missing or unknown category in ${post.slug}: ${post.category || '(none)'}`);
  if (post.group && !category.groups.some(group => group.slug === post.group)) throw new Error(`Unknown group in ${post.slug}: ${post.group}`);
}
const publicSlugs = new Set(publicPosts.map(post => post.slug));
function checkArticleLinks(body, source) {
  for (const [, slug] of body.matchAll(/\]\(#post\/([a-z0-9-]+)\)/g)) {
    if (!publicSlugs.has(slug)) throw new Error(`Broken article link in ${source}: ${slug}`);
  }
}
for (const post of publicPosts) checkArticleLinks(post.body, post.slug);
for (const profile of [site, site.translations?.en].filter(Boolean)) {
  checkArticleLinks(profile.aboutText || '', 'about');
  for (const item of [...(profile.activity || []), ...(profile.projects || [])]) {
    if (item.postSlug && !publicSlugs.has(item.postSlug)) throw new Error(`Broken profile link: ${item.postSlug}`);
  }
}
const canonical = path => new URL(path, site.url).href;
const jsonLD = value => JSON.stringify(value).replace(/</g, '\\u003c');
function pagePath(language, { post, about, collection, categorySlug } = {}) {
  if (post) {
    const translated = postInLanguage(publicPosts, post.slug, language);
    return translated ? `posts/${translated.slug}/` : null;
  }
  const directory = about ? 'about/' : collection ? (categorySlug ? `categories/${categorySlug}/` : 'categories/') : '';
  return localizedIndex(directory, language);
}
const langStyle = `<style>.language-switch .article-language{display:inline-grid;place-items:center;width:44px;min-height:44px;color:var(--muted);font-size:12px;font-weight:500}.language-switch .article-language[aria-current]{color:var(--ink);text-decoration:underline;text-underline-offset:6px}.language-switch a.article-language:hover{color:var(--accent)}</style>`;

function head({ title, description, path = '', base = './', language = 'ko', post, about = false, collection = false, categorySlug = '', items = [] }) {
  const url = canonical(path);
  const category = post && localizedCategory(categoryForPost(categories, post), language);
  const person = { '@type': 'Person', name: language === 'en' ? site.name : site.author || site.name, url: canonical(localizedIndex('about/', language)), sameAs: [site.github] };
  const variants = LANGUAGES.map(lang => {
    const variant = pagePath(lang, { post, about, collection, categorySlug });
    return variant === null ? '' : `<link rel="alternate" hreflang="${lang}" href="${e(canonical(variant))}">`;
  }).join('');
  const structured = post ? { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description, inLanguage: language, datePublished: `${post.date}T00:00:00+09:00`, dateModified: `${post.updatedAt || post.date}T00:00:00+09:00`, author: person, articleSection: category?.title, mainEntityOfPage: url, url }
    : about ? { '@context': 'https://schema.org', '@type': 'AboutPage', name: title, description, url, inLanguage: language, mainEntity: person }
    : collection ? { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url, inLanguage: language, isPartOf: { '@type': 'Blog', name: site.name, url: canonical(localizedIndex('', language)) }, mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.title, url: canonical(item.path) })) } }
    : { '@context': 'https://schema.org', '@type': 'Blog', name: site.name, description, url, author: person, inLanguage: language };
  return `<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="${e(description)}"><meta name="theme-color" content="#f8f9fc">
<title>${e(title)}</title><link rel="canonical" href="${e(url)}">${variants}
<link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${base}styles.css">
<link rel="alternate" type="application/rss+xml" title="${e(site.name)} RSS" href="${base}${feedFile(language)}">
<meta property="og:type" content="${post ? 'article' : 'website'}"><meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}"><meta property="og:url" content="${e(url)}">
<meta property="og:site_name" content="${e(site.name)}"><meta property="og:locale" content="${language === 'en' ? 'en_US' : 'ko_KR'}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(description)}">
${post ? `<meta property="article:published_time" content="${post.date}T00:00:00+09:00"><meta property="article:modified_time" content="${post.updatedAt || post.date}T00:00:00+09:00">` : ''}
<script type="application/ld+json">${jsonLD(structured)}</script><script src="${base}theme.js"></script>
<script type="module" src="${base}${post || about || collection ? 'article.js' : 'app.js'}"></script>${langStyle}
</head>`;
}

function header(base = './', { language = 'ko', post, about = false, collection = false, categorySlug = '' } = {}) {
  const t = messages[language];
  const home = localizedIndex(base, language);
  const aboutLink = localizedIndex(`${base}about/`, language);
  const nav = `<a href="${home}"${!about ? ' aria-current="page"' : ''}>${t.blog}</a><a href="${aboutLink}"${about ? ' aria-current="page"' : ''}>${t.about}</a><a class="nav-github" href="${e(site.github)}" target="_blank" rel="noopener noreferrer">GitHub ${icon('diagonal')}</a>`;
  const other = language === 'ko' ? 'en' : 'ko';
  const alternatePage = pagePath(other, { post, about, collection, categorySlug });
  const alternate = alternatePage === null ? `${base}?lang=${other}#post/${post.slug}` : base + alternatePage;
  return `<header class="site-header wrap" id="${base === './' ? 'header' : 'top'}"><div class="brand-group"><a class="brand" href="${home}" aria-label="${e(site.name)} ${t.home}">${e(site.name)}</a></div><nav aria-label="${t.explore}">${nav}</nav><div class="header-actions"><div class="language-switch" data-active="${language}" role="group" aria-label="${t.language}"><span class="article-language" lang="${language}" aria-current="true">${language.toUpperCase()}</span><a class="article-language" data-language="${other}" lang="${other}" href="${alternate}" hreflang="${other}">${other.toUpperCase()}</a></div><button type="button" class="icon-button theme-toggle" aria-label="${t.dark}" hidden>${icon('moon')}</button><button type="button" class="icon-button menu-toggle" aria-label="${t.menuOpen}" aria-expanded="false" aria-controls="mobile-nav" hidden>${icon('menu')}</button></div><div class="mobile-nav" id="mobile-nav" hidden>${nav}<button type="button" class="button mobile-theme">${t.dark}</button></div></header>`;
}
function footer(base = './', language = 'ko') {
  const t = messages[language];
  return `<footer id="footer" class="wrap"><div class="footer-bottom"><span>© ${e(site.name)} ${site.updatedAt.slice(0, 4)}</span><nav class="footer-nav" aria-label="${t.explore}"><a href="${e(site.github)}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="${base}${feedFile(language)}">RSS</a><a href="${localizedIndex(base + 'about/', language)}">${t.about}</a><a href="#${base === './' ? 'header' : 'top'}" data-back-top>${t.top}</a></nav></div></footer>`;
}
function documentHTML({ headHTML, body, base = './', language = 'ko', post, about = false, collection = false, categorySlug = '', extra = '' }) {
  return `<!doctype html>\n<html lang="${language}" data-static="true">${headHTML}<body><a class="skip-link" href="#main">${messages[language].skip}</a>${header(base, { language, post, about, collection, categorySlug })}<main id="main" class="wrap" tabindex="-1">${body}</main>${footer(base, language)}${extra}<div id="toast" class="toast" role="status" aria-live="polite"></div><noscript><p class="wrap">${messages[language].noScript} <a href="${localizedIndex(base + 'about/', language)}">${messages[language].about}</a></p></noscript></body></html>\n`;
}
function postList(items, language, base = './') {
  const t = messages[language];
  return `<div class="post-list">${items.map(post => `<article class="post-card"><div class="post-copy"><h3><a href="${base}posts/${post.slug}/">${e(post.title)}</a></h3>${post.description ? `<p class="post-excerpt">${e(post.description)}</p>` : ''}<div class="post-meta"><time datetime="${post.date}">${dateText(post.date, language)}</time><span>${t.minutes(readTime(post.body))}</span>${post.featured ? `<span class="post-feature-label">${icon('pin')} ${t.featured}</span>` : ''}</div></div></article>`).join('')}</div>`;
}
function homeScaffold(site, posts, language, enhanced = false) {
  const t = messages[language];
  const start = startHerePost(posts);
  const startLink = `<a class="text-link hero-start" data-start-post${start ? ` href="./posts/${start.slug}/"` : ' hidden'}><span>${start ? `${t.startHere} · ${e(start.title)}` : ''}</span>${icon('arrow')}</a>`;
  return `<section class="hero" aria-labelledby="hero-title"><div class="hero-art" hidden></div><div class="hero-copy"><h1 id="hero-title">${e(site.heroTitle)}</h1><p class="hero-description">${e(site.heroDescription)}</p>${enhanced ? `<div class="hero-actions">${renderProfileLinks(site, language)}</div>` : ''}${startLink}<div class="search-area" hidden><div class="search-box">${icon('search')}<label class="sr-only" for="search">${t.search}</label><input type="search" id="search" placeholder="${t.searchPlaceholder}" autocomplete="off"><button id="clear-search" class="search-clear" type="button" hidden aria-label="${t.clearSearch}">${icon('close')}</button><span class="search-count" hidden><span id="search-total">0</span></span></div><p class="search-caption" hidden><a data-home-editor href="./editor.html">${t.firstStory}</a></p></div></div></section>
${enhanced ? renderCategoryCards(categories, publicPosts, language) + renderActivity(site, language, { limit: 3 }) : ''}
<section class="articles" aria-labelledby="articles-title"><div class="section-heading"><h2 id="articles-title"><span data-home-text="articles">${t.articles}</span> <span id="post-count">${enhanced ? posts.length : 0}</span></h2></div><div id="results" aria-live="polite" aria-atomic="false">${enhanced ? postList(posts, language) : `<div class="empty-feature"><h3>${t.loading}</h3></div>`}</div></section>
${enhanced ? renderProjects(site, language, { limit: 3 }) : ''}
<section class="about-strip"><div class="about-image" hidden></div><div class="about-strip-copy"><h2>${e(site.aboutTitle)}</h2><p data-about-role>${e(site.role)}</p><a class="text-link" href="${enhanced ? localizedIndex('./about/', language) : '#about'}"><span data-home-text="aboutMe">${t.aboutMe}</span><span class="round-arrow">${icon('arrow')}</span></a></div></section>`;
}

const output = new Map();
// Readable Markdown copies are generated from the same content as the website.
const reviewPosts = publicPosts.filter(post => post.exportMarkdown);
const reviewLink = slug => reviewPosts.some(post => post.slug === slug) ? `./${slug}.md` : canonical(`posts/${slug}/`);
function reviewBody(markdownText) {
  let fence = null;
  return markdownText.split('\n').map(line => {
    if (fence) {
      if (closesMarkdownFence(line, fence)) fence = null;
      return line;
    }
    fence = markdownFence(line);
    if (fence) return line;
    const image = markdownImage(line);
    if (image?.[2].startsWith('./assets/')) return line.replace('](./assets/', '](../assets/');
    return line.replace(/^# /, '## ').replace(/\]\(#post\/([a-z0-9-]+)\)/g, (_, slug) => `](${reviewLink(slug)})`);
  }).join('\n');
}
for (const post of reviewPosts) {
  output.set(`writing/${post.slug}.md`, `# ${post.title}\n\n${post.description}\n\n${post.language === 'en' ? 'Record date' : '기록일'}: ${post.date}\n\n${reviewBody(post.body)}`);
}

const sitemapEntries = [];
for (const language of LANGUAGES) {
  const profile = localizedSite(site, language), t = messages[language];
  const posts = publishedPosts(publicPosts, language);
  const homeTitle = `${site.name} — ${profile.heroTitle.replace(/\s+/g, ' ').trim()}`;
  const file = language === 'en' ? 'index-en.html' : 'index.html';
  const homePath = localizedIndex('', language), aboutPath = localizedIndex('about/', language);
  const categoriesPath = localizedIndex('categories/', language);
  const timelineReview = profile.timeline?.length ? `\n\n<details>\n<summary>${language === 'en' ? 'Notes along the way' : '그동안의 기록'}</summary>\n\n${profile.timeline.map(item => `### ${item.date} · ${item.title}\n\n${item.detail}`).join('\n\n')}\n\n</details>` : '';
  const profileReview = `# ${profile.aboutTitle}\n\n${profile.role}\n\n[GitHub](${profile.github}) · [${language === 'en' ? 'Blog source' : '블로그 코드'}](${profile.profileRepository})\n\n${language === 'en' ? 'Last updated' : '마지막 수정'}: ${site.updatedAt}\n\n${reviewBody(profile.aboutText)}${timelineReview}\n`;
  output.set(language === 'en' ? 'writing/about-en.md' : 'writing/about.md', profileReview);
  output.set(file, documentHTML({
    headHTML: head({ title: homeTitle, description: profile.heroDescription, path: homePath, language }),
    body: homeScaffold(profile, posts, language, true), language,
    extra: `<template id="blog-home-template">${homeScaffold(profile, posts, language)}</template>`,
  }));
  const aboutBody = `<section class="about-page"><div><h1>${e(profile.aboutTitle)}</h1><p class="about-role">${e(profile.role)}</p>${renderProfileLinks(profile, language, { base: '../' })}<div class="prose">${articleContent(profile.aboutText, { base: '../' }).html}</div></div></section>${renderTimeline(profile, language)}`;
  output.set(`about/${file}`, documentHTML({
    headHTML: head({ title: `${profile.aboutTitle} — ${site.name}`, description: profile.heroDescription, path: aboutPath, base: '../', language, about: true }),
    body: aboutBody, base: '../', language, about: true,
  }));
  output.set(`categories/${file}`, documentHTML({
    headHTML: head({ title: `${t.categories} — ${site.name}`, description: t.categoryHelp, path: categoriesPath, base: '../', language, collection: true, items: categories.map(category => ({ title: localizedCategory(category, language).title, path: localizedIndex(`categories/${category.slug}/`, language) })) }),
    body: renderCategoryIndex(categories, publicPosts, language, { base: '../' }), base: '../', language, collection: true,
  }));
  for (const path of [homePath, aboutPath, categoriesPath]) sitemapEntries.push({ path, date: site.updatedAt });
  for (const source of categories) {
    const category = localizedCategory(source, language);
    const items = categoryPosts(publicPosts, source.slug, language);
    const path = localizedIndex(`categories/${source.slug}/`, language);
    output.set(`categories/${source.slug}/${file}`, documentHTML({
      headHTML: head({ title: `${category.title} — ${site.name}`, description: category.description, path, base: '../../', language, collection: true, categorySlug: source.slug, items: items.map(post => ({ title: post.title, path: `posts/${post.slug}/` })) }),
      body: renderCategoryPage(source, publicPosts, language, { base: '../../' }), base: '../../', language, collection: true, categorySlug: source.slug,
    }));
    sitemapEntries.push({ path, date: [site.updatedAt, ...items.map(post => post.updatedAt || post.date)].sort().at(-1) });
  }
  const rssPosts = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  output.set(feedFile(language), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${e(homeTitle)}</title><link>${e(canonical(homePath))}</link><description>${e(profile.heroDescription)}</description><language>${language}</language><atom:link href="${e(canonical(feedFile(language)))}" rel="self" type="application/rss+xml"/>${rssPosts.map(post => `<item><title>${e(post.title)}</title><link>${e(canonical(`posts/${post.slug}/`))}</link><guid isPermaLink="true">${e(canonical(`posts/${post.slug}/`))}</guid><pubDate>${new Date(`${post.date}T00:00:00+09:00`).toUTCString()}</pubDate><description>${e(post.description)}</description><category domain="${e(canonical(categoriesPath))}">${e(localizedCategory(categoryForPost(categories, post), language).title)}</category>${post.tags.map(tag => `<category>${e(tag)}</category>`).join('')}</item>`).join('')}</channel></rss>\n`);
}

for (const post of publicPosts) {
  const language = post.language || 'ko', t = messages[language], base = '../../';
  const rendered = articleContent(post.body, { base });
  const related = publicPosts.filter(other => other.slug !== post.slug && other.category === post.category && (other.language || 'ko') === language).map(other => ({ post: other, weight: Number(Boolean(post.group) && other.group === post.group) * 10 + other.tags.filter(tag => post.tags.includes(tag)).length })).sort((a,b) => b.weight - a.weight || b.post.date.localeCompare(a.post.date)).slice(0, 3).map(item => item.post);
  const image = post.image ? `<figure class="article-cover"><img src="${e(post.image.startsWith('./') ? base + post.image.slice(2) : post.image)}" alt="${e(post.title)}"></figure>` : '';
  const relatedHTML = related.length ? `<h2 id="related-title">${language === 'ko' ? '같은 분류에서 더 읽기' : 'More in this category'}</h2><ul>${related.map(other => `<li><a href="../${other.slug}/">${e(other.title)}</a></li>`).join('')}</ul>` : '';
  const body = `<article class="article-page">${renderCategoryBreadcrumb(categories, post, language, { base })}<header class="article-header"><h1>${e(post.title)}</h1><p>${e(post.description)}</p><div class="article-byline"><a href="${localizedIndex(base + 'about/', language)}"><strong>${e(site.name)}</strong></a><time datetime="${post.date}">${dateText(post.date, language)}</time>${post.updatedAt && post.updatedAt !== post.date ? `<span>${language === 'ko' ? '수정' : 'Updated'} ${dateText(post.updatedAt, language)}</span>` : ''}<span>${t.minutes(readTime(post.body))}</span><button type="button" class="copy-card" id="copy-link" aria-label="${t.copy}" hidden>${icon('link')}<span>${t.copy}</span></button></div></header>${image}${articleToc(rendered.headings, t.toc)}<div class="prose article-body">${rendered.html}</div><section class="article-related" ${related.length ? 'aria-labelledby="related-title"' : `aria-label="${t.explore}"`}>${relatedHTML}${renderCategoryReturn(categories, post, language, { base })}<a class="text-link" data-article-back href="${localizedIndex(base, language)}">${t.back}</a></section></article>`;
  output.set(`posts/${post.slug}/index.html`, documentHTML({ headHTML: head({ title: `${post.title} — ${site.name}`, description: post.description, path: `posts/${post.slug}/`, base, language, post }), body, base, language, post }));
}

sitemapEntries.push(...publicPosts.map(post => ({ path: `posts/${post.slug}/`, date: post.updatedAt || post.date })));
output.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapEntries.map(({path,date}) => `<url><loc>${e(canonical(path))}</loc><lastmod>${date}</lastmod></url>`).join('')}</urlset>\n`);
output.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${canonical('sitemap.xml')}\n`);
const generatedPages = [...output.keys()].filter(path => path.endsWith('.html') || path.endsWith('.md'));
const manifestPath = 'data/generated-pages.json';
let previous = [];
try { previous = JSON.parse(await readFile(resolve(root, manifestPath), 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
if (!Array.isArray(previous) || previous.some(path => !/^(?:(?:about\/|categories\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)?)?index(?:-en)?\.html|posts\/[a-z0-9]+(?:-[a-z0-9]+)*\/index\.html|writing\/[a-z0-9]+(?:-[a-z0-9]+)*\.md)$/.test(path))) throw new Error('Invalid generated-page manifest');
output.set(manifestPath, JSON.stringify(generatedPages, null, 2) + '\n');
const stale = previous.filter(path => !generatedPages.includes(path));
let differences = 0;
for (const [path, body] of output) {
  const target = resolve(root, path);
  if (check) {
    let current; try { current = await readFile(target, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (current !== body) { console.error(`Out of date: ${path}`); differences++; }
  } else { await mkdir(dirname(target), { recursive: true }); await writeFile(target, body); }
}
for (const path of stale) {
  if (check) { console.error(`Stale generated page: ${path}`); differences++; }
  else await rm(resolve(root, path), { force: true });
}
if (differences) { process.exitCode = 1; console.error('Run npm run build to update the static pages.'); }
else console.log(`${check ? 'Verified' : 'Generated'} ${publicPosts.length} articles, ${categories.length} categories, home, about, RSS, and sitemap.`);

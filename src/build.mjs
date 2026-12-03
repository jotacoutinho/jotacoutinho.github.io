// Generates index.html, resume.json, llms.txt, sitemap.xml and robots.txt from content.mjs.
// Both languages are rendered statically so crawlers and AI agents read everything without JS.
import { writeFileSync } from 'node:fs';
import { site, i18n } from './content.mjs';

const root = new URL('../', import.meta.url);
const out = (f, s) => writeFileSync(new URL(f, root), s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (t) => `<span class="visually-hidden"> ${esc(t.newTab)}</span>`;

const sectionIds = ['profile', 'projects', 'skills', 'experience', 'education', 'contact'];

function renderLang(code) {
  const t = i18n[code];
  const id = (s) => `${code}-${s}`;
  const chips = (arr) => `<ul class="chips" role="list">${arr.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`;

  const nav = sectionIds.map((s) => `<li><a href="#${id(s)}">${esc(t.nav[s])}</a></li>`).join('');

  const projects = t.projects.map((p) => `
        <li class="card reveal">
          <article itemscope itemtype="https://schema.org/CreativeWork">
            <p class="card-client" itemprop="sourceOrganization">${esc(p.client)}</p>
            <h3 itemprop="name">${esc(p.name)}</h3>
            <p class="card-role">${esc(p.role)}</p>
            <p itemprop="description">${esc(p.text)}</p>
            ${chips(p.tags)}
          </article>
        </li>`).join('');

  const exp = t.experience.map((e) => {
    const time = `<time datetime="${e.start}">${esc(e.period.split(' – ')[0])}</time> – ${e.end ? `<time datetime="${e.end}">${esc(e.period.split(' – ')[1])}</time>` : esc(t.present)}`;
    const body = e.sub
      ? e.sub.map(([h, pts]) => `<h4>${esc(h)}</h4><ul>${pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')
      : `<ul>${e.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `
        <li class="job reveal">
          <article class="h-event" itemscope itemtype="https://schema.org/OrganizationRole">
            <p class="job-period">${time}</p>
            <h3 itemprop="roleName">${esc(e.title)}</h3>
            <p class="job-org"><span itemprop="name">${esc(e.org)}</span>${e.client ? ` <span class="sep" aria-hidden="true">·</span> <span class="job-client">${esc(e.client)}</span>` : ''}</p>
            ${body}
          </article>
        </li>`;
  }).join('');

  const skills = t.skills.map(([h, list]) => `
          <div class="skill-group reveal"><h3>${esc(h)}</h3>${chips(list)}</div>`).join('');

  const langs = t.languages.map(([l, lvl]) => `<div><dt>${esc(l)}</dt><dd>${esc(lvl)}</dd></div>`).join('');
  const stats = t.stats.map(([n, l]) => `<div class="stat reveal"><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join('');
  const clients = site.clients.map((row) => `<li><ul class="clients-row" role="list">${row.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></li>`).join('');

  return `
  <div class="lang-block" data-lang-block="${code}" lang="${t.htmlLang}">
    <a class="skip-link" href="#${id('main')}">${esc(t.skip)}</a>
    <header class="site-header">
      <nav aria-label="${code === 'pt' ? 'Principal' : 'Main'}">
        <a class="brand" href="#${id('top')}">Jota Coutinho</a>
        <ul class="nav-links" role="list">${nav}</ul>
      </nav>
    </header>

    <main id="${id('main')}" tabindex="-1" itemscope itemtype="https://schema.org/Person">
      <section class="hero" id="${id('top')}" aria-labelledby="${id('name')}">
        <div class="hero-inner">
          <div class="avatar"><img src="images/avatar-320.webp" srcset="images/avatar-320.webp 1x, images/avatar-640.webp 2x" width="320" height="360" alt="${code==='pt'?'Foto de João Pedro Coutinho, sorrindo, de óculos e camiseta preta':'Photo of João Pedro Coutinho smiling, wearing glasses and a black T-shirt'}" itemprop="image" fetchpriority="high"></div>
          <p class="eyebrow" itemprop="jobTitle">${esc(t.role)}</p>
          <h1 id="${id('name')}" class="hero-name"><span itemprop="name">${esc(site.name)}</span></h1>
          <p class="pronunciation"><span class="visually-hidden">${esc(t.pronunciationLabel)}: </span>[${esc(site.pronunciation)}]</p>
          <p class="hero-line"><span class="grad">${esc(t.heroLine)}</span><br>${esc(t.heroLine2)}</p>
          <p class="hero-intro">${esc(t.heroIntro)}</p>
          <p class="hero-loc" itemprop="address">${esc(t.location)}</p>
          <div class="cta">
            <a class="btn btn-primary" href="#${id('contact')}">${esc(t.ctaContact)}</a>
            <a class="btn btn-ghost" href="${site.resume[code]}" download>${esc(t.ctaResume)}</a>
          </div>
        </div>
        <div class="hero-glow" aria-hidden="true"></div>
      </section>

      <section class="stats-band" aria-labelledby="${id('stats')}">
        <h2 id="${id('stats')}" class="visually-hidden">${esc(t.statsTitle)}</h2>
        <dl class="stats">${stats}</dl>
      </section>

      <section id="${id('profile')}" class="section light" aria-labelledby="${id('profile-h')}">
        <div class="wrap">
          <h2 id="${id('profile-h')}" class="kicker">${esc(t.profileTitle)}</h2>
          <p class="lead reveal">${esc(t.profileLead)}</p>
          <p class="summary reveal" itemprop="description">${esc(t.summary)}</p>
          <p class="seeking reveal"><strong>${esc(t.seeking)}</strong></p>
        </div>
      </section>

      <section class="section clients-band" aria-labelledby="${id('clients')}">
        <div class="wrap">
          <h2 id="${id('clients')}" class="kicker">${esc(t.clientsTitle)}</h2>
          <p class="sub reveal">${esc(t.clientsLead)}</p>
          <ul class="clients reveal" role="list">${clients}</ul>
        </div>
      </section>

      <section id="${id('projects')}" class="section" aria-labelledby="${id('projects-h')}">
        <div class="wrap">
          <h2 id="${id('projects-h')}" class="kicker">${esc(t.projectsTitle)}</h2>
          <p class="lead reveal">${esc(t.projectsLead)}</p>
          <ul class="cards" role="list">${projects}
          </ul>
        </div>
      </section>

      <section id="${id('skills')}" class="section light" aria-labelledby="${id('skills-h')}">
        <div class="wrap">
          <h2 id="${id('skills-h')}" class="kicker">${esc(t.skillsTitle)}</h2>
          <p class="lead reveal">${esc(t.skillsLead)}</p>
          <div class="skills-grid">${skills}
          </div>
          <h3 class="langs-title reveal">${esc(t.languagesTitle)}</h3>
          <dl class="langs reveal">${langs}</dl>
        </div>
      </section>

      <section id="${id('experience')}" class="section" aria-labelledby="${id('experience-h')}">
        <div class="wrap">
          <h2 id="${id('experience-h')}" class="kicker">${esc(t.experienceTitle)}</h2>
          <p class="lead reveal">${esc(t.experienceLead)}</p>
          <ol class="timeline" role="list">${exp}
          </ol>
        </div>
      </section>

      <section id="${id('education')}" class="section light" aria-labelledby="${id('education-h')}">
        <div class="wrap">
          <h2 id="${id('education-h')}" class="kicker">${esc(t.educationTitle)}</h2>
          <div class="edu reveal" itemprop="alumniOf" itemscope itemtype="https://schema.org/CollegeOrUniversity">
            <h3>${esc(t.degree)}</h3>
            <p><span itemprop="name">${esc(t.school)}</span> · ${esc(t.schoolYears)}</p>
          </div>
        </div>
      </section>

      <section id="${id('contact')}" class="section contact" aria-labelledby="${id('contact-h')}">
        <div class="wrap">
          <h2 id="${id('contact-h')}" class="contact-title reveal"><span class="grad">${esc(t.contactTitle)}</span></h2>
          <p class="sub reveal">${esc(t.contactLead)}</p>
          <ul class="contact-links reveal" role="list">
            <li><a href="mailto:${site.email}" itemprop="email"><span class="cl-label">${esc(t.emailLabel)}</span> ${site.email}</a></li>
            <li><a href="${site.linkedin}" rel="me noopener" target="_blank" itemprop="sameAs"><span class="cl-label">${esc(t.linkedinLabel)}</span> /in/jotacoutinho${ext(t)}</a></li>
            <li><a href="${site.github}" rel="me noopener" target="_blank" itemprop="sameAs"><span class="cl-label">${esc(t.githubLabel)}</span> @jotacoutinho${ext(t)}</a></li>
          </ul>
          <a class="btn btn-primary reveal" href="${site.resume[code]}" download>${esc(t.ctaResume)}</a>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <p>© ${new Date().getFullYear()} ${esc(site.name)}. ${esc(t.footer)} <a href="resume.json">resume.json</a> · <a href="llms.txt">llms.txt</a></p>
    </footer>
  </div>`;
}

// ---------- JSON-LD (schema.org) ----------
const en = i18n.en;
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: site.url,
  inLanguage: ['en', 'pt-BR'],
  mainEntity: {
    '@type': 'Person',
    name: site.name,
    alternateName: 'Jota Coutinho',
    jobTitle: ['Engineering Manager', 'Staff iOS Software Engineer'],
    description: en.summary,
    email: `mailto:${site.email}`,
    url: site.url,
    image: site.url + 'images/og-card.jpg',
    sameAs: [site.linkedin, site.github],
    address: { '@type': 'PostalAddress', addressLocality: site.location.city, addressRegion: site.location.region, addressCountry: site.location.countryCode },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidade Federal do Rio Grande do Sul (UFRGS)' },
    hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: en.degree },
    knowsAbout: en.skills.flatMap(([, l]) => l),
    knowsLanguage: [
      { '@type': 'Language', name: 'Portuguese', alternateName: 'pt' },
      { '@type': 'Language', name: 'English', alternateName: 'en' },
      { '@type': 'Language', name: 'Spanish', alternateName: 'es' },
      { '@type': 'Language', name: 'German', alternateName: 'de' },
      { '@type': 'Language', name: 'Japanese', alternateName: 'ja' },
    ],
    worksFor: { '@type': 'Organization', name: 'South System' },
    hasOccupation: en.experience.map((e) => ({
      '@type': 'Occupation', name: e.title, startDate: e.start, ...(e.end ? { endDate: e.end } : {}),
      description: `${e.org}${e.client ? ` (client: ${e.client})` : ''}`,
    })),
  },
};

// ---------- JSON Resume (jsonresume.org schema) ----------
const resume = {
  $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
  basics: {
    name: site.name, label: en.role, email: site.email, url: site.url, summary: en.summary,
    location: { city: site.location.city, region: site.location.region, countryCode: site.location.countryCode },
    profiles: [{ network: 'LinkedIn', username: 'jotacoutinho', url: site.linkedin }, { network: 'GitHub', username: 'jotacoutinho', url: site.github }],
  },
  work: en.experience.map((e) => ({
    name: e.org, position: e.title, startDate: e.start, endDate: e.end ?? undefined,
    summary: e.client ? `Client: ${e.client}` : undefined,
    highlights: e.points ?? e.sub.flatMap(([h, p]) => p.map((x) => `${h.split(' · ')[0]}: ${x}`)),
  })),
  education: [{ institution: 'Universidade Federal do Rio Grande do Sul (UFRGS)', area: 'Computer Engineering', studyType: 'Bachelor of Science', startDate: '2013', endDate: '2019' }],
  skills: en.skills.map(([name, keywords]) => ({ name, keywords })),
  languages: en.languages.map(([language, fluency]) => ({ language, fluency })),
  projects: en.projects.map((p) => ({ name: `${p.client} — ${p.name}`, description: p.text, roles: [p.role], keywords: p.tags })),
};

// ---------- llms.txt ----------
const llms = `# ${site.name} (Jota Coutinho)

> ${en.role}. ${en.summary}

${en.seeking}

- Location: Porto Alegre, RS, Brazil (open to remote)
- Email: ${site.email}
- LinkedIn: ${site.linkedin}
- GitHub: ${site.github}
- Clients: ${site.clients.flat().join(', ')}

## Machine-readable data
- [JSON Resume](${site.url}resume.json): full structured résumé
- [Résumé PDF (English)](${site.url}${site.resume.en})
- [Currículo PDF (Português)](${site.url}${site.resume.pt})

## Experience
${en.experience.map((e) => `### ${e.title} — ${e.org}${e.client ? ` (${e.client})` : ''} · ${e.period}\n${(e.points ?? e.sub.flatMap(([h, p]) => [`**${h}**`, ...p])).map((x) => `- ${x}`).join('\n')}`).join('\n\n')}

## Skills
${en.skills.map(([h, l]) => `- ${h}: ${l.join(', ')}`).join('\n')}

## Education
- ${en.degree}, ${en.school}, ${en.schoolYears}

## Languages
${en.languages.map(([l, v]) => `- ${l}: ${v}`).join('\n')}
`;

// ---------- index.html ----------
const html = `<!DOCTYPE html>
<html lang="en" data-lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(en.title)}</title>
  <meta name="description" content="${esc(en.description)}">
  <meta name="author" content="${esc(site.name)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${site.url}">
  <link rel="alternate" hreflang="en" href="${site.url}?lang=en">
  <link rel="alternate" hreflang="pt-BR" href="${site.url}?lang=pt">
  <link rel="alternate" hreflang="x-default" href="${site.url}">
  <link rel="alternate" type="application/json" href="resume.json" title="JSON Resume">
  <link rel="alternate" type="text/plain" href="llms.txt" title="LLM-friendly profile">
  <meta name="theme-color" content="#000000">
  <meta property="og:type" content="profile">
  <meta property="og:site_name" content="Jota Coutinho">
  <meta property="og:title" content="João Pedro Coutinho · Staff iOS Engineer &amp; Engineering Manager">
  <meta property="og:description" content="9+ years building iOS apps for Disney+, ABC News and Intuit. Led 30+ engineers. Swift, SwiftUI, architecture and AI-assisted development. Open to new roles.">
  <meta property="og:url" content="${site.url}">
  <meta property="og:locale" content="en_US">
  <meta property="og:locale:alternate" content="pt_BR">
  <meta property="profile:first_name" content="João Pedro">
  <meta property="profile:last_name" content="Coutinho">
  <meta property="og:image" content="${site.url}images/og-card.jpg">
  <meta property="og:image:secure_url" content="${site.url}images/og-card.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="João Pedro Coutinho, Engineering Manager and Staff iOS Engineer: 9+ years of iOS, led 30+ engineers, Disney+, ABC News, Intuit">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="João Pedro Coutinho · Staff iOS Engineer &amp; Engineering Manager">
  <meta name="twitter:description" content="9+ years building iOS apps for Disney+, ABC News and Intuit. Led 30+ engineers. Open to new roles.">
  <meta name="twitter:image" content="${site.url}images/og-card.jpg">
  <link rel="icon" type="image/png" href="favicon.png">
  <link rel="apple-touch-icon" href="icons/Icon-192.png">
  <link rel="manifest" href="manifest.json">
  <script>
    // Pick language and motion preference before first paint (no flash).
    (function () {
      var d = document.documentElement, q = new URLSearchParams(location.search).get('lang'), s = null;
      try { s = localStorage.getItem('lang'); } catch (e) {}
      var l = q || s || ((navigator.languages && navigator.languages[0]) || navigator.language || 'en');
      l = /^pt/i.test(l) ? 'pt' : 'en';
      d.dataset.lang = l; d.lang = l === 'pt' ? 'pt-BR' : 'en';
      var m = null; try { m = localStorage.getItem('motion'); } catch (e) {}
      if (m === 'reduce' || (m === null && matchMedia('(prefers-reduced-motion: reduce)').matches)) d.classList.add('reduce-motion');
      d.classList.add('js');
    })();
  </script>
  <link rel="stylesheet" href="styles.css">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body>
  <div class="controls" role="group" aria-label="Language / Idioma">
    <button type="button" class="ctl" data-set-lang="en" lang="en" aria-label="English">EN</button>
    <button type="button" class="ctl" data-set-lang="pt" lang="pt-BR" aria-label="Português">PT</button>
    <button type="button" class="ctl ctl-motion" data-motion
      data-label-en-on="${esc(i18n.en.motionOn)}" data-label-en-off="${esc(i18n.en.motionOff)}"
      data-label-pt-on="${esc(i18n.pt.motionOn)}" data-label-pt-off="${esc(i18n.pt.motionOff)}">
      <span aria-hidden="true">◐</span><span class="visually-hidden motion-label">${esc(i18n.en.motionOn)}</span>
    </button>
  </div>
  <div class="scroll-progress" aria-hidden="true"></div>
${renderLang('en')}
${renderLang('pt')}
  <p class="visually-hidden" aria-live="polite" id="live"></p>
  <script src="main.js" defer></script>
</body>
</html>
`;

out('index.html', html);
out('resume.json', JSON.stringify(resume, null, 2));
out('llms.txt', llms);
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${site.url}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${site.url}?lang=en"/>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${site.url}?lang=pt"/>
  </url>
</urlset>
`);
console.log('Built index.html, resume.json, llms.txt, robots.txt, sitemap.xml');

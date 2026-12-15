import { getTrackConfig } from '../data/careerTracks';

const SIDEBAR_SECTIONS = new Set([
  'skills',
  'languages',
  'certifications',
  'references',
]);

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripProtocol(url) {
  return (url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

function renderDescriptionHtml(text) {
  if (!text || !text.trim()) return '';
  const lines = text.split('\n');
  const blocks = [];
  let bullets = [];

  const flush = () => {
    if (bullets.length > 0) {
      blocks.push({ type: 'list', items: bullets });
      bullets = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const m = line.match(/^[-*•]\s+(.*)$/);
    if (m) {
      bullets.push(m[1]);
    } else {
      flush();
      blocks.push({ type: 'para', text: line });
    }
  }
  flush();

  return blocks
    .map((b) =>
      b.type === 'list'
        ? `<ul class="cv-bullets">${b.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>`
        : `<p class="cv-desc">${esc(b.text)}</p>`
    )
    .join('');
}

function getFontStack(font) {
  if (font === 'serif') {
    return 'Georgia, "Times New Roman", "Noto Serif", serif';
  }
  if (font === 'jakarta') {
    return '"Roboto", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
  }
  return '-apple-system, BlinkMacSystemFont, "Roboto", "Helvetica Neue", Arial, sans-serif';
}

function getDensityVars(density) {
  if (density === 'compact') {
    return {
      padY: '11mm',
      padX: '14mm',
      bodySize: '12.2px',
      lineHeight: '1.42',
      blockGap: '11px',
      itemGap: '8px',
      nameSize: '25px',
      headingSize: '11px',
    };
  }
  if (density === 'relaxed') {
    return {
      padY: '15mm',
      padX: '16mm',
      bodySize: '14.2px',
      lineHeight: '1.62',
      blockGap: '19px',
      itemGap: '14px',
      nameSize: '30px',
      headingSize: '12.4px',
    };
  }
  return {
    padY: '13mm',
    padX: '15mm',
    bodySize: '13.2px',
    lineHeight: '1.52',
    blockGap: '15px',
    itemGap: '10px',
    nameSize: '28px',
    headingSize: '11.8px',
  };
}

/**
 * Generates a 100% OFFLINE, self-contained A4 HTML document (zero CDN requests).
 * Used identically by both Live WebView Preview and native expo-print Vector PDF export.
 */
export function generateCVHtml(
  profile,
  { previewMode = false, darkCanvas = false, zoomFactor = 1 } = {}
) {
  const {
    data = {},
    template = 'single',
    font = 'sans',
    density = 'normal',
    trackId = 'tech',
    sectionOrder = [],
    hiddenSections = [],
  } = profile || {};

  const track = getTrackConfig(trackId);
  const {
    personal = {},
    experience = [],
    education = [],
    skills = [],
    projects = [],
    certifications = [],
    languages = [],
    customSection = { title: 'Awards & Organizations', items: [] },
    references = [],
  } = data;

  const showPhoto = Boolean(personal.showPhoto && personal.photo);
  const visibleOrder = sectionOrder.filter((k) => !hiddenSections.includes(k));
  const dv = getDensityVars(density);
  const fontStack = getFontStack(font);

  const contacts = [
    personal.email,
    personal.phone,
    personal.location,
    personal.website && stripProtocol(personal.website),
    personal.linkedin && stripProtocol(personal.linkedin),
    personal.github && stripProtocol(personal.github),
  ].filter(Boolean);

  const renderSection = (key, inSidebar = false) => {
    if (key === 'summary' && personal.summary?.trim()) {
      return `
        <section class="cv-block">
          <h2 class="cv-heading">Professional Profile</h2>
          <p class="cv-summary">${esc(personal.summary.trim())}</p>
        </section>`;
    }

    if (key === 'experience' && experience.length > 0) {
      const items = experience
        .map((item) => {
          const date = [item.startDate, item.endDate].filter(Boolean).join(' – ');
          const sub = [item.company, item.location].filter(Boolean).join(' • ');
          return `
            <div class="cv-item">
              <div class="cv-item-head">
                <span class="cv-item-title">${esc(item.role || 'Untitled Role')}</span>
                ${date ? `<span class="cv-item-date">${esc(date)}</span>` : ''}
              </div>
              ${sub ? `<div class="cv-item-sub">${esc(sub)}</div>` : ''}
              ${renderDescriptionHtml(item.description)}
            </div>`;
        })
        .join('');
      return `
        <section class="cv-block">
          <h2 class="cv-heading">Work Experience</h2>
          <div class="cv-list">${items}</div>
        </section>`;
    }

    if (key === 'projects' && projects.length > 0) {
      const items = projects
        .map(
          (item) => `
          <div class="cv-item">
            <div class="cv-item-head">
              <span class="cv-item-title">${esc(item.name || 'Untitled Project')}</span>
            </div>
            ${renderDescriptionHtml(item.description)}
          </div>`
        )
        .join('');
      return `
        <section class="cv-block">
          <h2 class="cv-heading">${esc(track.placeholders?.projectLabel || 'Featured Projects')}</h2>
          <div class="cv-list">${items}</div>
        </section>`;
    }

    if (key === 'education' && education.length > 0) {
      const items = education
        .map((item) => {
          const date = [item.startDate, item.endDate].filter(Boolean).join(' – ');
          const sub = [item.degree, item.location].filter(Boolean).join(' • ');
          return `
            <div class="cv-item">
              <div class="cv-item-head">
                <span class="cv-item-title">${esc(item.school || 'Institution')}</span>
                ${date ? `<span class="cv-item-date">${esc(date)}</span>` : ''}
              </div>
              ${sub ? `<div class="cv-item-sub">${esc(sub)}</div>` : ''}
              ${renderDescriptionHtml(item.description)}
            </div>`;
        })
        .join('');
      return `
        <section class="cv-block">
          <h2 class="cv-heading">Education</h2>
          <div class="cv-list">${items}</div>
        </section>`;
    }

    if (key === 'skills' && skills.length > 0) {
      if (inSidebar) {
        return `
          <section class="cv-block">
            <h2 class="cv-heading">Skills & Competencies</h2>
            <ul class="cv-sidebar-skills">
              ${skills.map((s) => `<li>${esc(s)}</li>`).join('')}
            </ul>
          </section>`;
      }
      return `
        <section class="cv-block">
          <h2 class="cv-heading">Skills & Competencies</h2>
          <p class="cv-skills-plain">${skills.map(esc).join(' &nbsp;•&nbsp; ')}</p>
        </section>`;
    }

    if (key === 'certifications' && certifications.length > 0) {
      const rows = certifications
        .map((c) => {
          const meta = [c.issuer, c.date].filter(Boolean).join(' • ');
          if (inSidebar) {
            return `
              <div class="cv-cert-side">
                <div class="cv-cert-name">${esc(c.name)}</div>
                ${meta ? `<div class="cv-cert-meta">${esc(meta)}</div>` : ''}
              </div>`;
          }
          return `
            <div class="cv-cert-inline">
              <span class="cv-cert-name">${esc(c.name)}</span>
              ${meta ? `<span class="cv-cert-meta">${esc(meta)}</span>` : ''}
            </div>`;
        })
        .join('');
      return `
        <section class="cv-block">
          <h2 class="cv-heading">Certifications & Licenses</h2>
          <div class="cv-cert-list">${rows}</div>
        </section>`;
    }

    if (key === 'languages' && languages.length > 0) {
      if (inSidebar) {
        const rows = languages
          .map(
            (l) => `
            <div class="cv-lang-side">
              <div class="cv-lang-name">${esc(l.language)}</div>
              ${l.proficiency ? `<div class="cv-lang-prof">${esc(l.proficiency)}</div>` : ''}
            </div>`
          )
          .join('');
        return `
          <section class="cv-block">
            <h2 class="cv-heading">Languages</h2>
            <div class="cv-lang-list-side">${rows}</div>
          </section>`;
      }
      const inline = languages
        .map(
          (l) =>
            `<span class="cv-lang-inline"><strong>${esc(l.language)}</strong>${
              l.proficiency ? ` <span class="cv-muted">${esc(l.proficiency)}</span>` : ''
            }</span>`
        )
        .join('');
      return `
        <section class="cv-block">
          <h2 class="cv-heading">Languages</h2>
          <div class="cv-lang-row">${inline}</div>
        </section>`;
    }

    if (key === 'custom' && (customSection.items || []).length > 0) {
      const items = customSection.items
        .map(
          (item) => `
          <div class="cv-item">
            <div class="cv-item-head">
              <span class="cv-item-title">${esc(item.title || 'Untitled')}</span>
              ${item.date ? `<span class="cv-item-date">${esc(item.date)}</span>` : ''}
            </div>
            ${item.subtitle ? `<div class="cv-item-sub">${esc(item.subtitle)}</div>` : ''}
            ${renderDescriptionHtml(item.description)}
          </div>`
        )
        .join('');
      return `
        <section class="cv-block">
          <h2 class="cv-heading">${esc(customSection.title || 'Additional Information')}</h2>
          <div class="cv-list">${items}</div>
        </section>`;
    }

    if (key === 'references' && references.length > 0) {
      const items = references
        .map((r) => {
          const sub = [r.role, r.company].filter(Boolean).join(' • ');
          return `
            <div class="cv-ref-item">
              <div class="cv-ref-name">${esc(r.name)}</div>
              ${sub ? `<div class="cv-ref-sub">${esc(sub)}</div>` : ''}
              ${r.contact ? `<div class="cv-ref-contact">${esc(r.contact)}</div>` : ''}
            </div>`;
        })
        .join('');
      return `
        <section class="cv-block">
          <h2 class="cv-heading">Character References</h2>
          <div class="cv-ref-list">${items}</div>
        </section>`;
    }

    return '';
  };

  let bodyMarkup = '';

  if (template === 'two-column') {
    const sidebarHtml = visibleOrder
      .filter((k) => SIDEBAR_SECTIONS.has(k))
      .map((k) => renderSection(k, true))
      .join('');
    const mainHtml = visibleOrder
      .filter((k) => !SIDEBAR_SECTIONS.has(k))
      .map((k) => renderSection(k, false))
      .join('');

    bodyMarkup = `
      <div class="cv-sheet cv-tpl-two-column">
        <aside class="cv-rail">
          ${showPhoto ? `<img class="cv-photo cv-photo-rail" src="${personal.photo}" alt="" />` : ''}
          ${
            contacts.length > 0
              ? `<section class="cv-block">
                  <h2 class="cv-heading">Contact</h2>
                  <div class="cv-rail-contacts">
                    ${contacts.map((c) => `<div>${esc(c)}</div>`).join('')}
                  </div>
                </section>`
              : ''
          }
          ${sidebarHtml}
        </aside>
        <main class="cv-main">
          <header class="cv-main-header">
            <h1 class="cv-name">${esc(personal.fullName || 'Your Full Name')}</h1>
            ${personal.jobTitle ? `<div class="cv-title">${esc(personal.jobTitle)}</div>` : ''}
          </header>
          ${mainHtml}
        </main>
      </div>`;
  } else if (template === 'executive') {
    const sectionsHtml = visibleOrder.map((k) => renderSection(k, false)).join('');
    bodyMarkup = `
      <div class="cv-sheet cv-tpl-executive">
        <header class="cv-exec-header">
          <div class="cv-exec-text">
            <h1 class="cv-name">${esc(personal.fullName || 'Your Full Name')}</h1>
            ${personal.jobTitle ? `<div class="cv-title">${esc(personal.jobTitle)}</div>` : ''}
            ${
              contacts.length > 0
                ? `<div class="cv-contacts">${contacts.map(esc).join(' &nbsp;•&nbsp; ')}</div>`
                : ''
            }
          </div>
          ${showPhoto ? `<img class="cv-photo" src="${personal.photo}" alt="" />` : ''}
        </header>
        <div class="cv-exec-body">${sectionsHtml}</div>
      </div>`;
  } else if (template === 'minimal') {
    const sectionsHtml = visibleOrder.map((k) => renderSection(k, false)).join('');
    bodyMarkup = `
      <div class="cv-sheet cv-tpl-minimal">
        <header class="cv-min-header">
          ${showPhoto ? `<img class="cv-photo cv-photo-center" src="${personal.photo}" alt="" />` : ''}
          <h1 class="cv-name">${esc(personal.fullName || 'Your Full Name')}</h1>
          ${personal.jobTitle ? `<div class="cv-title">${esc(personal.jobTitle)}</div>` : ''}
          ${
            contacts.length > 0
              ? `<div class="cv-contacts">${contacts.map(esc).join(' &nbsp;•&nbsp; ')}</div>`
              : ''
          }
        </header>
        ${sectionsHtml}
      </div>`;
  } else {
    // Classic
    const sectionsHtml = visibleOrder.map((k) => renderSection(k, false)).join('');
    bodyMarkup = `
      <div class="cv-sheet cv-tpl-single">
        <header class="cv-classic-header">
          <div class="cv-classic-text">
            <h1 class="cv-name">${esc(personal.fullName || 'Your Full Name')}</h1>
            ${personal.jobTitle ? `<div class="cv-title">${esc(personal.jobTitle)}</div>` : ''}
            ${
              contacts.length > 0
                ? `<div class="cv-contacts">${contacts.map(esc).join(' &nbsp;•&nbsp; ')}</div>`
                : ''
            }
          </div>
          ${showPhoto ? `<img class="cv-photo" src="${personal.photo}" alt="" />` : ''}
        </header>
        ${sectionsHtml}
      </div>`;
  }

  const canvasBg = darkCanvas ? '#0e1015' : '#e2e8f0';
  const canvasDot = darkCanvas ? '#1e2330' : '#cbd5e1';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=3.0" />
<style>
  @page {
    size: A4 portrait;
    margin: ${template === 'executive' || template === 'two-column' ? '0' : `${dv.padY} 0`};
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%;
    background-color: ${previewMode ? canvasBg : '#ffffff'};
    ${
      previewMode
        ? `background-image: radial-gradient(${canvasDot} 1px, transparent 1px);
           background-size: 16px 16px;`
        : ''
    }
    color: #0f172a;
    font-family: ${fontStack};
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  ${
    previewMode
      ? `body {
          min-height: 100vh;
          overflow-x: auto;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
        }
        .cv-preview-viewport {
          min-width: 100%;
          padding: 14px 12px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .cv-preview-viewport.is-zoomed {
          align-items: flex-start;
        }
        .cv-preview-stage {
          position: relative;
          flex-shrink: 0;
          width: 340px;
          height: 481px;
        }
        .cv-page-guide {
          position: absolute;
          left: 0;
          right: 0;
          border-top: 1.5px dashed #94a3b8;
          pointer-events: none;
          z-index: 5;
          display: flex;
          justify-content: flex-end;
        }
        .cv-page-guide span {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          background: #0f172a;
          color: #ffffff;
          padding: 1px 6px;
          border-radius: 0 0 4px 4px;
        }`
      : ''
  }
  .cv-sheet {
    width: 794px;
    min-width: 794px;
    max-width: 794px;
    min-height: 1123px;
    flex-shrink: 0;
    background: #ffffff;
    color: #0f172a;
    ${
      previewMode
        ? 'position: absolute; top: 0; left: 0; transform-origin: top left; border-radius: 2px; box-shadow: 0 10px 28px rgba(0,0,0,0.22), 0 1px 4px rgba(0,0,0,0.12);'
        : ''
    }
  }
  .cv-tpl-single, .cv-tpl-minimal {
    padding: ${previewMode ? `${dv.padY} ${dv.padX}` : `0 ${dv.padX}`};
  }
  .cv-photo {
    width: 86px;
    height: 86px;
    object-fit: cover;
    border-radius: 3px;
    border: 1.5px solid #cbd5e1;
    flex-shrink: 0;
  }
  .cv-photo-center { display: block; margin: 0 auto 10px; }
  .cv-photo-rail { width: 84px; height: 84px; margin-bottom: 4px; }

  /* Headers */
  .cv-classic-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    border-bottom: 2px solid #0f172a;
    padding-bottom: 12px;
    margin-bottom: ${dv.blockGap};
  }
  .cv-classic-text, .cv-exec-text { flex: 1; min-width: 0; }
  .cv-name {
    font-size: ${dv.nameSize};
    font-weight: 800;
    letter-spacing: -0.025em;
    line-height: 1.15;
    color: #0f172a;
  }
  .cv-title {
    font-size: 13.5px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #475569;
    margin-top: 4px;
  }
  .cv-contacts {
    font-size: 12px;
    color: #475569;
    margin-top: 8px;
    line-height: 1.5;
    word-break: break-word;
  }

  /* Executive */
  .cv-exec-header {
    background: #0f172a;
    color: #ffffff;
    padding: 11mm ${dv.padX} 9.5mm;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }
  .cv-exec-header .cv-name { color: #ffffff; }
  .cv-exec-header .cv-title { color: rgba(255,255,255,0.85); }
  .cv-exec-header .cv-contacts { color: rgba(255,255,255,0.92); }
  .cv-exec-header .cv-photo { border-color: rgba(255,255,255,0.5); }
  .cv-exec-body { padding: 10mm ${dv.padX} 12mm; }
  .cv-tpl-executive .cv-heading {
    border-bottom: none;
    border-left: 3px solid #0f172a;
    padding: 1px 0 1px 9px;
  }

  /* Minimal */
  .cv-min-header {
    text-align: center;
    border-bottom: 1.5px solid #cbd5e1;
    padding-bottom: 14px;
    margin-bottom: ${dv.blockGap};
  }
  .cv-tpl-minimal .cv-heading { letter-spacing: 0.14em; }

  /* Two-Column */
  .cv-tpl-two-column {
    display: flex;
    align-items: stretch;
  }
  .cv-rail {
    width: 31%;
    background: #f8fafc;
    border-right: 1px solid #e2e8f0;
    padding: 11mm 6mm 11mm 10mm;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .cv-main {
    flex: 1;
    padding: 11mm 12mm 11mm 10mm;
    display: flex;
    flex-direction: column;
    gap: ${dv.blockGap};
  }
  .cv-tpl-two-column .cv-block { margin-bottom: 0; }
  .cv-main-header {
    border-bottom: 2px solid #0f172a;
    padding-bottom: 10px;
  }
  .cv-rail-contacts {
    font-size: 11.2px;
    color: #334155;
    line-height: 1.65;
    word-break: break-word;
  }
  .cv-sidebar-skills {
    list-style: disc;
    margin-left: 15px;
    font-size: 11.5px;
    color: #1e293b;
    line-height: 1.58;
  }

  /* Sections & Typography */
  .cv-block { margin-bottom: ${dv.blockGap}; break-inside: avoid-page; }
  .cv-block:last-child { margin-bottom: 0; }
  .cv-heading {
    font-size: ${dv.headingSize};
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #0f172a;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 4px;
    margin-bottom: 8px;
    break-after: avoid;
  }
  .cv-summary, .cv-desc, .cv-bullets, .cv-skills-plain {
    font-size: ${dv.bodySize};
    line-height: ${dv.lineHeight};
    color: #1e293b;
  }
  .cv-summary, .cv-desc, .cv-bullets {
    text-align: justify;
    text-justify: inter-word;
  }
  .cv-list { display: flex; flex-direction: column; gap: ${dv.itemGap}; }
  .cv-item { break-inside: avoid; }
  .cv-item-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
  }
  .cv-item-title { font-size: 14px; font-weight: 700; color: #0f172a; }
  .cv-item-date { font-size: 12px; font-weight: 600; color: #475569; white-space: nowrap; }
  .cv-item-sub { font-size: 12.6px; font-weight: 600; color: #334155; margin: 2px 0 3px; }
  .cv-bullets { margin: 4px 0 0 18px; }
  .cv-bullets li { margin-bottom: 3px; }

  /* Certifications */
  .cv-cert-list { display: flex; flex-direction: column; gap: 6px; }
  .cv-cert-inline {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px;
    font-size: ${dv.bodySize};
  }
  .cv-cert-name { font-weight: 700; color: #0f172a; font-size: 12.6px; }
  .cv-cert-meta { color: #475569; font-size: 11.8px; }
  .cv-cert-side { margin-bottom: 5px; }

  /* Languages */
  .cv-lang-row { display: flex; flex-wrap: wrap; gap: 16px; font-size: ${dv.bodySize}; }
  .cv-muted { color: #475569; font-weight: 400; }
  .cv-lang-list-side { display: flex; flex-direction: column; gap: 6px; }
  .cv-lang-name { font-size: 12px; font-weight: 700; color: #0f172a; }
  .cv-lang-prof { font-size: 11px; color: #475569; }

  /* References */
  .cv-ref-list { display: flex; flex-direction: column; gap: 8px; }
  .cv-ref-name { font-size: 12.8px; font-weight: 700; color: #0f172a; }
  .cv-ref-sub { font-size: 11.8px; color: #475569; }
  .cv-ref-contact { font-size: 11.8px; color: #1e293b; }
</style>
${
  previewMode
    ? `<script>
        var A4_W = 794;
        var A4_H = 1123;
        var currentZoom = ${Number(zoomFactor) || 1};

        function fitSheet(nextZoom) {
          if (typeof nextZoom === 'number' && !isNaN(nextZoom)) {
            currentZoom = nextZoom;
          }
          var sheet = document.querySelector('.cv-sheet');
          var stage = document.getElementById('cv-stage');
          var viewport = document.getElementById('cv-viewport');
          var guides = document.getElementById('cv-page-guides');
          if (!sheet || !stage || !viewport) return;

          var availW = Math.max(240, (document.documentElement.clientWidth || window.innerWidth) - 24);
          var fitScale = Math.min(1, availW / A4_W);
          var scale = fitScale * currentZoom;

          sheet.style.transform = 'scale(' + scale + ')';

          var rawH = Math.max(A4_H, Math.ceil(sheet.scrollHeight));
          var scaledW = Math.round(A4_W * scale);
          var scaledH = Math.round(rawH * scale);

          stage.style.width = scaledW + 'px';
          stage.style.height = scaledH + 'px';

          if (scaledW > availW + 2) {
            viewport.classList.add('is-zoomed');
          } else {
            viewport.classList.remove('is-zoomed');
          }

          var pages = Math.max(1, Math.ceil((rawH - 14) / A4_H));
          if (guides) {
            var guideHtml = '';
            for (var p = 1; p < pages; p++) {
              var topPx = Math.round(p * A4_H * scale);
              guideHtml += '<div class="cv-page-guide" style="top:' + topPx + 'px"><span>Page ' + (p + 1) + '</span></div>';
            }
            guides.innerHTML = guideHtml;
          }

          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'metrics', pages: pages }));
          }
        }

        window.setPreviewZoom = function(z) {
          fitSheet(z);
        };

        window.addEventListener('DOMContentLoaded', function() { fitSheet(); });
        window.addEventListener('load', function() { fitSheet(); });
        window.addEventListener('resize', function() { fitSheet(); });
        setTimeout(function() { fitSheet(); }, 80);
        setTimeout(function() { fitSheet(); }, 250);
      </script>`
    : ''
}
</head>
<body>
  ${
    previewMode
      ? `<div class="cv-preview-viewport" id="cv-viewport">
           <div class="cv-preview-stage" id="cv-stage">
             ${bodyMarkup}
             <div id="cv-page-guides"></div>
           </div>
         </div>`
      : bodyMarkup
  }
</body>
</html>`;
}

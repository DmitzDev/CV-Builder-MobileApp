import { Buffer } from 'buffer';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getTrackConfig } from '../data/careerTracks';

const INK = '0F172A';
const BODY = '1E293B';
const MUTED = '475569';
const RULE = 'CBD5E1';

function stripProtocol(url) {
  return (url || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

function sectionHeading(title, fontName) {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    border: {
      bottom: { color: RULE, space: 3, style: BorderStyle.SINGLE, size: 6 },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 19,
        color: INK,
        font: fontName,
      }),
    ],
  });
}

function descriptionParagraphs(text, fontName) {
  if (!text || !text.trim()) return [];
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^[-*•]\s+(.*)$/);
      if (m) {
        return new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { before: 30, after: 40, line: 276 },
          indent: { left: 320, hanging: 180 },
          children: [
            new TextRun({ text: '•  ', bold: true, size: 20, color: INK, font: fontName }),
            new TextRun({ text: m[1], size: 20, color: BODY, font: fontName }),
          ],
        });
      }
      return new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { before: 40, after: 60, line: 276 },
        children: [
          new TextRun({ text: line, size: 20, color: BODY, font: fontName }),
        ],
      });
    });
}

/**
 * Generates an editable A4 Word (.docx) document 100% offline on-device.
 */
export async function exportProfileToDocx(profile) {
  const {
    data = {},
    font = 'sans',
    trackId = 'tech',
    sectionOrder = [],
    hiddenSections = [],
  } = profile || {};

  const track = getTrackConfig(trackId);
  const fontName = font === 'serif' ? 'Georgia' : 'Calibri';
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

  const visibleOrder = sectionOrder.filter((k) => !hiddenSections.includes(k));
  const contacts = [
    personal.email,
    personal.phone,
    personal.location,
    personal.website && stripProtocol(personal.website),
    personal.linkedin && stripProtocol(personal.linkedin),
    personal.github && stripProtocol(personal.github),
  ].filter(Boolean);

  const children = [
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: personal.fullName || 'Your Full Name',
          bold: true,
          size: 40,
          color: INK,
          font: fontName,
        }),
      ],
    }),
  ];

  if (personal.jobTitle) {
    children.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [
          new TextRun({
            text: personal.jobTitle.toUpperCase(),
            size: 20,
            color: MUTED,
            font: fontName,
          }),
        ],
      })
    );
  }

  if (contacts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 140 },
        border: {
          bottom: { color: INK, space: 6, style: BorderStyle.SINGLE, size: 12 },
        },
        children: [
          new TextRun({
            text: contacts.join('   •   '),
            size: 18,
            color: MUTED,
            font: fontName,
          }),
        ],
      })
    );
  }

  for (const key of visibleOrder) {
    if (key === 'summary' && personal.summary?.trim()) {
      children.push(sectionHeading('Professional Profile', fontName));
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 80, line: 280 },
          children: [
            new TextRun({
              text: personal.summary.trim(),
              size: 20,
              color: BODY,
              font: fontName,
            }),
          ],
        })
      );
    } else if (key === 'experience' && experience.length > 0) {
      children.push(sectionHeading('Work Experience', fontName));
      for (const item of experience) {
        const date = [item.startDate, item.endDate].filter(Boolean).join(' – ');
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
            children: [
              new TextRun({ text: item.role || 'Untitled Role', bold: true, size: 22, color: INK, font: fontName }),
              ...(date ? [new TextRun({ text: `\t${date}`, bold: true, size: 18, color: MUTED, font: fontName })] : []),
            ],
          })
        );
        const sub = [item.company, item.location].filter(Boolean).join(' • ');
        if (sub) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: sub, bold: true, size: 19, color: MUTED, font: fontName })],
            })
          );
        }
        children.push(...descriptionParagraphs(item.description, fontName));
      }
    } else if (key === 'projects' && projects.length > 0) {
      children.push(sectionHeading(track.placeholders?.projectLabel || 'Featured Projects', fontName));
      for (const item of projects) {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 30 },
            children: [new TextRun({ text: item.name || 'Untitled Project', bold: true, size: 22, color: INK, font: fontName })],
          })
        );
        children.push(...descriptionParagraphs(item.description, fontName));
      }
    } else if (key === 'education' && education.length > 0) {
      children.push(sectionHeading('Education', fontName));
      for (const item of education) {
        const date = [item.startDate, item.endDate].filter(Boolean).join(' – ');
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
            children: [
              new TextRun({ text: item.school || 'Institution', bold: true, size: 22, color: INK, font: fontName }),
              ...(date ? [new TextRun({ text: `\t${date}`, bold: true, size: 18, color: MUTED, font: fontName })] : []),
            ],
          })
        );
        const sub = [item.degree, item.location].filter(Boolean).join(' • ');
        if (sub) {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [new TextRun({ text: sub, bold: true, size: 19, color: MUTED, font: fontName })],
            })
          );
        }
        children.push(...descriptionParagraphs(item.description, fontName));
      }
    } else if (key === 'skills' && skills.length > 0) {
      children.push(sectionHeading('Skills & Competencies', fontName));
      children.push(
        new Paragraph({
          spacing: { after: 80, line: 280 },
          children: [new TextRun({ text: skills.join('  •  '), size: 20, color: BODY, font: fontName })],
        })
      );
    } else if (key === 'certifications' && certifications.length > 0) {
      children.push(sectionHeading('Certifications & Licenses', fontName));
      for (const c of certifications) {
        const meta = [c.issuer, c.date].filter(Boolean).join(' • ');
        children.push(
          new Paragraph({
            spacing: { before: 30, after: 40 },
            children: [
              new TextRun({ text: c.name || '', bold: true, size: 20, color: INK, font: fontName }),
              ...(meta ? [new TextRun({ text: `   ${meta}`, size: 19, color: MUTED, font: fontName })] : []),
            ],
          })
        );
      }
    } else if (key === 'languages' && languages.length > 0) {
      children.push(sectionHeading('Languages', fontName));
      const str = languages
        .map((l) => (l.proficiency ? `${l.language} (${l.proficiency})` : l.language))
        .filter(Boolean)
        .join('   •   ');
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: str, size: 20, color: BODY, font: fontName })],
        })
      );
    } else if (key === 'custom' && (customSection.items || []).length > 0) {
      children.push(sectionHeading(customSection.title || 'Additional Information', fontName));
      for (const item of customSection.items) {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 20 },
            tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
            children: [
              new TextRun({ text: item.title || 'Untitled', bold: true, size: 22, color: INK, font: fontName }),
              ...(item.date ? [new TextRun({ text: `\t${item.date}`, bold: true, size: 18, color: MUTED, font: fontName })] : []),
            ],
          })
        );
        if (item.subtitle) {
          children.push(
            new Paragraph({
              spacing: { after: 30 },
              children: [new TextRun({ text: item.subtitle, bold: true, size: 19, color: MUTED, font: fontName })],
            })
          );
        }
        children.push(...descriptionParagraphs(item.description, fontName));
      }
    } else if (key === 'references' && references.length > 0) {
      children.push(sectionHeading('Character References', fontName));
      for (const r of references) {
        const sub = [r.role, r.company].filter(Boolean).join(' • ');
        children.push(
          new Paragraph({
            spacing: { before: 60, after: 20 },
            children: [new TextRun({ text: r.name || '', bold: true, size: 20, color: INK, font: fontName })],
          })
        );
        if (sub) {
          children.push(
            new Paragraph({
              spacing: { after: 20 },
              children: [new TextRun({ text: sub, size: 19, color: MUTED, font: fontName })],
            })
          );
        }
        if (r.contact) {
          children.push(
            new Paragraph({
              spacing: { after: 60 },
              children: [new TextRun({ text: r.contact, size: 19, color: BODY, font: fontName })],
            })
          );
        }
      }
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // Exact A4 in twips
            margin: { top: 737, bottom: 737, left: 850, right: 850 },
          },
        },
        children,
      },
    ],
  });

  const base64 = await Packer.toBase64String(doc);
  const cleanName = (personal.fullName || profile?.name || 'CV')
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '_');
  const filename = `${cleanName || 'CV'}_Resume.docx`;

  const file = new File(Paths.cache, filename);
  if (file.exists) {
    file.delete();
  }
  const bytes = Buffer.from(base64, 'base64');
  file.write(new Uint8Array(bytes));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType:
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      dialogTitle: `Save or Share ${filename}`,
    });
  }

  return file.uri;
}

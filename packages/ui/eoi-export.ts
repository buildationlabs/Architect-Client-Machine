'use client';

import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';

export interface EoiExportMeta {
  practiceName: string;
  ribaReg: string;
  practiceAddress: string;
  practicePhone: string;
  practiceEmail: string;
  principalName: string;
  projectTitle: string;
  authorityName: string;
  referenceId: string;
}

/**
 * Generates and downloads an editable Microsoft Word (.docx) EOI document
 * with formal studio letterhead, section typography, and editable paragraphs.
 */
export async function downloadEoiDocx(
  filename: string,
  bodyText: string,
  meta: EoiExportMeta
): Promise<void> {
  const lines = bodyText.replace(/\r\n/g, '\n').split('\n');
  const children: Paragraph[] = [
    new Paragraph({
      children: [
        new TextRun({
          text: meta.practiceName.toUpperCase(),
          bold: true,
          size: 30,
          color: '1E3832',
          font: 'Georgia',
        }),
      ],
      spacing: { after: 60 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `${meta.ribaReg}  |  ${meta.practiceAddress}`,
          size: 18,
          color: '57554F',
          font: 'Calibri',
        }),
      ],
      spacing: { after: 40 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `${meta.practicePhone}  ·  ${meta.practiceEmail}`,
          size: 18,
          color: '57554F',
          font: 'Calibri',
        }),
      ],
      border: {
        bottom: {
          color: '1E3832',
          space: 6,
          style: BorderStyle.SINGLE,
          size: 12,
        },
      },
      spacing: { after: 240 },
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({
          text: `Date: ${new Date().toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}   |   Ref: ${meta.referenceId}`,
          size: 18,
          color: '8C887F',
          font: 'Calibri',
        }),
      ],
      spacing: { after: 200 },
    }),
  ];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      children.push(new Paragraph({ text: '', spacing: { after: 100 } }));
      continue;
    }

    const isMainTitle = trimmed.startsWith('EXPRESSION OF INTEREST');
    const isNumberedHeading = /^\d+\.\s+[A-Z0-9\s&/-]+$/.test(trimmed);
    const isMetaRow = /^(PROJECT|REFERENCE ID|CLIENT \/ PROCURING AUTHORITY|INDICATIVE VALUE|APPLICANT PRACTICE|ADDRESS|CONTACT):/i.test(trimmed);
    const isBullet = trimmed.startsWith('•') || trimmed.startsWith('- ');

    if (isMainTitle) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [
            new TextRun({
              text: trimmed,
              bold: true,
              size: 28,
              color: '141413',
              font: 'Georgia',
            }),
          ],
          spacing: { before: 120, after: 180 },
        })
      );
    } else if (isNumberedHeading) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          children: [
            new TextRun({
              text: trimmed,
              bold: true,
              size: 23,
              color: '1E3832',
              font: 'Calibri',
            }),
          ],
          spacing: { before: 220, after: 100 },
        })
      );
    } else if (isMetaRow) {
      const idx = trimmed.indexOf(':');
      const label = trimmed.slice(0, idx + 1);
      const val = trimmed.slice(idx + 1).trim();
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${label} `, bold: true, size: 21, color: '141413', font: 'Calibri' }),
            new TextRun({ text: val, size: 21, color: '3F3D39', font: 'Calibri' }),
          ],
          spacing: { after: 60 },
        })
      );
    } else if (isBullet) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          children: [
            new TextRun({
              text: trimmed.replace(/^[•-]\s*/, ''),
              size: 21,
              color: '141413',
              font: 'Calibri',
            }),
          ],
          spacing: { after: 80 },
        })
      );
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmed,
              size: 22,
              color: '141413',
              font: 'Calibri',
            }),
          ],
          spacing: { after: 110, line: 276 },
        })
      );
    }
  }

  const doc = new Document({
    creator: meta.practiceName,
    title: `Expression of Interest — ${meta.projectTitle}`,
    description: `Prepared for ${meta.authorityName} by ${meta.practiceName}`,
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.docx') ? filename : `${filename}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Opens a clean print-to-PDF window containing only the formatted EOI letterhead document
 * so mobile and desktop browsers print/save clean A4 PDF without app chrome.
 */
export function printEoiPdf(bodyText: string, meta: EoiExportMeta): void {
  const escapeHtml = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const formattedParagraphs = bodyText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return '<div class="spacer"></div>';
      if (/^\d+\.\s+[A-Z0-9\s&/-]+$/.test(trimmed)) {
        return `<h2>${escapeHtml(trimmed)}</h2>`;
      }
      if (trimmed.startsWith('EXPRESSION OF INTEREST')) {
        return `<h1>${escapeHtml(trimmed)}</h1>`;
      }
      if (trimmed.startsWith('•') || trimmed.startsWith('- ')) {
        return `<p class="bullet">${escapeHtml(trimmed)}</p>`;
      }
      return `<p>${escapeHtml(trimmed)}</p>`;
    })
    .join('\n');

  const win = window.open('', '_blank', 'width=900,height=1050');
  if (!win) {
    window.print();
    return;
  }

  win.document.open();
  win.document.write(`<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <title>EOI — ${escapeHtml(meta.projectTitle)}</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: 'Georgia', serif; color: #141413; margin: 0; padding: 28px; line-height: 1.55; }
    .letterhead { border-bottom: 2px solid #1E3832; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; gap: 16px; }
    .brand { font-size: 20px; font-weight: 700; color: #1E3832; margin: 0; }
    .meta-sub { font-family: system-ui, sans-serif; font-size: 11px; color: #57554F; margin: 3px 0 0; }
    .date-col { font-family: monospace; font-size: 11px; color: #57554F; text-align: right; }
    h1 { font-size: 17px; letter-spacing: 0.04em; margin: 0 0 14px; color: #141413; }
    h2 { font-family: system-ui, sans-serif; font-size: 13px; color: #1E3832; margin: 18px 0 6px; letter-spacing: 0.03em; }
    p { font-family: system-ui, sans-serif; font-size: 12px; margin: 0 0 6px; color: #1f1f1d; }
    p.bullet { padding-left: 14px; }
    .spacer { height: 8px; }
  </style>
</head>
<body>
  <div class="letterhead">
    <div>
      <p class="brand">${escapeHtml(meta.practiceName)}</p>
      <p class="meta-sub">${escapeHtml(meta.ribaReg)} · ${escapeHtml(meta.practiceAddress)}</p>
      <p class="meta-sub">${escapeHtml(meta.practicePhone)} · ${escapeHtml(meta.practiceEmail)}</p>
    </div>
    <div class="date-col">
      <div>${escapeHtml(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</div>
      <div>Ref: ${escapeHtml(meta.referenceId)}</div>
    </div>
  </div>
  ${formattedParagraphs}
</body>
</html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 250);
}

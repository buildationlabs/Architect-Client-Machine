import type { ScoredLeadRecord } from './schemas';

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatLeadsAsCsv(
  leads: ScoredLeadRecord[],
  clientId: string
): string {
  const headers = [
    'Lead ID',
    'Client Deployment',
    'Created At',
    'Client Name',
    'Email',
    'Phone',
    'Postcode',
    'Project Type',
    'Property Type',
    'Planning Status',
    'Budget Band',
    'Timeline',
    'Total Score (out of 100)',
    'Score Breakdown Components',
    'Qualified',
    'Qualification Reason',
    'Pipeline Stage',
  ];

  const rows = leads.map((lead) => {
    const breakdownSummary = (lead.scoreBreakdown || [])
      .map((sig) => `${sig.label}: +${sig.awarded}/${sig.maxPossible}`)
      .join(' | ');

    return [
      lead.id,
      lead.clientId || clientId,
      lead.createdAt,
      lead.submission.name,
      lead.submission.email,
      lead.submission.phone,
      lead.submission.postcode.toUpperCase(),
      lead.submission.projectType,
      lead.submission.propertyType,
      lead.submission.planningStatus,
      lead.submission.budgetRange,
      lead.submission.timeline,
      `${lead.score}/100`,
      breakdownSummary,
      lead.qualified ? 'Yes' : 'No',
      lead.qualificationReason,
      lead.status,
    ].map(escapeCsvCell);
  });

  return [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
}

import type { ClientConfig } from '../config/schema';
import type { ScoredLeadRecord } from '../integrations/core/schemas';

export interface RenderedAutomationEmail {
  id: string;
  triggerType:
    | 'auto-reply-enquirer'
    | 'owner-alert-instant'
    | 'partial-form-1h'
    | 'unanswered-lead-2h'
    | 'unanswered-lead-24h'
    | 'proposal-followup-day3'
    | 'proposal-followup-day7'
    | 'proposal-followup-day14';
  recipient: string;
  subject: string;
  bodyText: string;
  slaTargetSeconds: number;
  provider: 'resend.email';
}

/**
 * Replaces `{{key}}` merge tags in an automation template string.
 */
export function interpolateTemplate(
  template: string,
  variables: Record<string, string | number>
): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
    const val = variables[key];
    return val !== undefined && val !== null ? String(val) : '';
  });
}

/**
 * Generates the suite of Speed-to-Lead & Follow-Up emails (PRD Section 6.4)
 * for a given lead and client configuration.
 */
export function generateLeadAutomationSuite(
  lead: ScoredLeadRecord,
  config: ClientConfig
): RenderedAutomationEmail[] {
  const vars = {
    name: lead.submission.name,
    email: lead.submission.email,
    phone: lead.submission.phone,
    projectType: lead.submission.projectType,
    postcode: lead.submission.postcode.toUpperCase(),
    budgetRange: lead.submission.budgetRange,
    timeline: lead.submission.timeline,
    expectedReply: `${config.contact.expectedReplyMinutes} minutes`,
    brandName: config.brand.name,
    studioPhone: config.contact.phone,
    studioEmail: config.contact.email,
    score: lead.score,
    qualificationStatus: lead.qualified ? 'QUALIFIED' : 'BELOW THRESHOLD / FLAGGED',
  };

  return [
    {
      id: `auto-reply-${lead.id}`,
      triggerType: 'auto-reply-enquirer',
      recipient: lead.submission.email,
      subject: interpolateTemplate(
        'Your {{projectType}} enquiry ({{postcode}}) — {{brandName}}',
        vars
      ),
      bodyText: interpolateTemplate(
        `Dear {{name}},\n\nThank you for contacting {{brandName}} regarding your {{projectType}} at {{postcode}}.\n\nWe have logged your project brief (Target Budget: {{budgetRange}}, Horizon: {{timeline}}) and run an initial postcode & planning check. A Senior Principal will review your dossier and respond personally within {{expectedReply}} during studio hours.\n\nWarm regards,\n{{brandName}}\n{{studioPhone}} · {{studioEmail}}`,
        vars
      ),
      slaTargetSeconds: 60,
      provider: 'resend.email',
    },
    {
      id: `owner-alert-${lead.id}`,
      triggerType: 'owner-alert-instant',
      recipient: config.contact.email,
      subject: interpolateTemplate(
        '[{{qualificationStatus}} · {{score}}/100] New Enquiry: {{name}} ({{postcode}})',
        vars
      ),
      bodyText: interpolateTemplate(
        `New Studio Enquiry Captured:\n• Client: {{name}} ({{email}} / {{phone}})\n• Site Postcode: {{postcode}}\n• Scope: {{projectType}}\n• Budget & Timeline: {{budgetRange}} · {{timeline}}\n• Qualification Score: {{score}}/100 ({{qualificationStatus}})\n\nTarget SLA: Reply within {{expectedReply}}.`,
        vars
      ),
      slaTargetSeconds: 60,
      provider: 'resend.email',
    },
    {
      id: `unanswered-2h-${lead.id}`,
      triggerType: 'unanswered-lead-2h',
      recipient: config.contact.email,
      subject: interpolateTemplate(
        'SLA Escalation (2h Unanswered): {{name}} · {{postcode}} ({{score}}/100)',
        vars
      ),
      bodyText: interpolateTemplate(
        `Reminder: Qualified enquiry from {{name}} ({{postcode}}, {{budgetRange}}) has been in 'new' status for 2 hours without a logged principal response. Please call {{phone}} or send a feasibility note.`,
        vars
      ),
      slaTargetSeconds: 7200,
      provider: 'resend.email',
    },
    {
      id: `proposal-d3-${lead.id}`,
      triggerType: 'proposal-followup-day3',
      recipient: lead.submission.email,
      subject: interpolateTemplate(
        'Following up on your RIBA Fee Proposal ({{postcode}}) — {{brandName}}',
        vars
      ),
      bodyText: interpolateTemplate(
        `Dear {{name}},\n\nI wanted to check that you received our RIBA Stage 1–4 fee proposal and programme breakdown for {{postcode}}. Please let us know if you would like to walk through the scope deliverables or adjust any provisional allowances.\n\nBest regards,\n{{brandName}}`,
        vars
      ),
      slaTargetSeconds: 259200,
      provider: 'resend.email',
    },
  ];
}

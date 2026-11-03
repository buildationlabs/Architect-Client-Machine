import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { architectStore } from '../../../packages/integrations/pipeline/enquiry-pipeline';

const UpdateOpportunitySchema = z.object({
  oppId: z.string().min(1),
  status: z
    .enum(['new', 'saved', 'contacted', 'bidding', 'won', 'passed', 'refused', 'approved', 'pending'])
    .optional(),
  outreachDraft: z.string().max(4000).optional(),
  bidOutline: z.string().max(8000).optional(),
  sendOneToOneOutreach: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const clientId = req.nextUrl.searchParams.get('client') ?? undefined;
  const opportunities = await architectStore.refreshOpportunities(clientId);
  const quota = architectStore.getOutreachQuotaStatus();
  const extrasById = Object.fromEntries(
    opportunities.map((o) => [o.id, architectStore.getOpportunityExtras(o.id)])
  );

  return NextResponse.json({
    opportunities,
    extrasById,
    quota,
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = UpdateOpportunitySchema.parse(body);

    const res = architectStore.updateOpportunity(parsed.oppId, {
      status: parsed.status,
      outreachDraft: parsed.outreachDraft,
      bidOutline: parsed.bidOutline,
      sendOneToOneOutreach: parsed.sendOneToOneOutreach,
    });

    if (!res.opportunity) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });
    }

    if (res.quotaExceeded) {
      return NextResponse.json(
        {
          error:
            'Daily 1-to-1 personal outreach limit (20/day per PRD Section 20.3) reached. Outreach draft saved without sending.',
          opportunity: res.opportunity,
          extras: res.extras,
          quota: res.quota,
          quotaExceeded: true,
        },
        { status: 429 }
      );
    }

    return NextResponse.json({
      ok: true,
      opportunity: res.opportunity,
      extras: res.extras,
      quota: res.quota,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid opportunity patch payload', issues: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Unable to update opportunity record' },
      { status: 500 }
    );
  }
}

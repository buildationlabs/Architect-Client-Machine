import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { architectStore } from '../../../packages/integrations/pipeline/enquiry-pipeline';

export const dynamic = 'force-dynamic';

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
  const forceRefresh = req.nextUrl.searchParams.get('fresh') === '1';

  const opportunities = await architectStore.refreshOpportunities(clientId, {
    forceRefresh,
  });
  const errors = architectStore.getLastOpportunityErrors();
  const fetchedAt = architectStore.getLastOpportunityFetchedAt();
  const quota = architectStore.getOutreachQuotaStatus();
  const extrasById = Object.fromEntries(
    opportunities.map((o) => [o.id, architectStore.getOpportunityExtras(o.id)])
  );

  return NextResponse.json({
    opportunities,
    errors,
    fetchedAt,
    extrasById,
    quota,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const clientId = req.nextUrl.searchParams.get('client') || body?.clientId || 'demo-architect';

    // Force fresh live sync from Find a Tender, Contracts Finder & GLA London Datahub
    const opportunities = await architectStore.refreshOpportunities(clientId, {
      forceRefresh: true,
    });
    const errors = architectStore.getLastOpportunityErrors();
    const fetchedAt = architectStore.getLastOpportunityFetchedAt();

    return NextResponse.json({
      ok: true,
      message: 'Queried live UK Government Find a Tender, Contracts Finder & GLA Planning London Datahub.',
      sources: [
        'https://www.find-tender.service.gov.uk',
        'https://www.contractsfinder.service.gov.uk',
        'https://planningdata.london.gov.uk',
      ],
      syncedCount: opportunities.length,
      errors,
      fetchedAt,
      opportunities,
    });
  } catch (error) {
    console.error('Live procurement sync error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to query live UK Government procurement registers.',
        opportunities: [],
      },
      { status: 500 }
    );
  }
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
      { error: 'Unable to update opportunity status' },
      { status: 400 }
    );
  }
}

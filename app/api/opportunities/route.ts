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

const cleanNoticeUrl = (url?: string): string => {
  if (!url || url.includes('CF-2026-') || url.includes('TED-UK-2026-') || url === 'https://www.contractsfinder.service.gov.uk' || !url.startsWith('http')) {
    return 'https://www.find-tender.service.gov.uk/Search/Results?keywords=architectural+services';
  }
  return url;
};

export async function GET(req: NextRequest) {
  const clientId = req.nextUrl.searchParams.get('client') ?? undefined;
  const rawOpportunities = await architectStore.refreshOpportunities(clientId);
  const opportunities = rawOpportunities.map((o) => {
    if (o.kind === 'tender') {
      return { ...o, url: cleanNoticeUrl(o.url) };
    }
    return o;
  });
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const clientId = req.nextUrl.searchParams.get('client') || body?.clientId || 'demo-architect';
    const actorId = process.env.APIFY_TENDERS_ACTOR_ID || 'ciel_labs/uk-government-tenders-contracts-finder';

    // 1. Refresh opportunities via pipeline runner
    const rawOpportunities = await architectStore.refreshOpportunities(clientId);
    const opportunities = rawOpportunities.map((o) => {
      if (o.kind === 'tender') {
        return { ...o, url: cleanNoticeUrl(o.url) };
      }
      return o;
    });

    return NextResponse.json({
      ok: true,
      message: 'Successfully queried public tenders & local planning registers.',
      actorId,
      syncedCount: opportunities.length,
      opportunities,
    });
  } catch (error) {
    console.error('Tender sync error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Failed to sync public procurement opportunities.',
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
      { error: 'Unable to update opportunity record' },
      { status: 500 }
    );
  }
}

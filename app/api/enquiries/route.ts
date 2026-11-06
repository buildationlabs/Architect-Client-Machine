import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { architectStore } from '../../../packages/integrations/pipeline/enquiry-pipeline';

export async function GET(req: NextRequest) {
  const clientId = req.nextUrl.searchParams.get('client') ?? undefined;
  const leads = architectStore.getLeads(clientId);
  const qualifiedCount = leads.filter((l) => l.qualified).length;

  return NextResponse.json({
    leads,
    totalCount: leads.length,
    qualifiedCount,
    partialDrafts: architectStore.getPartialDrafts(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lead = await architectStore.submitEnquiry(body, body?.clientId);

    return NextResponse.json(
      {
        ok: true,
        lead,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof ZodError) {
      const firstIssue = err.issues[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstIssue
            ? `${firstIssue.path.join('.')}: ${firstIssue.message}`
            : 'Invalid enquiry payload',
          issues: err.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected server error',
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      leadId,
      status,
      note,
      actor,
      overrideQualification,
      sendFollowUpEmail,
    } = body ?? {};
    if (!leadId || typeof leadId !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'leadId is required' },
        { status: 400 }
      );
    }

    const updated = architectStore.updateLead(leadId, {
      status,
      note,
      actor,
      overrideQualification,
      sendFollowUpEmail: Boolean(sendFollowUpEmail),
    });

    if (!updated) {
      return NextResponse.json(
        { ok: false, error: `Lead ${leadId} not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      lead: updated,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to update lead',
      },
      { status: 500 }
    );
  }
}


import { NextRequest, NextResponse } from 'next/server';
import { architectStore } from '../../../../packages/integrations/pipeline/enquiry-pipeline';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const draft = architectStore.savePartialDraft({
      clientId: String(body.clientId ?? 'demo-architect'),
      projectType: String(body.projectType ?? ''),
      description: String(body.description ?? ''),
      postcode: String(body.postcode ?? ''),
      propertyType: String(body.propertyType ?? ''),
      planningStatus: String(body.planningStatus ?? ''),
      email: body.email ? String(body.email) : undefined,
      consentToReminder: Boolean(body.consentToReminder),
    });

    return NextResponse.json({ ok: true, draft }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

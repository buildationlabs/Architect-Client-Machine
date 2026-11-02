import { NextRequest, NextResponse } from 'next/server';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { resolveClientId } from '../../../packages/config/loader';
import type { CmsProviderType } from '../../../packages/cms/content-model';

export async function GET(req: NextRequest) {
  const clientParam = req.nextUrl.searchParams.get('client');
  const providerParam = req.nextUrl.searchParams.get('provider') as CmsProviderType | null;
  const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientParam, providerParam);

  return NextResponse.json({
    ok: true,
    clientId: deployment.clientId,
    cmsEnvelope: deployment.cmsEnvelope,
    contentModel: headlessCmsStore.getContentModel(),
    content: deployment.content,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const clientId = resolveClientId(body.clientId);
    const action = String(body.action ?? '');

    if (action === 'switchProvider') {
      const provider: CmsProviderType =
        body.provider === 'contentful' ? 'contentful' : 'sanity.io';
      headlessCmsStore.setActiveProvider(provider);
      const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
      return NextResponse.json({
        ok: true,
        message: `Switched active Headless CMS adapter to ${provider}`,
        cmsEnvelope: deployment.cmsEnvelope,
        content: deployment.content,
      });
    }

    if (action === 'upsertProject') {
      const project = headlessCmsStore.upsertProject(clientId, body.project);
      const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
      return NextResponse.json({
        ok: true,
        project,
        cmsEnvelope: deployment.cmsEnvelope,
        content: deployment.content,
      });
    }

    if (action === 'toggleProjectFlags') {
      const project = headlessCmsStore.toggleProjectFlags(
        clientId,
        String(body.projectId),
        {
          published: body.published,
          featured: body.featured,
        }
      );
      const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
      return NextResponse.json({
        ok: true,
        project,
        cmsEnvelope: deployment.cmsEnvelope,
        content: deployment.content,
      });
    }

    if (action === 'upsertService') {
      const service = headlessCmsStore.upsertService(clientId, body.service);
      const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
      return NextResponse.json({
        ok: true,
        service,
        cmsEnvelope: deployment.cmsEnvelope,
        content: deployment.content,
      });
    }

    if (action === 'updateAbout') {
      const about = headlessCmsStore.updateAbout(clientId, {
        headline: body.headline,
        leadParagraph: body.leadParagraph,
      });
      const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
      return NextResponse.json({
        ok: true,
        about,
        cmsEnvelope: deployment.cmsEnvelope,
        content: deployment.content,
      });
    }

    if (action === 'upsertFaq') {
      const faq = headlessCmsStore.upsertFaq(clientId, body.faq);
      const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
      return NextResponse.json({
        ok: true,
        faq,
        cmsEnvelope: deployment.cmsEnvelope,
        content: deployment.content,
      });
    }

    if (action === 'reset') {
      headlessCmsStore.resetToSeed(clientId);
      const deployment = await headlessCmsStore.fetchDeploymentWithCms(clientId);
      return NextResponse.json({
        ok: true,
        cmsEnvelope: deployment.cmsEnvelope,
        content: deployment.content,
      });
    }

    return NextResponse.json(
      { ok: false, error: `Unknown CMS action: ${action}` },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to execute CMS operation',
      },
      { status: 400 }
    );
  }
}

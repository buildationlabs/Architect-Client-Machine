import React from 'react';
import Link from 'next/link';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { SiteShell, withClientParam } from '../../../packages/ui/site-shell';
import { CmsStudioManager } from '../../../packages/ui/cms-studio-manager';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HeadlessCmsStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, content, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
      cmsEnvelope={cmsEnvelope}
    >
      <section className="max-w-[1320px] mx-auto px-6 py-12 space-y-10">
        <div className="space-y-4">
          <Link
            href={withClientParam('/admin', clientId)}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#57554F] hover:text-[#141413]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to CRM &amp; Milestone Console (/admin)</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono text-[#57554F]">
                Headless CMS Integration · Sanity.io &amp; Contentful Adapters
              </p>
              <h1 className="font-serif text-3xl md:text-5xl font-semibold tracking-tight text-[#141413]">
                {config.brand.name} — Content Studio &amp; Schema Model
              </h1>
            </div>
          </div>
        </div>

        <CmsStudioManager
          clientId={clientId}
          config={config}
          initialContent={content}
          initialEnvelope={cmsEnvelope}
          contentModel={headlessCmsStore.getContentModel()}
        />
      </section>
    </SiteShell>
  );
}

import React from 'react';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { FlowdeskAdminShell } from '../../../packages/ui/flowdesk-admin-shell';
import { CmsStudioManager } from '../../../packages/ui/cms-studio-manager';

export const dynamic = 'force-dynamic';

export default async function HeadlessCmsStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ client?: string }>;
}) {
  const resolvedParams = await searchParams;
  const { clientId, config, content, isPreviewStaging, cmsEnvelope } =
    await headlessCmsStore.fetchDeploymentWithCms(resolvedParams?.client);

  const activeClient: 'demo-architect' | 'demo-loft' =
    clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect';

  return (
    <FlowdeskAdminShell clientId={activeClient}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
                Website Content &amp; Portfolio Studio
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
              {config.brand.name} Portfolio &amp; Case Studies
            </h2>
            <p className="text-xs text-[#57554F] max-w-2xl leading-relaxed">
              Curate architectural case studies, practice services, and FAQ entries published directly to the public website.
            </p>
          </div>
        </div>

        <CmsStudioManager
          clientId={activeClient}
          config={config}
          initialContent={content}
          initialEnvelope={cmsEnvelope}
          contentModel={headlessCmsStore.getContentModel()}
        />
      </div>
    </FlowdeskAdminShell>
  );
}

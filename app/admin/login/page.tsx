import React from 'react';
import { headlessCmsStore } from '../../../packages/cms/cms-service';
import { AdminLoginScreen } from '../../../packages/ui/admin-auth-guard';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams?: Promise<{
    client?: string;
    next?: string;
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const deployment = await headlessCmsStore.fetchDeploymentWithCms(
    resolvedParams?.client
  );

  const clientId: 'demo-architect' | 'demo-loft' =
    deployment?.clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect';
  const config = deployment.config;

  return (
    <AdminLoginScreen
      clientId={clientId}
      brandLogoText={config.brand.logoText}
      brandName={config.brand.name}
      nextPath={resolvedParams?.next || '/admin'}
    />
  );
}

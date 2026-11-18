import React from 'react';
import AdminPage from '../page';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardRoute({
  searchParams,
}: {
  searchParams?: Promise<{
    client?: string;
    autostart?: string;
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  return (
    <AdminPage
      searchParams={Promise.resolve({
        ...resolvedParams,
        tab: 'dashboard',
      })}
    />
  );
}

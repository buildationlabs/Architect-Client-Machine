import { NextResponse } from 'next/server';
import { architectStore } from '../../../packages/integrations/pipeline/enquiry-pipeline';
import { loadClientDeployment } from '../../../packages/config/loader';

export async function GET() {
  const { config } = loadClientDeployment();
  const runner = architectStore.getRunner();
  const registry = architectStore.getRegistry();

  const adapters = registry.listAllAdapters().map((a) => ({
    id: a.manifest.id,
    type: a.manifest.type,
    vendor: a.manifest.vendor,
    personalData: a.manifest.personalData,
    circuitOpen: runner.isCircuitOpen(a.manifest.id),
    killed: registry.isKilled(a.manifest.id),
  }));

  return NextResponse.json({
    status: 'healthy',
    clientId: config.clientId,
    niche: config.niche,
    schemaVersion: config.schemaVersion,
    adapters,
    failedItemsCount: runner.getFailedItems().length,
    recentRuns: runner.getRunHistory().slice(-10),
  });
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { loadClientDeployment, listAvailableClients } from './loader';
import { ClientConfigSchema, SCHEMA_VERSION } from './schema';

test('loads demo-architect config and content with canonical schemaVersion 1.0.0', () => {
  const deployment = loadClientDeployment('demo-architect');
  assert.equal(deployment.clientId, 'demo-architect');
  assert.equal(deployment.config.schemaVersion, SCHEMA_VERSION);
  assert.equal(deployment.config.niche, 'architect');
  assert.equal(deployment.config.brand.name, 'Alder & Vance Architects');
  assert.ok(deployment.content.projects.length >= 4);
  assert.ok(deployment.content.services.length >= 3);
  assert.ok(deployment.content.faqs.length >= 4);
});

test('adapts cleanly to demo-loft niche purely via config and content', () => {
  const loft = loadClientDeployment('demo-loft');
  assert.equal(loft.clientId, 'demo-loft');
  assert.equal(loft.config.niche, 'loft');
  assert.equal(loft.config.brand.name, 'Kensington Loft & Extension Studio');
  assert.equal(loft.config.features.missedCallTextBack, true);
  assert.equal(loft.config.features.quoteTracker, true);
  assert.ok(loft.config.enquiryForm.extraNicheField);
  assert.equal(loft.isPreviewStaging, true);
});

test('rejects invalid client configuration missing required fields', () => {
  assert.throws(() => {
    ClientConfigSchema.parse({
      schemaVersion: '1.0.0',
      clientId: 'broken-client',
      niche: 'invalid-niche',
    });
  });
});

test('lists all available client deployments', () => {
  const clients = listAvailableClients();
  assert.equal(clients.length, 2);
  assert.deepEqual(
    clients.map((c) => c.id),
    ['demo-architect', 'demo-loft']
  );
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { loadClientDeployment, listAvailableClients } from './loader';
import { ClientConfigSchema, SCHEMA_VERSION } from './schema';
import {
  getConsoleMode,
  isAllowedInRadarPwaMode,
  isRadarPwaMode,
} from './console-mode';
import { resolvePracticeProfile } from './practice-profile';
import { resolvePostLoginRedirectUrl } from '../ui/admin-auth-helpers';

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

test('supports full vs radar-pwa console modes cleanly', () => {
  assert.equal(getConsoleMode(undefined), 'full');
  assert.equal(getConsoleMode('full'), 'full');
  assert.equal(isRadarPwaMode('full'), false);

  assert.equal(getConsoleMode('radar-pwa'), 'radar-pwa');
  assert.equal(isRadarPwaMode('radar-pwa'), true);

  assert.equal(isAllowedInRadarPwaMode('/admin/opportunities'), true);
  assert.equal(isAllowedInRadarPwaMode('/admin/lookup'), true);
  assert.equal(isAllowedInRadarPwaMode('/admin/login'), true);
  assert.equal(isAllowedInRadarPwaMode('/admin/dashboard'), false);
  assert.equal(isAllowedInRadarPwaMode('/'), false);

  assert.equal(resolvePostLoginRedirectUrl(null, 'demo-architect', 'full'), '/admin');
  assert.equal(
    resolvePostLoginRedirectUrl(null, 'demo-architect', 'radar-pwa'),
    '/admin/opportunities'
  );
  assert.equal(
    resolvePostLoginRedirectUrl('/admin/leads', 'demo-architect', 'radar-pwa'),
    '/admin/opportunities'
  );
  assert.equal(
    resolvePostLoginRedirectUrl('/admin/lookup', 'demo-loft', 'radar-pwa'),
    '/admin/lookup?client=demo-loft'
  );
});

test('resolves practice profile from config fallback and env overrides', () => {
  const archProfile = resolvePracticeProfile('demo-architect');
  assert.equal(archProfile.practiceName, 'Alder & Vance Architects');
  assert.equal(archProfile.email, 'studio@alderandvance.co.uk');

  const loftProfile = resolvePracticeProfile('demo-loft');
  assert.equal(loftProfile.practiceName, 'Kensington Loft & Extension Studio');

  const prevName = process.env.NEXT_PUBLIC_PRACTICE_NAME;
  const prevPrincipal = process.env.NEXT_PUBLIC_PRACTICE_PRINCIPAL;
  try {
    process.env.NEXT_PUBLIC_PRACTICE_NAME = 'Hatterwan Chartered Architects';
    process.env.NEXT_PUBLIC_PRACTICE_PRINCIPAL = 'Mark Hatter RIBA';
    const customProfile = resolvePracticeProfile('demo-architect');
    assert.equal(customProfile.practiceName, 'Hatterwan Chartered Architects');
    assert.equal(customProfile.principalName, 'Mark Hatter RIBA');
  } finally {
    if (prevName === undefined) delete process.env.NEXT_PUBLIC_PRACTICE_NAME;
    else process.env.NEXT_PUBLIC_PRACTICE_NAME = prevName;
    if (prevPrincipal === undefined) delete process.env.NEXT_PUBLIC_PRACTICE_PRINCIPAL;
    else process.env.NEXT_PUBLIC_PRACTICE_PRINCIPAL = prevPrincipal;
  }
});

test('PWA manifest & mobile install assets pass WebAPK and iOS requirements', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { default: manifest } = await import('../../app/manifest');

  const prevMode = process.env.NEXT_PUBLIC_CONSOLE_MODE;
  try {
    process.env.NEXT_PUBLIC_CONSOLE_MODE = 'radar-pwa';
    const m = manifest();
    assert.equal(m.id, '/admin/opportunities');
    assert.equal(m.start_url, '/admin/opportunities');
    assert.equal(m.scope, '/');
    assert.equal(m.display, 'standalone');
    assert.equal(m.prefer_related_applications, false);
    assert.ok(Array.isArray(m.icons) && m.icons.length >= 4);

    // Android Chrome WebAPK minting must only receive real PNG icons (zero SVGs in manifest.icons)
    for (const icon of m.icons) {
      assert.equal(icon.type, 'image/png');
      assert.ok(!icon.src.endsWith('.svg'));
    }
    assert.ok(m.icons.some((i) => i.sizes === '192x192' && i.purpose === 'any'));
    assert.ok(m.icons.some((i) => i.sizes === '512x512' && i.purpose === 'any'));
    assert.ok(m.icons.some((i) => i.sizes === '192x192' && i.purpose === 'maskable'));
    assert.ok(m.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));

    // Verify real PNG files + offline shell exist on disk with exact expected pixel dimensions
    const root = process.cwd();
    const expectedPngs: Array<[string, number]> = [
      ['public/icons/icon-192.png', 192],
      ['public/icons/icon-512.png', 512],
      ['public/icons/icon-192-maskable.png', 192],
      ['public/icons/icon-512-maskable.png', 512],
      ['public/icons/apple-touch-icon.png', 180],
    ];
    for (const [relPath, dim] of expectedPngs) {
      const buf = fs.readFileSync(path.join(root, relPath));
      assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
      assert.equal(buf.readUInt32BE(16), dim);
      assert.equal(buf.readUInt32BE(20), dim);
    }
    assert.ok(fs.existsSync(path.join(root, 'public/offline.html')));
    assert.ok(fs.existsSync(path.join(root, 'public/sw.js')));
  } finally {
    if (prevMode === undefined) delete process.env.NEXT_PUBLIC_CONSOLE_MODE;
    else process.env.NEXT_PUBLIC_CONSOLE_MODE = prevMode;
  }
});

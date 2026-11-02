import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHITECTURAL_CMS_CONTENT_MODEL } from './content-model';
import {
  SanityCmsAdapter,
  ContentfulCmsAdapter,
  buildSanityRawFixture,
  normaliseSanityPayload,
  buildContentfulRawFixture,
  normaliseContentfulPayload,
} from './adapters';
import { headlessCmsStore } from './cms-service';
import { loadClientDeployment } from '../config/loader';

test('CMS Content Model defines complete schemas for architecturalProject, architecturalService, practiceAbout, and faqItem', () => {
  const modelIds = ARCHITECTURAL_CMS_CONTENT_MODEL.map((m) => m.id);
  assert.deepEqual(modelIds, [
    'architecturalProject',
    'architecturalService',
    'practiceAbout',
    'faqItem',
  ]);

  for (const model of ARCHITECTURAL_CMS_CONTENT_MODEL) {
    assert.ok(model.fields.length >= 3);
    assert.ok(model.groqQuerySnippet.includes(model.id));
    assert.ok(model.contentfulGraphQlSnippet.includes(model.id));
  }
});

test('Sanity.io CMS Adapter normalises GROQ document bundles into canonical ClientContent v1.0.0', async () => {
  const base = loadClientDeployment('demo-architect').content;
  const rawSanity = buildSanityRawFixture(base);
  assert.equal(rawSanity.result.projects[0]._type, 'architecturalProject');

  const normalised = normaliseSanityPayload(rawSanity);
  assert.equal(normalised.schemaVersion, '1.0.0');
  assert.equal(normalised.projects.length, base.projects.length);
  assert.equal(normalised.services.length, base.services.length);
  assert.equal(normalised.faqs.length, base.faqs.length);

  const adapter = new SanityCmsAdapter();
  const res = await adapter.fetchClientContent('demo-architect');
  assert.equal(res.envelope.provider, 'sanity.io');
  assert.equal(res.content.projects[0].slug, 'canonbury-courtyard-house');
});

test('Contentful CMS Adapter normalises CDA Entry arrays into canonical ClientContent v1.0.0', async () => {
  const base = loadClientDeployment('demo-loft').content;
  const rawContentful = buildContentfulRawFixture(base);
  assert.equal(rawContentful.sys.type, 'Array');
  assert.ok(rawContentful.total >= 10);

  const normalised = normaliseContentfulPayload(rawContentful, base);
  assert.equal(normalised.schemaVersion, '1.0.0');
  assert.equal(normalised.projects.length, base.projects.length);
  assert.equal(normalised.services.length, base.services.length);
  assert.equal(normalised.faqs.length, base.faqs.length);

  const adapter = new ContentfulCmsAdapter();
  const res = await adapter.fetchClientContent('demo-loft');
  assert.equal(res.envelope.provider, 'contentful');
  assert.equal(res.content.projects[0].slug, 'fulham-lion-house-mansard');
});

test('HeadlessCmsStore supports provider switching and live CRUD for Projects, Services, About, and FAQs', async () => {
  headlessCmsStore.resetToSeed('demo-architect');

  // 1. Switch provider to Contentful
  headlessCmsStore.setActiveProvider('contentful');
  assert.equal(headlessCmsStore.getActiveProvider(), 'contentful');

  // 2. Add a new architectural project
  const createdProj = headlessCmsStore.upsertProject('demo-architect', {
    title: 'Highgate Georgian Orangery',
    type: 'Listed Building & Heritage Refurbishment',
    location: 'Highgate, N6',
    borough: 'Camden',
    size: '285 sqm GIA',
    budgetBand: '£650,000 – £900,000',
    quantifiedImpact: '+44 sqm Orangery · Grade II Consent in 7 Weeks',
    summary: 'Portland stone and slimline bronze orangery for an 1820s Highgate residence.',
  });
  assert.equal(createdProj.slug, 'highgate-georgian-orangery');

  // 3. Add a new service
  const createdService = headlessCmsStore.upsertService('demo-architect', {
    title: 'Passivhaus & EnerPHit Deep Retrofit',
    summary: 'Whole-house thermal modelling, airtightness detailing, and breathable insulation for period homes.',
    typicalTimeline: '6–10 weeks technical design',
    typicalBudget: '£350,000 – £1.5m',
  });
  assert.equal(createdService.slug, 'passivhaus-enerphit-deep-retrofit');

  // 4. Update Studio About information
  const updatedAbout = headlessCmsStore.updateAbout('demo-architect', {
    headline: 'Architecture defined by heritage craft, daylight, and low-carbon precision.',
  });
  assert.equal(
    updatedAbout.headline,
    'Architecture defined by heritage craft, daylight, and low-carbon precision.'
  );

  // 5. Add a new FAQ entry
  const createdFaq = headlessCmsStore.upsertFaq('demo-architect', {
    category: 'Planning & Conservation',
    question: 'Do you handle Party Wall agreements and structural engineering?',
    answer: 'Yes, we coordinate vetted structural engineers and specialist Party Wall surveyors as part of RIBA Stages 3 and 4.',
  });
  assert.ok(createdFaq.id.startsWith('cms-faq-'));

  // 6. Verify all updated content is returned when fetched through the CMS adapter
  const fetched = await headlessCmsStore.fetchDeploymentWithCms('demo-architect');
  assert.equal(fetched.cmsEnvelope.provider, 'contentful');
  assert.equal(fetched.content.projects[0].title, 'Highgate Georgian Orangery');
  assert.equal(
    fetched.content.about.headline,
    'Architecture defined by heritage craft, daylight, and low-carbon precision.'
  );
  assert.ok(
    fetched.content.services.some((s) => s.slug === 'passivhaus-enerphit-deep-retrofit')
  );
  assert.ok(
    fetched.content.faqs.some((f) =>
      f.question.includes('Party Wall agreements')
    )
  );

  // Restore clean seed state
  headlessCmsStore.setActiveProvider('sanity.io');
  headlessCmsStore.resetToSeed('demo-architect');
});

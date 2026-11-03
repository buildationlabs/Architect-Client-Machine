'use client';

import React, { useState } from 'react';
import type { ClientConfig, ClientContent, FaqItem } from '../config/schema';
import type {
  ContentTypeModel,
  CmsMetadataEnvelope,
  CmsProviderType,
} from '../cms/content-model';
import { persistCmsSnapshotToFirestore } from '../../lib/firebase';
import { CheckCircle2, Plus, Database, Code2, RotateCcw } from 'lucide-react';

export interface CmsStudioManagerProps {
  clientId: string;
  config: ClientConfig;
  initialContent: ClientContent;
  initialEnvelope: CmsMetadataEnvelope;
  contentModel: ContentTypeModel[];
}

export function CmsStudioManager({
  clientId,
  config,
  initialContent,
  initialEnvelope,
  contentModel,
}: CmsStudioManagerProps) {
  const [content, setContent] = useState<ClientContent>(initialContent);
  const [envelope, setEnvelope] = useState<CmsMetadataEnvelope>(initialEnvelope);
  const [activeTab, setActiveTab] = useState<
    'projects' | 'services' | 'about' | 'faqs' | 'schema'
  >('projects');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Project Editor Form State
  const [projTitle, setProjTitle] = useState('');
  const [projType, setProjType] = useState(
    config.enquiryForm.projectTypes[0]?.label ?? 'Listed Building & Heritage Refurbishment'
  );
  const [projLocation, setProjLocation] = useState('Hampstead, NW3');
  const [projBorough, setProjBorough] = useState('Camden');
  const [projSize, setProjSize] = useState('280 sqm GIA');
  const [projBudget, setProjBudget] = useState('£650,000 – £900,000');
  const [projImpact, setProjImpact] = useState('+48 sqm Living Space · EPC B · Conservation Approved');
  const [projPlate, setProjPlate] = useState<'canonbury' | 'belsize' | 'debeauvoir' | 'richmond'>('canonbury');
  const [projSummary, setProjSummary] = useState('');

  // Service Editor Form State
  const [srvTitle, setSrvTitle] = useState('');
  const [srvSummary, setSrvSummary] = useState('');
  const [srvTimeline, setSrvTimeline] = useState('8–12 weeks to planning');
  const [srvBudget, setSrvBudget] = useState('£300,000 – £1.2m+');

  // About Editor Form State
  const [aboutHeadline, setAboutHeadline] = useState(initialContent.about.headline);
  const [aboutLead, setAboutLead] = useState(initialContent.about.leadParagraph);

  // FAQ Editor Form State
  const [faqCategory, setFaqCategory] = useState<FaqItem['category']>('Planning & Conservation');
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  const callCmsApi = async (payload: Record<string, unknown>, successText: string) => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, ...payload }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        const nextContent = data.content as ClientContent;
        const nextEnvelope = data.cmsEnvelope as CmsMetadataEnvelope;
        setContent(nextContent);
        setEnvelope(nextEnvelope);
        const syncedToCloud = await persistCmsSnapshotToFirestore({
          clientId: clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect',
          provider: nextEnvelope.provider,
          projectCount: nextContent.projects.length,
          serviceCount: nextContent.services.length,
          faqCount: nextContent.faqs.length,
          aboutHeadline: nextContent.about.headline,
        });
        setStatusMessage(
          syncedToCloud
            ? `${successText} (Synced to Cloud Firestore /cmsContent/${clientId})`
            : successText
        );
      } else {
        setStatusMessage(`Error: ${data.error || 'CMS operation failed'}`);
      }
    } catch {
      setStatusMessage('Network error communicating with /api/cms');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProviderSwitch = async (provider: CmsProviderType) => {
    await callCmsApi(
      { action: 'switchProvider', provider },
      `Switched active Headless CMS adapter to ${provider === 'sanity.io' ? 'Sanity.io Content Lake (GROQ)' : 'Contentful Delivery API (CDA)'}.`
    );
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projSummary.trim()) {
      setStatusMessage('Please enter both a Project Title and an Editorial Summary.');
      return;
    }
    await callCmsApi(
      {
        action: 'upsertProject',
        project: {
          title: projTitle.trim(),
          type: projType,
          location: projLocation.trim(),
          borough: projBorough.trim(),
          size: projSize.trim(),
          budgetBand: projBudget.trim(),
          quantifiedImpact: projImpact.trim(),
          summary: projSummary.trim(),
          heroImage: {
            url: `/plates/${projPlate}.svg`,
            alt: `${projTitle.trim()} architectural plate`,
            caption: `${projTitle.trim()} · ${projLocation.trim()}`,
            aspectRatio: '16:9',
            architecturalPlateSvg: projPlate,
          },
        },
      },
      `Published project "${projTitle.trim()}" to ${envelope.provider} — live immediately on / and /projects.`
    );
    setProjTitle('');
    setProjSummary('');
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvTitle.trim() || !srvSummary.trim()) {
      setStatusMessage('Please provide both a Service Title and Summary.');
      return;
    }
    await callCmsApi(
      {
        action: 'upsertService',
        service: {
          title: srvTitle.trim(),
          summary: srvSummary.trim(),
          typicalTimeline: srvTimeline.trim(),
          typicalBudget: srvBudget.trim(),
        },
      },
      `Published service "${srvTitle.trim()}" to ${envelope.provider} — live immediately on / and /services.`
    );
    setSrvTitle('');
    setSrvSummary('');
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    await callCmsApi(
      {
        action: 'updateAbout',
        headline: aboutHeadline,
        leadParagraph: aboutLead,
      },
      `Updated practice About singleton in ${envelope.provider} — live immediately on /about.`
    );
  };

  const handleCreateFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQuestion.trim() || !faqAnswer.trim()) {
      setStatusMessage('Please enter both a Question and Answer.');
      return;
    }
    await callCmsApi(
      {
        action: 'upsertFaq',
        faq: {
          category: faqCategory,
          question: faqQuestion.trim(),
          answer: faqAnswer.trim(),
        },
      },
      `Published FAQ item to ${envelope.provider} — live immediately on / and /faq.`
    );
    setFaqQuestion('');
    setFaqAnswer('');
  };

  return (
    <div className="space-y-10">
      {/* Adapter Selector & Sync Envelope Bar */}
      <div
        className="border bg-white p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        style={{ borderColor: config.brand.colors.border }}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#57554F]">
            <Database className="w-3.5 h-3.5 text-[#9E3B24]" />
            <span>
              Active Headless CMS Adapter: <strong className="text-[#141413]">{envelope.provider}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>Space/Project: {envelope.spaceOrProjectId}</span>
            <span aria-hidden="true">·</span>
            <span>Rev: {envelope.revisionId}</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#141413]">
            Architectural Content Lake &amp; Schema Studio
          </h2>
          <p className="text-xs text-[#57554F]">
            All public pages (<code className="font-mono">/</code>, <code className="font-mono">/projects</code>,{' '}
            <code className="font-mono">/services</code>, <code className="font-mono">/about</code>,{' '}
            <code className="font-mono">/faq</code>) fetch normalised canonical records through this adapter layer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center border p-1 bg-[#FAF9F5]" style={{ borderColor: config.brand.colors.border }} role="group" aria-label="Select Headless CMS Provider">
            <button
              type="button"
              onClick={() => handleProviderSwitch('sanity.io')}
              className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                envelope.provider === 'sanity.io'
                  ? 'bg-[#141413] text-white'
                  : 'text-[#57554F] hover:text-[#141413]'
              }`}
            >
              Sanity.io (GROQ)
            </button>
            <button
              type="button"
              onClick={() => handleProviderSwitch('contentful')}
              className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                envelope.provider === 'contentful'
                  ? 'bg-[#141413] text-white'
                  : 'text-[#57554F] hover:text-[#141413]'
              }`}
            >
              Contentful (CDA / GraphQL)
            </button>
          </div>

          <button
            type="button"
            onClick={() => callCmsApi({ action: 'reset' }, 'Reset CMS dataset to canonical seed fixtures.')}
            className="px-3 py-2 text-xs font-medium border hover:bg-[#F2EFE9] flex items-center gap-1.5 whitespace-nowrap shrink-0"
            style={{ borderColor: config.brand.colors.border }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Seed</span>
          </button>
        </div>
      </div>

      {/* Live Feedback Banner */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="p-4 border bg-white flex items-center justify-between gap-4 text-xs text-[#141413]"
          style={{ borderColor: config.brand.colors.accent }}
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#9E3B24] shrink-0" />
            <span className="font-medium">{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-[#57554F] hover:text-[#141413]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Content Type Navigation Tabs */}
      <div
        className="flex flex-wrap items-center gap-2 border-b pb-4"
        style={{ borderColor: config.brand.colors.border }}
        role="tablist"
        aria-label="CMS Content Models"
      >
        {[
          { id: 'projects', label: `Projects (${content.projects.length})` },
          { id: 'services', label: `Services (${content.services.length})` },
          { id: 'about', label: 'Studio & About Singleton' },
          { id: 'faqs', label: `FAQs (${content.faqs.length})` },
          { id: 'schema', label: 'Content Model & GROQ / GraphQL Spec' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#141413] text-white border-[#141413]'
                  : 'bg-white text-[#57554F] hover:text-[#141413] border-[#E2DDD4]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ARCHITECTURAL PROJECTS */}
      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Publish New Project Form */}
          <form
            onSubmit={handleCreateProject}
            className="lg:col-span-5 border bg-white p-6 space-y-5"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="space-y-1 border-b pb-4" style={{ borderColor: config.brand.colors.border }}>
              <p className="text-xs font-mono text-[#9E3B24]">ContentType: architecturalProject</p>
              <h3 className="font-serif text-xl font-semibold text-[#141413]">
                Publish New Portfolio Commission
              </h3>
            </div>

            <div>
              <label htmlFor="cms-proj-title" className="block text-xs font-semibold mb-1.5">
                Project Title
              </label>
              <input
                id="cms-proj-title"
                type="text"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="e.g. Highgate Georgian Orangery"
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cms-proj-type" className="block text-xs font-semibold mb-1.5">
                  Commission Typology
                </label>
                <input
                  id="cms-proj-type"
                  type="text"
                  value={projType}
                  onChange={(e) => setProjType(e.target.value)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                />
              </div>
              <div>
                <label htmlFor="cms-proj-plate" className="block text-xs font-semibold mb-1.5">
                  Architectural Drawing Plate
                </label>
                <select
                  id="cms-proj-plate"
                  value={projPlate}
                  onChange={(e) => setProjPlate(e.target.value as typeof projPlate)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                >
                  <option value="canonbury">Canonbury Regency &amp; Stone</option>
                  <option value="belsize">Belsize Timber Diagrid</option>
                  <option value="debeauvoir">De Beauvoir Sawtooth Mews</option>
                  <option value="richmond">Richmond Slate Mansard &amp; Colonnade</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cms-proj-loc" className="block text-xs font-semibold mb-1.5">
                  Location &amp; Postcode
                </label>
                <input
                  id="cms-proj-loc"
                  type="text"
                  value={projLocation}
                  onChange={(e) => setProjLocation(e.target.value)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                />
              </div>
              <div>
                <label htmlFor="cms-proj-borough" className="block text-xs font-semibold mb-1.5">
                  London Borough
                </label>
                <input
                  id="cms-proj-borough"
                  type="text"
                  value={projBorough}
                  onChange={(e) => setProjBorough(e.target.value)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cms-proj-size" className="block text-xs font-semibold mb-1.5">
                  Floor Area (GIA)
                </label>
                <input
                  id="cms-proj-size"
                  type="text"
                  value={projSize}
                  onChange={(e) => setProjSize(e.target.value)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                />
              </div>
              <div>
                <label htmlFor="cms-proj-budget" className="block text-xs font-semibold mb-1.5">
                  Construction Budget Band
                </label>
                <input
                  id="cms-proj-budget"
                  type="text"
                  value={projBudget}
                  onChange={(e) => setProjBudget(e.target.value)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="cms-proj-impact" className="block text-xs font-semibold mb-1.5">
                Quantified Outcome Metric
              </label>
              <input
                id="cms-proj-impact"
                type="text"
                value={projImpact}
                onChange={(e) => setProjImpact(e.target.value)}
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <div>
              <label htmlFor="cms-proj-summary" className="block text-xs font-semibold mb-1.5">
                Editorial Summary
              </label>
              <textarea
                id="cms-proj-summary"
                rows={3}
                value={projSummary}
                onChange={(e) => setProjSummary(e.target.value)}
                placeholder="1–2 sentence architectural monograph summary..."
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-2.5 px-4 text-xs font-medium text-white flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: config.brand.colors.accent }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish Project to Headless CMS</span>
            </button>
          </form>

          {/* Existing CMS Projects List */}
          <div className="lg:col-span-7 space-y-4">
            {content.projects.map((proj) => (
              <div
                key={proj.id}
                className="border bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                style={{ borderColor: config.brand.colors.border }}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#57554F]">
                    <span>{proj.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{proj.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{proj.size}</span>
                  </div>
                  <h4 className="font-serif text-xl font-semibold text-[#141413]">
                    {proj.title}
                  </h4>
                  <p className="text-xs text-[#57554F] line-clamp-2">{proj.summary}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      callCmsApi(
                        {
                          action: 'toggleProjectFlags',
                          projectId: proj.id,
                          published: !proj.published,
                        },
                        `Updated published status for "${proj.title}".`
                      )
                    }
                    className={`px-3 py-1.5 text-xs font-medium border whitespace-nowrap shrink-0 ${
                      proj.published
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-white text-[#57554F] border-[#E2DDD4]'
                    }`}
                  >
                    {proj.published ? 'Published' : 'Draft (Hidden)'}
                  </button>
                  <a
                    href={`/projects/${proj.slug}?client=${clientId}`}
                    className="px-3 py-1.5 text-xs font-medium border hover:bg-[#FAF9F5] whitespace-nowrap shrink-0"
                    style={{ borderColor: config.brand.colors.border }}
                  >
                    View Page →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ARCHITECTURAL SERVICES */}
      {activeTab === 'services' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleCreateService}
            className="lg:col-span-5 border bg-white p-6 space-y-5"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="space-y-1 border-b pb-4" style={{ borderColor: config.brand.colors.border }}>
              <p className="text-xs font-mono text-[#9E3B24]">ContentType: architecturalService</p>
              <h3 className="font-serif text-xl font-semibold text-[#141413]">
                Add Architectural Service Scope
              </h3>
            </div>

            <div>
              <label htmlFor="cms-srv-title" className="block text-xs font-semibold mb-1.5">
                Service Title
              </label>
              <input
                id="cms-srv-title"
                type="text"
                value={srvTitle}
                onChange={(e) => setSrvTitle(e.target.value)}
                placeholder="e.g. Passivhaus & EnerPHit Deep Retrofit"
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <div>
              <label htmlFor="cms-srv-summary" className="block text-xs font-semibold mb-1.5">
                Service Scope Summary
              </label>
              <textarea
                id="cms-srv-summary"
                rows={3}
                value={srvSummary}
                onChange={(e) => setSrvSummary(e.target.value)}
                placeholder="Describe the architectural deliverables and client value..."
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cms-srv-timeline" className="block text-xs font-semibold mb-1.5">
                  Typical Timeline
                </label>
                <input
                  id="cms-srv-timeline"
                  type="text"
                  value={srvTimeline}
                  onChange={(e) => setSrvTimeline(e.target.value)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                />
              </div>
              <div>
                <label htmlFor="cms-srv-budget" className="block text-xs font-semibold mb-1.5">
                  Guide Budget Range
                </label>
                <input
                  id="cms-srv-budget"
                  type="text"
                  value={srvBudget}
                  onChange={(e) => setSrvBudget(e.target.value)}
                  className="w-full border px-3 py-2 text-xs bg-white"
                  style={{ borderColor: config.brand.colors.border }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-2.5 px-4 text-xs font-medium text-white flex items-center justify-center gap-2 hover:opacity-90"
              style={{ backgroundColor: config.brand.colors.accent }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish Service to Headless CMS</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {content.services.map((srv) => (
              <div
                key={srv.id}
                className="border bg-white p-5 space-y-2"
                style={{ borderColor: config.brand.colors.border }}
              >
                <div className="flex items-center justify-between text-xs font-mono text-[#57554F]">
                  <span>
                    Service {srv.number} · {srv.slug}
                  </span>
                  <span>{srv.typicalBudget}</span>
                </div>
                <h4 className="font-serif text-xl font-semibold text-[#141413]">
                  {srv.title}
                </h4>
                <p className="text-xs text-[#57554F] leading-relaxed">{srv.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: STUDIO ABOUT SINGLETON */}
      {activeTab === 'about' && (
        <form
          onSubmit={handleSaveAbout}
          className="border bg-white p-6 md:p-8 space-y-6 max-w-3xl"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="space-y-1 border-b pb-4" style={{ borderColor: config.brand.colors.border }}>
            <p className="text-xs font-mono text-[#9E3B24]">ContentType: practiceAbout (Singleton)</p>
            <h3 className="font-serif text-2xl font-semibold text-[#141413]">
              Edit Studio Manifesto &amp; Lead Narrative
            </h3>
          </div>

          <div>
            <label htmlFor="cms-about-headline" className="block text-xs font-semibold mb-1.5">
              Studio Manifesto Headline (H1 on /about)
            </label>
            <input
              id="cms-about-headline"
              type="text"
              value={aboutHeadline}
              onChange={(e) => setAboutHeadline(e.target.value)}
              className="w-full border px-3.5 py-2.5 text-sm bg-white"
              style={{ borderColor: config.brand.colors.border }}
            />
          </div>

          <div>
            <label htmlFor="cms-about-lead" className="block text-xs font-semibold mb-1.5">
              Lead Introduction Paragraph
            </label>
            <textarea
              id="cms-about-lead"
              rows={4}
              value={aboutLead}
              onChange={(e) => setAboutLead(e.target.value)}
              className="w-full border px-3.5 py-2.5 text-sm bg-white"
              style={{ borderColor: config.brand.colors.border }}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <a
              href={`/about?client=${clientId}`}
              className="text-xs font-medium underline underline-offset-4"
            >
              Inspect Live Studio Page (/about) →
            </a>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 text-xs font-medium text-white hover:opacity-90"
              style={{ backgroundColor: config.brand.colors.accent }}
            >
              Save &amp; Publish Studio Profile
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: FAQs */}
      {activeTab === 'faqs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleCreateFaq}
            className="lg:col-span-5 border bg-white p-6 space-y-5"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="space-y-1 border-b pb-4" style={{ borderColor: config.brand.colors.border }}>
              <p className="text-xs font-mono text-[#9E3B24]">ContentType: faqItem</p>
              <h3 className="font-serif text-xl font-semibold text-[#141413]">
                Add Objection-Handling FAQ Entry
              </h3>
            </div>

            <div>
              <label htmlFor="cms-faq-cat" className="block text-xs font-semibold mb-1.5">
                Topic Category
              </label>
              <select
                id="cms-faq-cat"
                value={faqCategory}
                onChange={(e) => setFaqCategory(e.target.value as FaqItem['category'])}
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              >
                <option value="Fees & Budget">Fees &amp; Budget</option>
                <option value="Planning & Conservation">Planning &amp; Conservation</option>
                <option value="Timelines & Process">Timelines &amp; Process</option>
                <option value="Working Together">Working Together</option>
              </select>
            </div>

            <div>
              <label htmlFor="cms-faq-q" className="block text-xs font-semibold mb-1.5">
                Client Question
              </label>
              <input
                id="cms-faq-q"
                type="text"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                placeholder="e.g. Do you coordinate structural engineers and party wall surveyors?"
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <div>
              <label htmlFor="cms-faq-a" className="block text-xs font-semibold mb-1.5">
                Authoritative Answer
              </label>
              <textarea
                id="cms-faq-a"
                rows={4}
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                placeholder="Write a transparent answer..."
                className="w-full border px-3 py-2 text-xs bg-white"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-2.5 px-4 text-xs font-medium text-white flex items-center justify-center gap-2 hover:opacity-90"
              style={{ backgroundColor: config.brand.colors.accent }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish FAQ to Headless CMS</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {content.faqs.map((f) => (
              <div
                key={f.id}
                className="border bg-white p-5 space-y-1.5"
                style={{ borderColor: config.brand.colors.border }}
              >
                <p className="text-xs font-mono text-[#9E3B24]">{f.category}</p>
                <h4 className="font-serif text-lg font-semibold text-[#141413]">
                  {f.question}
                </h4>
                <p className="text-xs text-[#57554F] leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CONTENT MODEL & QUERY EXPLORER */}
      {activeTab === 'schema' && (
        <div className="space-y-8">
          {contentModel.map((model) => (
            <div
              key={model.id}
              className="border bg-white p-6 md:p-8 space-y-6"
              style={{ borderColor: config.brand.colors.border }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b pb-4" style={{ borderColor: config.brand.colors.border }}>
                <div>
                  <p className="text-xs font-mono text-[#9E3B24]">
                    ContentType ID: {model.id}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#141413]">
                    {model.title}
                  </h3>
                  <p className="text-xs text-[#57554F] mt-1">{model.description}</p>
                </div>
                <p className="text-xs font-mono text-[#57554F]">
                  Rendered on: {model.usedOnPages.join(', ')}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b bg-[#FAF9F5] text-[#57554F]" style={{ borderColor: config.brand.colors.border }}>
                      <th className="py-2.5 px-3 font-semibold">Field Key</th>
                      <th className="py-2.5 px-3 font-semibold">Sanity.io Type</th>
                      <th className="py-2.5 px-3 font-semibold">Contentful Type</th>
                      <th className="py-2.5 px-3 font-semibold">Validation</th>
                      <th className="py-2.5 px-3 font-semibold">Architectural Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: config.brand.colors.border }}>
                    {model.fields.map((field) => (
                      <tr key={field.name}>
                        <td className="py-2.5 px-3 font-mono font-semibold text-[#141413]">
                          {field.name}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#57554F]">
                          {field.sanityType}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#57554F]">
                          {field.contentfulType}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[#9E3B24]">
                          {field.validationRule}
                        </td>
                        <td className="py-2.5 px-3 text-[#57554F]">{field.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <p className="text-xs font-semibold flex items-center gap-1.5 text-[#141413]">
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Sanity.io GROQ Query</span>
                  </p>
                  <pre className="p-4 bg-[#141413] text-[#FAF9F5] text-[11px] font-mono overflow-x-auto leading-relaxed">
                    {model.groqQuerySnippet}
                  </pre>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold flex items-center gap-1.5 text-[#141413]">
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Contentful GraphQL Query</span>
                  </p>
                  <pre className="p-4 bg-[#141413] text-[#FAF9F5] text-[11px] font-mono overflow-x-auto leading-relaxed">
                    {model.contentfulGraphQlSnippet}
                  </pre>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

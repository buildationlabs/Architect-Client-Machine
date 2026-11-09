'use client';

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  signInWithGooglePopup,
  signOutFirebaseUser,
  persistLeadToFirestore,
  subscribeToFirestoreLeads,
  type FirestoreErrorInfo,
} from '../../lib/firebase';
import type { ClientConfig } from '../config/schema';
import type { ScoredLeadRecord } from '../integrations/core/schemas';
import { generateLeadAutomationSuite } from '../functions/automations';
import { DownloadLeadReportButton } from './download-lead-report-button';
import { LeadCrmStatusBadges } from './admin-enquiries-and-velocity';
import {
  ShieldCheck,
  LogIn,
  LogOut,
  CloudUpload,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Mail,
  SlidersHorizontal,
} from 'lucide-react';

interface FirebaseCrmPanelProps {
  clientId: 'demo-architect' | 'demo-loft';
  config: ClientConfig;
  pipelineStages: string[];
  initialLeads: ScoredLeadRecord[];
  borderColor: string;
  accentColor: string;
}

export function FirebaseCrmPanel({
  clientId,
  config,
  pipelineStages,
  initialLeads,
  borderColor,
  accentColor,
}: FirebaseCrmPanelProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [localLeads, setLocalLeads] = useState<
    Array<ScoredLeadRecord & { ownerNotes?: string }>
  >(initialLeads);
  const [firestoreLeads, setFirestoreLeads] = useState<
    Array<ScoredLeadRecord & { ownerNotes?: string }>
  >([]);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(
    initialLeads[0]?.id ?? null
  );
  const [overrideReasonDraft, setOverrideReasonDraft] = useState<string>('');

  // 1. Listen to Firebase Auth state before attaching Firestore listeners
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);
    });
    return () => unsubscribeAuth();
  }, []);

  // 2. Attach real-time Firestore listener ONLY when Auth is ready and user is signed in
  useEffect(() => {
    if (!isAuthReady || !currentUser) {
      return;
    }

    const unsubscribeLeads = subscribeToFirestoreLeads(
      clientId,
      (records) => {
        setFirestoreLeads(records);
      },
      (errInfo: FirestoreErrorInfo) => {
        setErrorBanner(
          `Firestore read restricted (${errInfo.operationType} on /${errInfo.path}): ${errInfo.error}`
        );
      }
    );

    return () => unsubscribeLeads();
  }, [isAuthReady, currentUser, clientId]);

  async function handleGoogleLogin() {
    setAuthBusy(true);
    setErrorBanner(null);
    try {
      const profile = await signInWithGooglePopup(clientId);
      if (profile) {
        setSyncStatus(
          `Signed in as ${profile.displayName || profile.email} (${profile.role.toUpperCase()})`
        );
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? `Google Sign-In notice: ${err.message}`
          : 'Google Sign-In was cancelled or blocked by popup settings.'
      );
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthBusy(true);
    try {
      await signOutFirebaseUser();
      setSyncStatus('Signed out of Firebase Auth.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSyncPipelineLeadsToFirestore() {
    setErrorBanner(null);
    setSyncStatus('Syncing studio pipeline leads to Cloud Firestore...');
    let successCount = 0;
    for (const lead of localLeads) {
      const ok = await persistLeadToFirestore(lead, lead.ownerNotes);
      if (ok) successCount++;
    }
    setSyncStatus(
      `Synced ${successCount} of ${localLeads.length} leads to Cloud Firestore (/leads collection).`
    );
  }

  async function handleStageUpdate(
    lead: ScoredLeadRecord & { ownerNotes?: string },
    newStage: string
  ) {
    setErrorBanner(null);
    const actor = currentUser?.email || 'Principal Architect';

    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          status: newStage,
          actor,
        }),
      });
      const data = await res.json();
      const updatedRecord: ScoredLeadRecord =
        data.ok && data.lead
          ? data.lead
          : {
              ...lead,
              status: newStage,
              updatedAt: new Date().toISOString(),
            };

      setLocalLeads((prev) =>
        prev.map((item) =>
          item.id === lead.id
            ? { ...updatedRecord, ownerNotes: lead.ownerNotes }
            : item
        )
      );

      const ok = await persistLeadToFirestore(updatedRecord, lead.ownerNotes);
      setSyncStatus(
        ok
          ? `Updated ${lead.submission?.name || lead.id} stage to "${newStage}" (Server + Cloud Firestore).`
          : `Updated ${lead.submission?.name || lead.id} stage to "${newStage}" in Studio Pipeline.`
      );
    } catch {
      setErrorBanner('Failed to update lead stage.');
    }
  }

  async function handleSaveNote(lead: ScoredLeadRecord & { ownerNotes?: string }) {
    setErrorBanner(null);
    const actor = currentUser?.email || 'Principal Architect';

    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          note: noteDraft,
          actor,
        }),
      });
      const data = await res.json();
      const updatedRecord: ScoredLeadRecord =
        data.ok && data.lead ? data.lead : lead;

      setLocalLeads((prev) =>
        prev.map((item) =>
          item.id === lead.id
            ? { ...updatedRecord, ownerNotes: noteDraft }
            : item
        )
      );

      const ok = await persistLeadToFirestore(updatedRecord, noteDraft);
      setSyncStatus(
        ok
          ? `Saved principal note for ${lead.submission?.name || lead.id} in Server + Cloud Firestore.`
          : `Saved principal note for ${lead.submission?.name || lead.id} in Studio Pipeline.`
      );
      setEditingLeadId(null);
    } catch {
      setErrorBanner('Failed to save principal note.');
    }
  }

  async function handleQualificationOverride(
    lead: ScoredLeadRecord & { ownerNotes?: string },
    targetQualified: boolean
  ) {
    if (overrideReasonDraft.trim().length < 4) {
      setErrorBanner(
        'PRD §6.5 Audit Rule: Please enter a mandatory reason (at least 4 characters) before overriding qualification.'
      );
      return;
    }

    setErrorBanner(null);
    const actor = currentUser?.email || 'Senior Principal';

    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          actor,
          overrideQualification: {
            qualified: targetQualified,
            reason: overrideReasonDraft.trim(),
            overriddenBy: actor,
          },
        }),
      });
      const data = await res.json();
      if (data.ok && data.lead) {
        const updatedRecord = data.lead as ScoredLeadRecord;
        setLocalLeads((prev) =>
          prev.map((item) =>
            item.id === lead.id
              ? { ...updatedRecord, ownerNotes: lead.ownerNotes }
              : item
          )
        );
        await persistLeadToFirestore(updatedRecord, lead.ownerNotes);
        setOverrideReasonDraft('');
        setSyncStatus(
          `Qualification override recorded in audit log for ${
            lead.submission?.name || lead.id
          } (${targetQualified ? 'Marked Qualified' : 'Excluded'}).`
        );
      }
    } catch {
      setErrorBanner('Failed to apply qualification override.');
    }
  }

  async function handleLeadQuickAction(
    lead: ScoredLeadRecord & { ownerNotes?: string },
    action: string
  ) {
    if (!action) return;
    setErrorBanner(null);
    const actor = currentUser?.email || 'Principal Architect';
    const clientName = lead.submission?.name || lead.id;
    const clientEmail = lead.submission?.email || 'client';

    let nextStage: string | undefined;
    let sendFollowUpEmail = false;
    let noteText = '';
    let statusBanner = '';

    switch (action) {
      case 'mark-contacted':
        nextStage = 'contacted';
        noteText = `Quick Action: Marked ${clientName} as Contacted.`;
        statusBanner = `Marked "${clientName}" as Contacted (Server + Cloud Firestore).`;
        break;
      case 'send-followup-email':
        sendFollowUpEmail = true;
        if (lead.status === 'new') {
          nextStage = 'contacted';
        }
        noteText = `Quick Action: Dispatched follow-up email to ${clientEmail}.`;
        statusBanner = `Follow-up email dispatched to ${clientName} (${clientEmail}).`;
        break;
      case 'book-consultation':
        nextStage = 'consultation';
        noteText = `Quick Action: Moved ${clientName} to Consultation Booked.`;
        statusBanner = `Updated "${clientName}" to Consultation stage.`;
        break;
      case 'send-proposal':
        nextStage = 'proposal';
        noteText = `Quick Action: Moved ${clientName} to RIBA Fee Proposal stage.`;
        statusBanner = `Updated "${clientName}" to Proposal stage.`;
        break;
      case 'archive-not-a-fit':
        nextStage = 'not-a-fit';
        noteText = `Quick Action: Archived ${clientName} as Not a Fit.`;
        statusBanner = `Archived "${clientName}" (Not a Fit).`;
        break;
      default:
        return;
    }

    try {
      const res = await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          status: nextStage,
          note: noteText,
          sendFollowUpEmail,
          actor,
        }),
      });
      const data = await res.json();
      const updatedRecord: ScoredLeadRecord =
        data.ok && data.lead
          ? data.lead
          : {
              ...lead,
              status: nextStage ?? lead.status,
              updatedAt: new Date().toISOString(),
            };

      setLocalLeads((prev) =>
        prev.map((item) =>
          item.id === lead.id
            ? { ...updatedRecord, ownerNotes: lead.ownerNotes }
            : item
        )
      );

      await persistLeadToFirestore(updatedRecord, lead.ownerNotes);
      setSyncStatus(statusBanner);
    } catch {
      setErrorBanner('Failed to execute lead quick action.');
    }
  }

  const displayedLeads =
    firestoreLeads.length > 0 ? firestoreLeads : localLeads;

  return (
    <div
      className="border bg-white p-6 md:p-8 space-y-6"
      style={{ borderColor }}
    >
      {/* Top Bar: Firebase Auth & Cloud Firestore Status */}
      <div
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b pb-6"
        style={{ borderColor }}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#9E3B24]">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Phase 2–4 Cloud CRM · Firebase Auth &amp; Cloud Firestore (/leads, /partialLeads, /chatSessions, /cmsContent)
            </span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#141413]">
            Practice Principal Authentication &amp; Live Cloud Lead Ledger
          </h2>
          <p className="text-xs text-[#57554F]">
            Public visitors can submit validated leads to Cloud Firestore. Reading PII lead records, inspecting automated Resend email templates, and overriding qualification scores are logged to the audit timeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <DownloadLeadReportButton
            leads={displayedLeads}
            clientId={clientId}
            accentColor="#141413"
            label="Export Lead Database (CSV)"
            testId="crm-export-csv-btn"
          />

          <button
            type="button"
            onClick={handleSyncPipelineLeadsToFirestore}
            className="px-4 py-2.5 text-xs font-medium border bg-[#FAF9F5] hover:bg-[#F2EFE9] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            style={{ borderColor }}
          >
            <CloudUpload className="w-3.5 h-3.5 text-[#9E3B24]" />
            <span>Sync Pipeline Leads to Firestore</span>
          </button>

          {currentUser ? (
            <div className="flex items-center gap-3">
              <div
                className="px-3 py-2 border bg-[#FAF9F5] text-xs flex items-center gap-2"
                style={{ borderColor }}
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span className="font-mono text-[#141413]">
                  {currentUser.email || currentUser.displayName}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="px-4 py-2.5 text-xs font-medium border hover:bg-[#F2EFE9] flex items-center gap-1.5"
                style={{ borderColor }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={authBusy}
              className="px-5 py-2.5 text-xs font-medium text-white flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>
                {authBusy
                  ? 'Connecting Google Auth...'
                  : 'Sign In with Google (Principal CRM)'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Status & Error Banners */}
      {syncStatus && (
        <div
          className="p-3.5 border bg-[#FAF9F5] text-xs flex items-center gap-2.5 text-[#141413]"
          style={{ borderColor }}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{syncStatus}</span>
        </div>
      )}

      {errorBanner && (
        <div className="p-3.5 border border-[#9E3B24] bg-[#FAF3F0] text-xs flex items-center gap-2.5 text-[#9E3B24]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Interactive Pipeline Stage, Notes & Dossier Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57554F]">
          <span>
            Showing <strong className="text-[#141413]">{displayedLeads.length}</strong>{' '}
            {firestoreLeads.length > 0
              ? 'live leads streamed from Cloud Firestore (/leads)'
              : 'pipeline leads (Click any lead row to inspect Score Breakdown, Audit Timeline & Speed-to-Lead Emails)'}
          </span>
          <span className="font-mono">
            Pipeline Stages: {pipelineStages.join(' → ')}
          </span>
        </div>

        <div className="border overflow-x-auto" style={{ borderColor }}>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="border-b bg-[#FAF9F5] text-[#57554F]"
                style={{ borderColor }}
              >
                <th className="py-3 px-4 font-semibold">Client &amp; Contact</th>
                <th className="py-3 px-4 font-semibold">Postcode &amp; Scope</th>
                <th className="py-3 px-4 font-semibold tabular-nums">Score</th>
                <th className="py-3 px-4 font-semibold">Pipeline Stage</th>
                <th className="py-3 px-4 font-semibold">Principal Notes</th>
                <th className="py-3 px-4 font-semibold">Quick Actions</th>
                <th className="py-3 px-4 font-semibold text-right">Dossier</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor }}>
              {displayedLeads.map((lead) => {
                const name =
                  lead.submission?.name ||
                  (lead as unknown as { fullName?: string }).fullName ||
                  'Client';
                const email =
                  lead.submission?.email ||
                  (lead as unknown as { email?: string }).email ||
                  '';
                const phone =
                  lead.submission?.phone ||
                  (lead as unknown as { phone?: string }).phone ||
                  '';
                const postcode =
                  lead.submission?.postcode ||
                  (lead as unknown as { postcode?: string }).postcode ||
                  '';
                const projectType =
                  lead.submission?.projectType ||
                  (lead as unknown as { projectType?: string }).projectType ||
                  '';
                const currentNotes =
                  (lead as { ownerNotes?: string }).ownerNotes || '';
                const isExpanded = expandedLeadId === lead.id;
                const automations = lead.submission
                  ? generateLeadAutomationSuite(lead, config)
                  : [];

                return (
                  <React.Fragment key={lead.id}>
                    <tr className="hover:bg-[#FAF9F5]">
                      <td className="py-3.5 px-4 align-top space-y-0.5">
                        <p className="font-semibold text-[#141413]">{name}</p>
                        <p className="font-mono text-[#57554F]">{email}</p>
                        <p className="font-mono text-[#57554F] tabular-nums">
                          {phone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top space-y-0.5 max-w-xs">
                        <p className="font-medium text-[#141413]">
                          {postcode.toUpperCase()} · {projectType}
                        </p>
                        <p className="text-[#57554F]">
                          {lead.qualificationReason}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 align-top font-mono tabular-nums">
                        <span className="font-semibold text-[#141413]">
                          {lead.score}/100
                        </span>
                        <span className="block text-[10px] text-[#57554F]">
                          {lead.qualified ? 'QUALIFIED' : 'EXCLUDED'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top space-y-2">
                        <LeadCrmStatusBadges
                          lead={lead}
                          testIdPrefix={`crm-status-badge-${lead.id}`}
                        />
                        <div>
                          <select
                            aria-label={`Pipeline stage for ${name}`}
                            value={lead.status}
                            onChange={(e) =>
                              void handleStageUpdate(lead, e.target.value)
                            }
                            className="border bg-white px-2.5 py-1.5 text-xs font-mono text-[#141413]"
                            style={{ borderColor }}
                          >
                            {pipelineStages.map((stage) => (
                              <option key={stage} value={stage}>
                                {stage}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        {editingLeadId === lead.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={noteDraft}
                              onChange={(e) => setNoteDraft(e.target.value)}
                              placeholder="Add principal feasibility note..."
                              className="border bg-white px-2.5 py-1 text-xs"
                              style={{ borderColor }}
                            />
                            <button
                              type="button"
                              onClick={() => void handleSaveNote(lead)}
                              className="px-2.5 py-1 bg-[#141413] text-white text-[11px] font-mono"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#57554F] italic">
                              {currentNotes || 'No principal notes yet'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingLeadId(lead.id);
                                setNoteDraft(currentNotes);
                              }}
                              className="text-[11px] font-mono underline underline-offset-4 text-[#141413]"
                            >
                              Edit Note
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <select
                          aria-label={`CRM quick actions for ${name}`}
                          data-testid={`crm-quick-actions-${lead.id}`}
                          value=""
                          onChange={(e) => {
                            const selected = e.target.value;
                            void handleLeadQuickAction(lead, selected);
                          }}
                          className="border bg-[#FAF9F5] hover:bg-[#F2EFE9] px-2.5 py-1.5 text-xs font-medium text-[#141413] cursor-pointer"
                          style={{ borderColor }}
                        >
                          <option value="" disabled>
                            Quick Actions...
                          </option>
                          <option value="mark-contacted">Mark as Contacted</option>
                          <option value="send-followup-email">Send Follow-up Email</option>
                          <option value="book-consultation">Book Consultation</option>
                          <option value="send-proposal">Move to Proposal</option>
                          <option value="archive-not-a-fit">Archive (Not a Fit)</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLeadId(isExpanded ? null : lead.id)
                          }
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#141413] underline underline-offset-4"
                        >
                          <span>{isExpanded ? 'Hide' : 'Inspect'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#FAF9F5]">
                        <td colSpan={7} className="p-5 space-y-6">
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Column 1: Score Signals Breakdown */}
                            <div
                              className="border bg-white p-4 space-y-3"
                              style={{ borderColor }}
                            >
                              <p className="font-mono text-[11px] uppercase tracking-wider text-[#9E3B24]">
                                Deterministic Score Breakdown ({lead.score}/100)
                              </p>
                              <div className="space-y-2">
                                {(lead.scoreBreakdown || []).map((sig) => (
                                  <div
                                    key={sig.key}
                                    className="flex items-start justify-between gap-2 border-b pb-1.5 last:border-b-0"
                                    style={{ borderColor }}
                                  >
                                    <div>
                                      <p className="font-medium text-[#141413]">
                                        {sig.label}
                                      </p>
                                      <p className="text-[11px] text-[#57554F]">
                                        {sig.detail}
                                      </p>
                                    </div>
                                    <span className="font-mono font-semibold text-[#141413] shrink-0">
                                      +{sig.awarded}/{sig.maxPossible}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Column 2: Audit Activity Log & Manual Qualification Override (PRD §6.5) */}
                            <div
                              className="border bg-white p-4 space-y-4"
                              style={{ borderColor }}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9E3B24]">
                                  <SlidersHorizontal className="w-3.5 h-3.5" />
                                  <span>
                                    PRD §6.5 · Manual Qualification Override
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#57554F]">
                                  Every manual override requires an explicit audit reason and is logged permanently in the lead timeline.
                                </p>
                                <div className="flex flex-col gap-2 pt-1">
                                  <input
                                    type="text"
                                    value={overrideReasonDraft}
                                    onChange={(e) =>
                                      setOverrideReasonDraft(e.target.value)
                                    }
                                    placeholder="Mandatory audit reason (e.g. Repeat client referral)..."
                                    className="border px-2.5 py-1.5 text-xs bg-[#FAF9F5]"
                                    style={{ borderColor }}
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleQualificationOverride(
                                          lead,
                                          !lead.qualified
                                        )
                                      }
                                      className="px-3 py-1.5 bg-[#141413] text-white font-mono text-[11px]"
                                    >
                                      Override to{' '}
                                      {lead.qualified
                                        ? 'EXCLUDED'
                                        : 'QUALIFIED'}
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <div
                                className="border-t pt-3 space-y-2"
                                style={{ borderColor }}
                              >
                                <p className="font-mono text-[11px] uppercase tracking-wider text-[#57554F]">
                                  Audit &amp; Activity Timeline (
                                  {(lead.activities || []).length})
                                </p>
                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                  {(lead.activities || []).map((act) => (
                                    <div
                                      key={act.id}
                                      className="text-[11px] border-l-2 border-[#9E3B24] pl-2.5 py-0.5"
                                    >
                                      <p className="text-[#141413]">
                                        {act.content}
                                      </p>
                                      <p className="font-mono text-[10px] text-[#57554F]">
                                        {act.actor} ·{' '}
                                        {act.timestamp.slice(0, 16).replace('T', ' ')}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Column 3: Phase 3 Speed-to-Lead Automations (PRD §6.4) */}
                            <div
                              className="border bg-white p-4 space-y-3"
                              style={{ borderColor }}
                            >
                              <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9E3B24]">
                                <Mail className="w-3.5 h-3.5" />
                                <span>
                                  PRD §6.4 · Speed-to-Lead Email Templates
                                </span>
                              </div>
                              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                                {automations.map((mail) => (
                                  <div
                                    key={mail.id}
                                    className="border p-2.5 bg-[#FAF9F5] space-y-1"
                                    style={{ borderColor }}
                                  >
                                    <div className="flex items-center justify-between font-mono text-[10px] text-[#9E3B24]">
                                      <span>{mail.triggerType}</span>
                                      <span>SLA: {mail.slaTargetSeconds}s</span>
                                    </div>
                                    <p className="font-semibold text-[#141413] text-[11px]">
                                      {mail.subject}
                                    </p>
                                    <p className="text-[11px] text-[#57554F] whitespace-pre-line line-clamp-3">
                                      {mail.bodyText}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

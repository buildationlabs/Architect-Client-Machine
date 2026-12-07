'use client';

import React, { useState, useEffect } from 'react';
import type { ClientConfig } from '../config/schema';
import type { ScoredLeadRecord } from '../integrations/core/schemas';
import {
  persistLeadToFirestore,
  persistPartialLeadToFirestore,
} from '../../lib/firebase';
import { ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export interface EnquiryFormProps {
  config: ClientConfig;
  compact?: boolean;
}

const STORAGE_KEY_PREFIX = 'acm_partial_enquiry_';

export function EnquiryForm({ config }: EnquiryFormProps) {
  const storageKey = `${STORAGE_KEY_PREFIX}${config.clientId}`;

  const [stepIndex, setStepIndex] = useState(0);
  const [projectType, setProjectType] = useState(
    config.enquiryForm.projectTypes[0]?.value ?? ''
  );
  const [description, setDescription] = useState('');
  const [extraNicheValue, setExtraNicheValue] = useState(
    config.enquiryForm.extraNicheField?.options[0]?.value ?? ''
  );
  const [postcode, setPostcode] = useState('');
  const [propertyType, setPropertyType] = useState(
    config.enquiryForm.propertyTypes[0]?.value ?? ''
  );
  const [planningStatus, setPlanningStatus] = useState(
    config.enquiryForm.planningStatuses[0]?.value ?? ''
  );
  const [budgetRange, setBudgetRange] = useState(
    config.enquiryForm.budgetRanges[2]?.value ??
      config.enquiryForm.budgetRanges[1]?.value ??
      ''
  );
  const [timeline, setTimeline] = useState(
    config.enquiryForm.timelines[1]?.value ?? ''
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactPreference, setContactPreference] = useState<'email' | 'phone' | 'whatsapp'>('email');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [partialSavedNotice, setPartialSavedNotice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState<ScoredLeadRecord | null>(null);
  const [firestorePersisted, setFirestorePersisted] = useState(false);

  // Restore saved partial form on mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.projectType) setProjectType(parsed.projectType);
          if (parsed.description) setDescription(parsed.description);
          if (parsed.postcode) setPostcode(parsed.postcode);
          if (parsed.propertyType) setPropertyType(parsed.propertyType);
          if (parsed.planningStatus) setPlanningStatus(parsed.planningStatus);
          if (parsed.budgetRange) setBudgetRange(parsed.budgetRange);
          if (parsed.timeline) setTimeline(parsed.timeline);
        }
      } catch {
        // Ignore storage errors
      }
    });
  }, [storageKey]);

  const validateCurrentStep = (): boolean => {
    setErrorMessage(null);
    if (stepIndex === 0) {
      if (!projectType) {
        setErrorMessage('Please choose the type of project you are planning.');
        return false;
      }
      if (description.trim().length < 10) {
        setErrorMessage(
          'Please write a brief summary of your project goals (at least 10 characters). Tip: 20+ words helps us prepare a more tailored feasibility note.'
        );
        return false;
      }
      return true;
    }
    if (stepIndex === 1) {
      if (postcode.trim().length < 2) {
        setErrorMessage('Please enter the property postcode or London area (e.g. N1 2AB or SW6).');
        return false;
      }
      return true;
    }
    if (stepIndex === 2) {
      if (!budgetRange || !timeline) {
        setErrorMessage('Please select both an approximate budget band and your target timeline.');
        return false;
      }
      return true;
    }
    if (stepIndex === 3) {
      if (name.trim().length < 2) {
        setErrorMessage('Please enter your full name.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setErrorMessage('Please enter a valid email address.');
        return false;
      }
      if (phone.trim().length < 7) {
        setErrorMessage('Please enter a valid UK telephone number (e.g. 07700 900123 or 020 7946 0812).');
        return false;
      }
      if (!consent) {
        setErrorMessage('Please tick the consent box so we can send your feasibility response.');
        return false;
      }
      return true;
    }
    return true;
  };

  const handleNextStep = async () => {
    if (!validateCurrentStep()) return;

    const nextIdx = Math.min(stepIndex + 1, config.enquiryForm.steps.length - 1);
    setStepIndex(nextIdx);

    // Save partial lead locally, on server, and in Cloud Firestore after Step 2 (PRD Section 5.2)
    try {
      const partialPayload = {
        clientId: config.clientId,
        projectType,
        description,
        postcode,
        propertyType,
        planningStatus,
        budgetRange,
        timeline,
      };
      window.localStorage.setItem(storageKey, JSON.stringify(partialPayload));

      if (stepIndex === 1) {
        setPartialSavedNotice(true);
        fetch('/api/enquiries/partial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(partialPayload),
        }).catch(() => {});

        void persistPartialLeadToFirestore({
          draftId: `draft-${config.clientId}-${postcode.replace(/\s+/g, '').toLowerCase()}`,
          clientId: config.clientId === 'demo-loft' ? 'demo-loft' : 'demo-architect',
          projectType,
          propertyType,
          postcode,
          planningStatus,
          budgetBand: budgetRange,
          timeline,
        });
      }
    } catch {
      // Fail soft
    }
  };

  const handlePrevStep = () => {
    setErrorMessage(null);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: config.clientId,
          projectType,
          description,
          extraNicheValue: config.enquiryForm.extraNicheField ? extraNicheValue : undefined,
          postcode,
          propertyType,
          planningStatus,
          budgetRange,
          timeline,
          name,
          email,
          phone,
          companyName: companyName.trim() || undefined,
          contactPreference,
          consent,
          honeypot,
          turnstileToken: 'pass-demo-token',
          landingPage: typeof window !== 'undefined' ? window.location.pathname : '/contact',
          referrer: typeof document !== 'undefined' ? document.referrer : '',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || 'Please check your form details and try again.');
        setIsSubmitting(false);
        return;
      }

      window.localStorage.removeItem(storageKey);
      const scoredLead = data.lead as ScoredLeadRecord;
      const savedInCloud = await persistLeadToFirestore(scoredLead);
      setFirestorePersisted(savedInCloud);
      setSubmittedLead(scoredLead);
    } catch {
      setErrorMessage('Network error submitting your enquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const wordCount = description.trim() ? description.trim().split(/\s+/).length : 0;

  if (submittedLead) {
    const geoEnrich = submittedLead.enrichments.find((e) => e.provider === 'geo.postcodesio');
    const heritageEnrich = submittedLead.enrichments.find(
      (e) => e.provider === 'planning.constraints'
    );
    const epcEnrich = submittedLead.enrichments.find((e) => e.provider === 'property.epc');

    return (
      <div
        className="border p-8 md:p-10 space-y-8 bg-white"
        style={{ borderColor: config.brand.colors.border }}
        aria-live="polite"
      >
        <div className="space-y-3 border-b pb-6" style={{ borderColor: config.brand.colors.border }}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-[#141413]">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#5F7547] shrink-0" />
              <span>Enquiry Received · Reference {submittedLead.id.toUpperCase()}</span>
            </div>
            <span className="font-mono text-xs text-[#57554F]">
              {firestorePersisted
                ? 'Persisted to Cloud Firestore (/leads)'
                : 'Persisted to Studio CRM Pipeline'}
            </span>
          </div>
          <h3 className="font-serif text-3xl font-semibold tracking-tight">
            Thank you, {submittedLead.submission.name}. Your brief is with our Senior Principal.
          </h3>
          <p className="text-sm text-[#57554F] leading-relaxed">
            An automated confirmation and initial site dossier have been dispatched to{' '}
            <strong className="text-[#141413] font-medium">{submittedLead.submission.email}</strong>.
            Expect a personal response within{' '}
            <strong className="text-[#141413] font-medium">
              {config.contact.expectedReplyMinutes} minutes
            </strong>{' '}
            during studio hours ({config.contact.openingHours}).
          </p>
        </div>

        {/* Site Insights Card (PRD Section 19.4 — Indicative with source and fetch date) */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-sm font-semibold tracking-tight text-[#141413]">
              Automated Site &amp; Planning Intelligence ({submittedLead.submission.postcode.toUpperCase()})
            </h4>
            <span className="text-xs text-[#57554F] font-mono tabular-nums">
              Indicative · Fetched {submittedLead.createdAt.slice(0, 10)}
            </span>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 border bg-[#FAF9F5]"
            style={{ borderColor: config.brand.colors.border }}
          >
            <div className="space-y-1">
              <p className="text-xs text-[#57554F]">Local Authority &amp; Ward</p>
              <p className="text-sm font-medium text-[#141413]">
                {String(geoEnrich?.value?.borough ?? 'London Borough')} ·{' '}
                {String(geoEnrich?.value?.ward ?? 'Verified Ward')}
              </p>
              <p className="text-[11px] text-[#57554F]">Source: Postcodes.io</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-[#57554F]">Heritage &amp; Conservation Status</p>
              <p className="text-sm font-medium text-[#141413]">
                {heritageEnrich?.value?.conservationArea
                  ? 'Designated Conservation Area · Article 4'
                  : 'Standard Residential Planning Zone'}
              </p>
              <p className="text-[11px] text-[#57554F]">Source: planning.data.gov.uk</p>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-[#57554F]">Thermal &amp; Fabric Profile</p>
              <p className="text-sm font-medium text-[#141413]">
                Current EPC {String(epcEnrich?.value?.currentEnergyRating ?? 'D')} → Potential{' '}
                {String(epcEnrich?.value?.potentialEnergyRating ?? 'B')}
              </p>
              <p className="text-[11px] text-[#57554F]">Source: EPC Open Data</p>
            </div>
          </div>
        </div>

        {/* Lead Qualification Score Summary (visible for demo transparency) */}
        <div
          className="p-5 border space-y-3"
          style={{ borderColor: config.brand.colors.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#141413]">
              Lead Engine Qualification Score: {submittedLead.score}/100 ·{' '}
              {submittedLead.qualified ? 'Qualified Enquiry' : 'Logged (Below Threshold / Flagged)'}
            </p>
            <span className="text-xs text-[#57554F] font-mono tabular-nums">
              Threshold: {config.enquiryForm.qualification.threshold}/100
            </span>
          </div>
          <p className="text-xs text-[#57554F]">{submittedLead.qualificationReason}</p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setSubmittedLead(null);
              setStepIndex(0);
              setDescription('');
            }}
            className="px-4 py-2 text-xs font-medium border hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
            style={{ borderColor: config.brand.colors.border }}
          >
            Submit Another Enquiry
          </button>
          <a
            href={config.clientId === 'demo-loft' ? '/projects?client=demo-loft' : '/projects'}
            className="text-xs font-medium underline underline-offset-4 text-[#141413] hover:opacity-80"
          >
            Explore Completed Projects →
          </a>
        </div>
      </div>
    );
  }

  const currentStep = config.enquiryForm.steps[stepIndex];

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border bg-white p-6 md:p-10 space-y-8"
      style={{ borderColor: config.brand.colors.border }}
    >
      {/* Multi-Step Progress Header */}
      <div className="space-y-4 border-b pb-6" style={{ borderColor: config.brand.colors.border }}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57554F]">
          <span className="font-mono tabular-nums">
            Step {stepIndex + 1} of {config.enquiryForm.steps.length}
          </span>
          {partialSavedNotice && (
            <span className="text-[#141413]">
              Progress saved locally &amp; to studio draft
            </span>
          )}
        </div>

        {/* Step Indicator Bar */}
        <div className="grid grid-cols-4 gap-2" role="list" aria-label="Enquiry steps">
          {config.enquiryForm.steps.map((s, idx) => {
            const isCurrent = idx === stepIndex;
            const isDone = idx < stepIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (idx < stepIndex) {
                    setErrorMessage(null);
                    setStepIndex(idx);
                  }
                }}
                disabled={idx > stepIndex}
                className={`text-left pt-2 border-t-2 transition-colors ${
                  isCurrent
                    ? 'border-[#141413] text-[#141413] font-medium'
                    : isDone
                      ? 'border-[#5F7547] text-[#141413] cursor-pointer'
                      : 'border-[#E2DDD4] text-[#57554F] cursor-default'
                }`}
              >
                <span className="block text-xs truncate">{s.title}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          <h3 className="font-serif text-2xl font-semibold tracking-tight text-[#141413]">
            {currentStep?.title}
          </h3>
          <p className="text-sm text-[#57554F] mt-1">{currentStep?.description}</p>
        </div>
      </div>

      {/* Error Announcement Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="p-4 border border-[#5F7547] bg-[#F5F8F2] text-[#4C5C39] text-sm flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP 1: PROJECT */}
      {stepIndex === 0 && (
        <div className="space-y-6">
          <div>
            <label
              htmlFor="enquiry-project-type"
              className="block text-xs font-semibold text-[#141413] mb-2"
            >
              Project Type
            </label>
            <select
              id="enquiry-project-type"
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            >
              {config.enquiryForm.projectTypes.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {config.enquiryForm.extraNicheField && (
            <div>
              <label
                htmlFor="enquiry-extra-niche"
                className="block text-xs font-semibold text-[#141413] mb-2"
              >
                {config.enquiryForm.extraNicheField.label}
              </label>
              <select
                id="enquiry-extra-niche"
                value={extraNicheValue}
                onChange={(e) => setExtraNicheValue(e.target.value)}
                className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
                style={{ borderColor: config.brand.colors.border }}
              >
                {config.enquiryForm.extraNicheField.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="enquiry-description"
                className="block text-xs font-semibold text-[#141413]"
              >
                Brief Description of Your Project &amp; Goals
              </label>
              <span className="text-xs text-[#57554F] font-mono tabular-nums">
                {wordCount} {wordCount === 1 ? 'word' : 'words'} {wordCount >= 20 ? '(Detailed +5 pts)' : '(Aim for 20+ words)'}
              </span>
            </div>
            <textarea
              id="enquiry-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell us about the property, what you hope to achieve spatially, and any heritage or site considerations..."
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            />
          </div>
        </div>
      )}

      {/* STEP 2: SITE */}
      {stepIndex === 1 && (
        <div className="space-y-6">
          <div>
            <label
              htmlFor="enquiry-postcode"
              className="block text-xs font-semibold text-[#141413] mb-2"
            >
              Property Postcode or Street Address
            </label>
            <input
              id="enquiry-postcode"
              type="text"
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="e.g. N1 2AB, NW3 4XP, or SW6 6EY"
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            />
            <p className="text-xs text-[#57554F] mt-1.5">
              Primary catchment postcodes: {config.contact.servicePostcodes.join(', ')}
            </p>
          </div>

          <div>
            <label
              htmlFor="enquiry-property-type"
              className="block text-xs font-semibold text-[#141413] mb-2"
            >
              Property Type
            </label>
            <select
              id="enquiry-property-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            >
              {config.enquiryForm.propertyTypes.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="enquiry-planning-status"
              className="block text-xs font-semibold text-[#141413] mb-2"
            >
              Current Planning Status
            </label>
            <select
              id="enquiry-planning-status"
              value={planningStatus}
              onChange={(e) => setPlanningStatus(e.target.value)}
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            >
              {config.enquiryForm.planningStatuses.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* STEP 3: BUDGET & TIMING */}
      {stepIndex === 2 && (
        <div className="space-y-6">
          <div>
            <label
              htmlFor="enquiry-budget-range"
              className="block text-xs font-semibold text-[#141413] mb-2"
            >
              Approximate Construction Budget (Excl. VAT)
            </label>
            <select
              id="enquiry-budget-range"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            >
              {config.enquiryForm.budgetRanges.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="enquiry-timeline"
              className="block text-xs font-semibold text-[#141413] mb-2"
            >
              Ideal Project Start Horizon
            </label>
            <select
              id="enquiry-timeline"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            >
              {config.enquiryForm.timelines.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* STEP 4: CONTACT */}
      {stepIndex === 3 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="enquiry-name"
                className="block text-xs font-semibold text-[#141413] mb-2"
              >
                Full Name
              </label>
              <input
                id="enquiry-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Helena Sterling"
                className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <div>
              <label
                htmlFor="enquiry-company"
                className="block text-xs font-semibold text-[#141413] mb-2"
              >
                Company / Estate Name (Optional)
              </label>
              <input
                id="enquiry-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Optional (for commercial / developer enquiries)"
                className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="enquiry-email"
                className="block text-xs font-semibold text-[#141413] mb-2"
              >
                Email Address
              </label>
              <input
                id="enquiry-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.co.uk"
                className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>

            <div>
              <label
                htmlFor="enquiry-phone"
                className="block text-xs font-semibold text-[#141413] mb-2"
              >
                UK Telephone Number
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="07700 900123 or 020 7946 0812"
                className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
                style={{ borderColor: config.brand.colors.border }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="enquiry-contact-pref"
              className="block text-xs font-semibold text-[#141413] mb-2"
            >
              Preferred Contact Method
            </label>
            <select
              id="enquiry-contact-pref"
              value={contactPreference}
              onChange={(e) =>
                setContactPreference(e.target.value as 'email' | 'phone' | 'whatsapp')
              }
              className="w-full border px-3.5 py-2.5 text-sm bg-white text-[#141413] focus:outline-2 focus:outline-[#141413]"
              style={{ borderColor: config.brand.colors.border }}
            >
              <option value="email">Email with PDF Feasibility Note</option>
              <option value="phone">Direct Telephone Call</option>
              <option value="whatsapp">WhatsApp Message</option>
            </select>
          </div>

          {/* Honeypot field — hidden from sighted & screen-reader users */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="enquiry-website-url">Website URL (Leave empty)</label>
            <input
              id="enquiry-website-url"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer text-xs text-[#57554F] leading-relaxed">
              <input
                id="enquiry-consent"
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#141413]"
              />
              <span>
                I consent to {config.brand.name} storing these details to prepare an initial project feasibility response and follow up regarding my enquiry.
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div
        className="pt-6 border-t flex items-center justify-between gap-4"
        style={{ borderColor: config.brand.colors.border }}
      >
        {stepIndex > 0 ? (
          <button
            type="button"
            onClick={handlePrevStep}
            className="px-4 py-2.5 text-xs font-medium border flex items-center gap-2 hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0"
            style={{ borderColor: config.brand.colors.border }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous Step</span>
          </button>
        ) : (
          <span className="text-xs text-[#57554F]">
            Auto-reply &amp; site check in &lt;60 seconds
          </span>
        )}

        {stepIndex < config.enquiryForm.steps.length - 1 ? (
          <button
            type="button"
            onClick={handleNextStep}
            className="px-6 py-2.5 text-xs font-medium text-white flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            style={{
              backgroundColor: config.brand.colors.accent,
              color: config.brand.colors.accentContrast,
            }}
          >
            <span>Continue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 text-xs font-medium text-white flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: config.brand.colors.accent,
              color: config.brand.colors.accentContrast,
            }}
          >
            <span>{isSubmitting ? 'Validating & Scoring...' : 'Submit Project Enquiry'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </form>
  );
}

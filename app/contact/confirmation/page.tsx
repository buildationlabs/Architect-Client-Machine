import React from 'react';
import Link from 'next/link';
import { loadClientDeployment } from '../../../packages/config/loader';
import { SiteShell, withClientParam } from '../../../packages/ui/site-shell';
import { CheckCircle2, Clock, FileText, ArrowRight, Upload, Phone, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function EnquiryConfirmationPage({
  searchParams,
}: {
  searchParams?: Promise<{ client?: string; ref?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const { clientId, config, isPreviewStaging } = loadClientDeployment(
    resolvedParams?.client
  );

  const referenceCode = resolvedParams?.ref ?? `AV-${Math.floor(100000 + Math.random() * 900000)}`;

  return (
    <SiteShell
      config={config}
      isPreviewStaging={isPreviewStaging}
      activeClientId={clientId}
    >
      <section className="max-w-[960px] mx-auto px-6 py-14 sm:py-20 space-y-12">
        {/* Top Success Badge & Kicker */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E8ECDF] text-[#4C5C39] mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <p className="text-xs font-mono uppercase tracking-wider text-[#63774A]">
            Commission Enquiry Logged · Reference #{referenceCode}
          </p>

          <h1 className="font-serif font-semibold text-3xl sm:text-5xl text-[#121612] tracking-tight">
            Your Project Brief is Under Review
          </h1>

          <p className="text-sm sm:text-base text-[#525953] max-w-xl mx-auto leading-relaxed">
            Thank you for sharing your project details with {config.brand.name}. A Founding Principal is currently reviewing your site constraints and planning history.
          </p>
        </div>

        {/* 3-Step Next Steps Card */}
        <div className="rounded-[28px] border border-[#E5E3DC] bg-white p-8 sm:p-10 shadow-xs space-y-8">
          <h2 className="font-serif text-2xl font-semibold text-[#121612]">
            What Happens Next
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3 p-5 rounded-2xl bg-[#FBFBF9] border border-[#E5E3DC]">
              <div className="w-8 h-8 rounded-full bg-[#E8ECDF] text-[#4C5C39] text-xs font-mono font-bold flex items-center justify-center">
                01
              </div>
              <h3 className="font-semibold text-sm text-[#121612]">
                Statutory Feasibility Check
              </h3>
              <p className="text-xs text-[#525953] leading-relaxed">
                We cross-reference your postcode with local conservation policies, Article 4 directions, and recent council decisions.
              </p>
            </div>

            <div className="space-y-3 p-5 rounded-2xl bg-[#FBFBF9] border border-[#E5E3DC]">
              <div className="w-8 h-8 rounded-full bg-[#E8ECDF] text-[#4C5C39] text-xs font-mono font-bold flex items-center justify-center">
                02
              </div>
              <h3 className="font-semibold text-sm text-[#121612]">
                Director Consultation Call
              </h3>
              <p className="text-xs text-[#525953] leading-relaxed">
                Within {config.contact.expectedReplyMinutes} minutes, our principal contacts you to confirm feasibility, programme, and budget reality.
              </p>
            </div>

            <div className="space-y-3 p-5 rounded-2xl bg-[#FBFBF9] border border-[#E5E3DC]">
              <div className="w-8 h-8 rounded-full bg-[#E8ECDF] text-[#4C5C39] text-xs font-mono font-bold flex items-center justify-center">
                03
              </div>
              <h3 className="font-semibold text-sm text-[#121612]">
                Site Visit &amp; Fee Proposal
              </h3>
              <p className="text-xs text-[#525953] leading-relaxed">
                We arrange an in-person site walkover and issue a transparent RIBA Stage 1–5 scope agreement tailored to your brief.
              </p>
            </div>
          </div>

          {/* Optional File Upload Dropzone */}
          <div className="pt-6 border-t border-[#E5E3DC] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm text-[#121612]">
                  Have Existing Drawings or Estate Agent Floorplans?
                </h3>
                <p className="text-xs text-[#525953]">
                  Attach PDF or image files to accelerate our pre-call feasibility review.
                </p>
              </div>
            </div>

            <div className="border-2 border-dashed border-[#D4DDC4] hover:border-[#7E9460] rounded-2xl p-6 text-center bg-[#FBFBF9] transition-colors cursor-pointer space-y-2">
              <Upload className="w-6 h-6 text-[#63774A] mx-auto" />
              <p className="text-xs font-medium text-[#121612]">
                Drag &amp; drop floorplans or sketches, or <span className="text-[#63774A] underline">browse files</span>
              </p>
              <p className="text-[11px] text-[#838C84]">
                PDF, PNG, JPG up to 25MB
              </p>
            </div>
          </div>
        </div>

        {/* Immediate Assistance Box */}
        <div className="rounded-2xl bg-[#0E1C12] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-xs font-mono text-[#B9C7A2] uppercase tracking-wider">
              Urgent Planning Deadlines or Tender Inquiries
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold">
              Call the studio directly on {config.contact.phone}
            </h3>
            <p className="text-xs text-white/70">
              Lines open Monday to Friday, {config.contact.openingHours}
            </p>
          </div>

          <Link
            href={withClientParam('/', clientId)}
            className="px-6 py-2.5 rounded-full bg-[#7E9460] hover:bg-[#6C8250] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0"
          >
            <span>Return to Studio Home</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}

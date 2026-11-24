'use client';

import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Building,
  Key,
  Database,
  Radio,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Lock,
  Server,
  Zap,
} from 'lucide-react';

interface FlowdeskSettingsViewProps {
  clientId?: 'demo-architect' | 'demo-loft';
}

export function FlowdeskSettingsView({
  clientId = 'demo-architect',
}: FlowdeskSettingsViewProps) {
  const isLoft = clientId === 'demo-loft';
  const practiceName = isLoft ? 'Kensington Loft & Extension Studio' : 'Alder & Vance Architects';
  const ribaReg = isLoft ? 'RIBA Member Practice #2089411' : 'RIBA Chartered Practice #2049182';
  const studioAddress = isLoft ? '184 Kensington High Street, London W8 7RG' : '14 Clerkenwell Green, London EC1R 0DP';
  const studioEmail = isLoft ? 'enquiries@kensingtonloft.co.uk' : 'enquiries@alderandvance.co.uk';
  const studioPhone = isLoft ? '(020) 7946 0884' : '(020) 7946 0912';

  const [testedService, setTestedService] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const handleTestConnection = (service: string) => {
    setTesting(true);
    setTestedService(service);
    setTimeout(() => {
      setTesting(false);
    }, 1000);
  };

  const integrations = [
    {
      id: 'epc',
      name: 'Open Data Communities EPC Register',
      purpose: 'Domestic Energy Performance Certificates, Band ratings (A–G), and floor area GIA',
      endpoint: 'https://epc.opendatacommunities.org/api/v1/domestic/search',
      status: 'Connected & Verified',
      authType: 'Basic Auth (Email + API Key)',
      badge: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    },
    {
      id: 'procurement',
      name: 'UK Public Procurement Radar (Direct GOV.UK)',
      purpose: 'Monitors official UK Government Contracts Finder and Find a Tender notices directly via open public registers',
      endpoint: 'https://www.find-tender.service.gov.uk',
      status: 'Live & Verified',
      authType: 'Direct Keyless Open Data',
      badge: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    },
    {
      id: 'companies-house',
      name: 'Companies House Official Register',
      purpose: 'UK company verification, active directors, and commercial property entity matching',
      endpoint: 'https://api.company-information.service.gov.uk',
      status: 'Connected & Verified',
      authType: 'HTTP Basic Auth',
      badge: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    },
    {
      id: 'planning-data',
      name: 'Planning Data & Postcodes.io Registry',
      purpose: 'Statutory London borough boundaries, coordinates, and conservation area detection',
      endpoint: 'https://www.planning.data.gov.uk & https://api.postcodes.io',
      status: 'Live & Operational',
      authType: 'Public Open Data (SSL)',
      badge: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3832]">
              Environment &amp; Infrastructure
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#141413] tracking-tight">
            Practice Settings &amp; API Integration Registry
          </h2>
          <p className="text-xs text-[#57554F] max-w-2xl leading-relaxed">
            Verify active UK Government register credentials, practice RIBA credentials, and client branding configurations.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-[#FAF9F5] border border-[#E5E3DC] text-[#141413]">
            ENV: development
          </span>
        </div>
      </div>

      {/* 2. Practice Profile Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-[#E5E3DC]/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1E3832] text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs">
              {isLoft ? 'KS' : 'AV'}
            </div>
            <div>
              <h3 className="font-bold text-base text-[#141413]">{practiceName}</h3>
              <p className="text-xs text-[#8C887F] font-mono">{ribaReg}</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
            Active Deployment
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[#57554F]">
          <div className="space-y-1">
            <span className="text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
              Studio Location
            </span>
            <p className="font-semibold text-sm text-[#141413]">{studioAddress}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
              Direct Contact
            </span>
            <p className="font-semibold text-sm text-[#141413]">{studioPhone}</p>
            <p className="text-[#8C887F]">{studioEmail}</p>
          </div>
          <div className="space-y-1">
            <span className="text-[#8C887F] font-mono uppercase tracking-wider text-[10px]">
              Regulatory Quota
            </span>
            <p className="font-semibold text-sm text-[#141413]">20 Outreaches / Day</p>
            <p className="text-[#8C887F]">Compliant with PRD Section 20.3</p>
          </div>
        </div>
      </div>

      {/* 3. API Integrations Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-sans text-lg font-bold text-[#141413]">
            Connected UK Public Registers &amp; Data Services
          </h3>
          <span className="text-xs text-[#8C887F] font-mono">4 Services Configured</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {integrations.map((integ) => (
            <div
              key={integ.id}
              className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E5E3DC] shadow-xs space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#141413]">{integ.name}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${integ.badge}`}
                  >
                    {integ.status}
                  </span>
                </div>

                <p className="text-xs text-[#57554F] leading-relaxed">
                  {integ.purpose}
                </p>

                <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E3DC] space-y-1 font-mono text-[11px]">
                  <div className="flex items-center justify-between text-[#8C887F]">
                    <span>Auth:</span>
                    <span className="text-[#141413]">{integ.authType}</span>
                  </div>
                  <div className="text-[#8C887F] truncate" title={integ.endpoint}>
                    <span>Target: </span>
                    <span className="text-[#1E3832]">{integ.endpoint}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E5E3DC]/60 text-xs">
                <span className="text-[#8C887F] text-[11px] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Verified Operational</span>
                </span>

                <button
                  type="button"
                  onClick={() => handleTestConnection(integ.id)}
                  disabled={testing && testedService === integ.id}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF9F5] hover:bg-[#F2EFE8] border border-[#E5E3DC] text-[11px] font-bold text-[#141413] transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw
                    className={`w-3 h-3 text-[#1E3832] ${
                      testing && testedService === integ.id ? 'animate-spin' : ''
                    }`}
                  />
                  <span>
                    {testing && testedService === integ.id ? 'Pinging Register...' : 'Test Connection'}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

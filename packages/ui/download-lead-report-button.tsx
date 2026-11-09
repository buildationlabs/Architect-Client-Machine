'use client';

import React, { useState } from 'react';
import { Download, Check } from 'lucide-react';
import type { ScoredLeadRecord } from '../integrations/core/schemas';
import { formatLeadsAsCsv } from '../integrations/core/lead-csv';

export interface DownloadLeadReportButtonProps {
  leads?: ScoredLeadRecord[];
  clientId?: string;
  accentColor?: string;
  label?: string;
  testId?: string;
  startDate?: string;
  endDate?: string;
}

export function DownloadLeadReportButton({
  leads = [],
  clientId = 'demo-architect',
  accentColor = '#9E3B24',
  label = 'Download Lead Report',
  testId = 'download-lead-report-btn',
  startDate = '',
  endDate = '',
}: DownloadLeadReportButtonProps) {
  const [downloaded, setDownloaded] = useState(false);

  const safeLeads = Array.isArray(leads) ? leads : [];
  const safeClientId = clientId || 'demo-architect';
  const safeAccentColor = accentColor || '#9E3B24';
  const hasDateRange = Boolean(startDate.trim() || endDate.trim());

  const handleDownloadCsv = () => {
    const csvContent = formatLeadsAsCsv(safeLeads, safeClientId);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const rangeSuffix = hasDateRange
      ? `${startDate.trim() || 'earliest'}-to-${endDate.trim() || 'latest'}`
      : dateStamp;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${safeClientId}-lead-report-${rangeSuffix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <button
      type="button"
      onClick={handleDownloadCsv}
      data-testid={testId}
      data-export-count={safeLeads.length}
      data-start-date={startDate.trim()}
      data-end-date={endDate.trim()}
      className="px-5 py-2.5 rounded-full text-xs font-medium text-white flex items-center gap-2 transition-all duration-200 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
      style={{ backgroundColor: safeAccentColor }}
    >
      {downloaded ? (
        <>
          <Check className="w-3.5 h-3.5" />
          <span>
            {label} ({safeLeads.length} CSV Exported)
          </span>
        </>
      ) : (
        <>
          <Download className="w-3.5 h-3.5" />
          <span>{label}</span>
          <span
            data-testid="download-lead-report-count"
            className="px-1.5 py-0.5 rounded-full bg-white/20 font-mono text-[10px] tabular-nums"
          >
            {safeLeads.length}
          </span>
        </>
      )}
    </button>
  );
}

export default DownloadLeadReportButton;


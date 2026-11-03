'use client';

import React, { useState } from 'react';
import { Download, Check } from 'lucide-react';
import type { ScoredLeadRecord } from '../integrations/core/schemas';
import { formatLeadsAsCsv } from '../integrations/core/lead-csv';

export function DownloadLeadReportButton({
  leads,
  clientId,
  accentColor,
}: {
  leads: ScoredLeadRecord[];
  clientId: string;
  accentColor: string;
}) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadCsv = () => {
    const csvContent = formatLeadsAsCsv(leads, clientId);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${clientId}-lead-report-${dateStamp}.csv`);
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
      className="px-4 py-2.5 text-xs font-medium text-white flex items-center gap-2 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
      style={{ backgroundColor: accentColor }}
    >
      {downloaded ? (
        <>
          <Check className="w-3.5 h-3.5" />
          <span>Download Lead Report (CSV Exported)</span>
        </>
      ) : (
        <>
          <Download className="w-3.5 h-3.5" />
          <span>Download Lead Report</span>
        </>
      )}
    </button>
  );
}

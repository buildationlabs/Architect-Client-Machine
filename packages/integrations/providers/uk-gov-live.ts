import dns from 'node:dns';
import type { Opportunity } from '../core/schemas';
import {
  EXPLICIT_ARCHITECTURAL_PHRASE_RE,
  classifyPlanningWorkType,
  hasCandidateBuildingOrArchCpv,
  isArchitectAndDesignScope,
  isArchitecturalCpv,
  isGenuineArchitecturalPlanningNotice,
  isRelevantArchitecturalOpportunity,
  isStrictArchitecturalCpv,
} from '../core/architectural-filter';

export {
  classifyPlanningWorkType,
  isArchitectAndDesignScope,
  isArchitecturalCpv,
  isGenuineArchitecturalPlanningNotice,
  isRelevantArchitecturalOpportunity,
  isStrictArchitecturalCpv,
};

// Prefer IPv4 DNS resolution so Node fetch never stalls on broken IPv6 routes to GOV.UK APIs
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {
  // Ignore in non-Node runtimes
}

export interface LiveFeedResult {
  items: Opportunity[];
  errors: string[];
  fetchedAt: string;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Safely parse GLA `DD/MM/YYYY` date strings (e.g. `24/11/2026`),
 * guarding against typos such as `30/08/3034`.
 */
export function parseSafeUkDate(
  ddMmYyyy?: string | null,
  fallbackIso?: string | null
): string {
  const nowYear = new Date().getFullYear();
  if (typeof ddMmYyyy === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(ddMmYyyy.trim())) {
    const [ddStr, mmStr, yyyyStr] = ddMmYyyy.trim().split('/');
    const dd = Number(ddStr);
    const mm = Number(mmStr);
    const yyyy = Number(yyyyStr);
    if (yyyy >= 2000 && yyyy <= nowYear + 1 && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
      const candidate = new Date(Date.UTC(yyyy, mm - 1, dd, 12, 0, 0));
      if (!Number.isNaN(candidate.getTime()) && candidate.getUTCMonth() === mm - 1) {
        return candidate.toISOString();
      }
    }
  }
  if (typeof fallbackIso === 'string' && fallbackIso.trim()) {
    const fb = new Date(fallbackIso);
    if (!Number.isNaN(fb.getTime()) && fb.getUTCFullYear() <= nowYear + 1) {
      return fb.toISOString();
    }
  }
  return new Date().toISOString();
}

/**
 * Shared OCDS release parser for Find a Tender and Contracts Finder OCDS feeds.
 */
function parseOcdsReleases(
  allReleases: Array<{ release: any; feedStage: 'tender' | 'planning' }>,
  options: {
    source: 'find-tender.service.gov.uk' | 'contractsfinder.service.gov.uk';
    idPrefix: string;
    defaultBuyer: string;
    defaultSummary: string;
    sourceTag: string;
    buildUrl: (release: any) => string;
  }
): Opportunity[] {
  const byId = new Map<string, Opportunity>();
  const nowMs = Date.now();

  for (const { release, feedStage } of allReleases) {
    if (!release?.id || !release?.tender?.title) continue;

    const tags: string[] = Array.isArray(release.tag) ? release.tag.map(String) : [];
    // Strictly exclude awarded releases
    if (tags.includes('award')) continue;
    if (!tags.includes('tender') && !tags.includes('planning')) continue;

    const tenderStatus = String(release.tender?.status || '').toLowerCase();
    if (['complete', 'cancelled', 'unsuccessful', 'withdrawn'].includes(tenderStatus)) {
      continue;
    }

    const stage: 'tender' | 'planning' =
      feedStage === 'planning' ||
      (tags.includes('planning') && !tags.includes('tender')) ||
      tenderStatus === 'planning' ||
      tenderStatus === 'planned'
        ? 'planning'
        : 'tender';

    const endDateRaw = release.tender?.tenderPeriod?.endDate as string | undefined;
    if (stage === 'tender' && endDateRaw) {
      const endMs = new Date(endDateRaw).getTime();
      if (!Number.isNaN(endMs) && endMs <= nowMs) {
        continue; // Expired tender deadline
      }
    }

    const cpvCandidates: string[] = [
      release.tender?.classification?.id,
      ...(Array.isArray(release.tender?.additionalClassifications)
        ? release.tender.additionalClassifications.map((c: any) => c?.id)
        : []),
      ...(Array.isArray(release.tender?.items)
        ? release.tender.items.flatMap((it: any) => [
            it?.classification?.id,
            ...(Array.isArray(it?.additionalClassifications)
              ? it.additionalClassifications.map((c: any) => c?.id)
              : []),
          ])
        : []),
    ].filter((c): c is string => typeof c === 'string' && c.length > 0);

    const rawTitle = decodeHtmlEntities(String(release.tender.title));
    const rawSummary = decodeHtmlEntities(
      String(release.tender.description || options.defaultSummary)
    );

    if (
      cpvCandidates.length > 0 &&
      !hasCandidateBuildingOrArchCpv(cpvCandidates) &&
      !EXPLICIT_ARCHITECTURAL_PHRASE_RE.test(`${rawTitle} ${rawSummary}`) &&
      !/\bARB\b/.test(`${rawTitle} ${rawSummary}`)
    ) {
      continue;
    }

    if (!isRelevantArchitecturalOpportunity(rawTitle, rawSummary, cpvCandidates)) {
      continue;
    }

    const buyerParty = Array.isArray(release.parties)
      ? release.parties.find((p: any) => Array.isArray(p?.roles) && p.roles.includes('buyer'))
      : undefined;

    const buyerName = String(
      release.buyer?.name || buyerParty?.name || options.defaultBuyer
    );
    const postcode = buyerParty?.address?.postalCode
      ? String(buyerParty.address.postalCode).trim()
      : undefined;
    const locality = buyerParty?.address?.locality
      ? String(buyerParty.address.locality).trim()
      : 'United Kingdom';

    const rawAmount = release.tender?.value?.amount ?? release.tender?.minValue?.amount;
    const numericValue =
      typeof rawAmount === 'number' && rawAmount > 0 ? rawAmount : undefined;
    const rawMin = release.tender?.minValue?.amount;
    const numericMin =
      typeof rawMin === 'number' && rawMin > 0 && (!numericValue || rawMin <= numericValue)
        ? rawMin
        : undefined;

    // Hydrate buyer contacts from OCDS buyerParty.contactPoint and tender.contactPoint
    const contacts: Opportunity['contacts'] = [];
    const seenContacts = new Set<string>();
    const contactSources = [buyerParty?.contactPoint, release.tender?.contactPoint];
    for (const cp of contactSources) {
      if (!cp || typeof cp !== 'object') continue;
      const cName = typeof cp.name === 'string' ? decodeHtmlEntities(cp.name) : undefined;
      const cEmail = typeof cp.email === 'string' ? cp.email.trim() : undefined;
      const cPhone = typeof cp.telephone === 'string' ? cp.telephone.trim() : undefined;
      const cUrl = typeof cp.url === 'string' ? cp.url.trim() : undefined;
      if (cName || cEmail || cPhone) {
        const key = `${cName || ''}|${cEmail || ''}|${cPhone || ''}`;
        if (!seenContacts.has(key)) {
          seenContacts.add(key);
          contacts.push({
            name: cName,
            role: 'Procurement Contact',
            email: cEmail,
            phone: cPhone,
          });
        }
      }
      if (cUrl && cUrl.startsWith('http') && !seenContacts.has(cUrl)) {
        seenContacts.add(cUrl);
        contacts.push({
          name: 'Procurement Portal',
          role: 'Portal Link',
          email: cUrl,
        });
      }
    }

    // Hydrate tender documents cleanly
    const rawDocs = Array.isArray(release.tender?.documents) ? release.tender.documents : [];
    const tenderDocuments: NonNullable<Opportunity['tenderDocuments']> = [];
    const documentUrls: string[] = [];
    for (const doc of rawDocs) {
      const docUrl = typeof doc?.url === 'string' ? doc.url.trim() : '';
      if (!docUrl.startsWith('http')) continue;
      documentUrls.push(docUrl);
      tenderDocuments.push({
        title: typeof doc.title === 'string' && doc.title.trim()
          ? decodeHtmlEntities(doc.title)
          : typeof doc.description === 'string' && doc.description.trim()
            ? decodeHtmlEntities(doc.description)
            : 'Notice / Tender Document',
        url: docUrl,
        documentType: typeof doc.documentType === 'string' ? doc.documentType : undefined,
        format: typeof doc.format === 'string' ? doc.format : undefined,
      });
    }

    const submissionMethod = Array.isArray(release.tender?.submissionMethod)
      ? release.tender.submissionMethod.map((m: unknown) => String(m)).filter(Boolean)
      : undefined;
    const submissionMethodDetailsRaw =
      release.tender?.submissionMethodDetails ||
      release.tender?.eligibilityCriteria ||
      undefined;
    const submissionMethodDetails =
      typeof submissionMethodDetailsRaw === 'string' && submissionMethodDetailsRaw.trim()
        ? decodeHtmlEntities(submissionMethodDetailsRaw)
        : undefined;
    const procurementMethodDetailsRaw =
      release.tender?.procurementMethodDetails || release.tender?.procurementMethod || undefined;
    const procurementMethodDetails =
      typeof procurementMethodDetailsRaw === 'string' && procurementMethodDetailsRaw.trim()
        ? decodeHtmlEntities(procurementMethodDetailsRaw)
        : undefined;
    const selectionCriteriaRaw =
      release.tender?.selectionCriteria?.description ||
      release.tender?.awardCriteriaDetails ||
      undefined;
    const selectionCriteria =
      typeof selectionCriteriaRaw === 'string' && selectionCriteriaRaw.trim()
        ? decodeHtmlEntities(selectionCriteriaRaw)
        : undefined;

    const normalizedKey = `${decodeHtmlEntities(buyerName).toLowerCase()}::${rawTitle.toLowerCase()}`;
    const existingEntry = Array.from(byId.values()).find(
      (item) =>
        `${(item.buyerOrApplicant || '').toLowerCase()}::${item.title.toLowerCase()}` === normalizedKey
    );
    const oppId = `${options.idPrefix}-${String(release.ocid || release.id).replace(/[^a-zA-Z0-9-]/g, '-')}`;
    const existing = byId.get(oppId) || existingEntry;
    // Prefer 'tender' over 'planning' if duplicate OCID or matching buyer+title already exists
    if (existing && (existing.procurementStage === 'tender' || stage === 'planning')) {
      continue;
    }
    if (existingEntry) {
      byId.delete(existingEntry.id);
    }

    const opp: Opportunity = {
      schemaVersion: '1.0.0',
      id: oppId,
      kind: 'tender',
      source: options.source,
      sourceId: String(release.id),
      title: rawTitle,
      summary: rawSummary,
      postcode: postcode || 'UK',
      geo: { lat: 51.5074, lng: -0.1278, borough: locality },
      value: numericValue,
      valueMin: numericMin,
      currency: String(release.tender?.value?.currency || 'GBP'),
      deadline: endDateRaw,
      status: 'new',
      procurementStage: stage,
      cpvCodes: Array.from(new Set(cpvCandidates)).slice(0, 8),
      buyerOrApplicant: decodeHtmlEntities(buyerName),
      hasArchitectAgent: false,
      contacts,
      url: options.buildUrl(release),
      documents: Array.from(new Set(documentUrls)).slice(0, 10),
      tenderDocuments: tenderDocuments.slice(0, 10),
      submissionMethod,
      submissionMethodDetails,
      procurementMethodDetails,
      selectionCriteria,
      tags: [
        stage === 'tender' ? 'Open Tender' : 'Pre-Tender / Planning',
        options.sourceTag,
        ...cpvCandidates.slice(0, 2),
      ],
      firstSeenAt: String(release.date || new Date().toISOString()),
    };

    byId.set(oppId, opp);
  }

  return Array.from(byId.values());
}

/**
 * 1. Live Find a Tender OCDS API (Zero API Key)
 * Paginates both `stages=tender` and `stages=planning` across up to 5 pages (`limit=100`, following
 * `links.next`), excluding `'award'` releases and expired tenders, and applying the strict 2-part
 * UK architectural relevance gate.
 */
async function fetchFindATenderStagePaginated(
  initialUrl: string,
  feedStage: 'tender' | 'planning',
  headers: Record<string, string>,
  maxPages = 5
): Promise<{ releases: Array<{ release: any; feedStage: 'tender' | 'planning' }>; error?: string }> {
  const collected: Array<{ release: any; feedStage: 'tender' | 'planning' }> = [];
  const visitedUrls = new Set<string>();
  let nextUrl: string | null = initialUrl;

  for (let page = 0; page < maxPages && nextUrl; page++) {
    if (visitedUrls.has(nextUrl)) break;
    visitedUrls.add(nextUrl);

    try {
      const res: Response = await fetch(nextUrl, {
        headers,
        cache: 'no-store',
        signal: AbortSignal.timeout(15_000),
      });

      if (!res.ok) {
        if (page === 0) {
          return { releases: [], error: `Find a Tender (${feedStage}) HTTP ${res.status}` };
        }
        break;
      }

      const json = (await res.json()) as { releases?: any[]; links?: { next?: string } };
      const pageReleases = Array.isArray(json?.releases) ? json.releases : [];
      if (pageReleases.length === 0) break;

      for (const release of pageReleases) {
        collected.push({ release, feedStage });
      }

      const candidateNext = typeof json?.links?.next === 'string' ? json.links.next.trim() : '';
      nextUrl = candidateNext.startsWith('http') ? candidateNext : null;
    } catch (err) {
      if (page === 0) {
        return {
          releases: [],
          error: `Find a Tender (${feedStage}) error: ${err instanceof Error ? err.message : String(err)}`,
        };
      }
      break;
    }
  }

  return { releases: collected };
}

export async function fetchFindATenderLive(): Promise<{
  items: Opportunity[];
  error?: string;
}> {
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'Mozilla/5.0',
  };

  try {
    const [tenderPages, planningPages] = await Promise.all([
      fetchFindATenderStagePaginated(
        'https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages?stages=tender&limit=100',
        'tender',
        headers,
        5
      ),
      fetchFindATenderStagePaginated(
        'https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages?stages=planning&limit=100',
        'planning',
        headers,
        5
      ),
    ]);

    if (tenderPages.error && planningPages.error) {
      return {
        items: [],
        error: `${tenderPages.error} · ${planningPages.error}`,
      };
    }

    const allReleases = [...tenderPages.releases, ...planningPages.releases];

    const items = parseOcdsReleases(allReleases, {
      source: 'find-tender.service.gov.uk',
      idPrefix: 'fts',
      defaultBuyer: 'UK Public Sector Authority',
      defaultSummary: 'Official UK Find a Tender public procurement notice.',
      sourceTag: 'Find a Tender',
      buildUrl: (release) =>
        `https://www.find-tender.service.gov.uk/Notice/${encodeURIComponent(String(release.id))}`,
    });

    return { items };
  } catch (err) {
    return {
      items: [],
      error: `Find a Tender unavailable: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

const STRICT_CF_CPV_CODES = [
  '71200000',
  '71210000',
  '71220000',
  '71221000',
  '71240000',
  '71250000',
  '71400000',
];

const TARGETED_CF_KEYWORDS = [
  'architect',
  'architectural',
  'RIBA',
  'ARB',
  'listed building',
  'conservation',
  'planning consultancy',
  'design team',
  'refurbishment',
];

/**
 * 2. Live Contracts Finder REST v2 API (Zero API Key)
 * Queries Contracts Finder across strict CPV 712* / 714* codes plus 9 human architectural keywords,
 * deduplicates by notice UUID, excludes awards/expired deadlines, and applies the strict 2-part
 * UK architectural relevance gate. Computes upper ceiling value so DPS frameworks do not leak into
 * Under-£30k filters.
 */
export async function fetchContractsFinderLive(): Promise<{
  items: Opportunity[];
  error?: string;
}> {
  const publishedFrom180d = new Date(Date.now() - 180 * 86_400_000).toISOString();
  const restEndpoint = 'https://www.contractsfinder.service.gov.uk/api/rest/2/search_notices/json';

  const postHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'User-Agent': 'Mozilla/5.0',
  };

  const queryPayloads: Array<{ label: string; body: Record<string, unknown> }> = [
    {
      label: 'cpv-strict',
      body: {
        searchCriteria: {
          types: ['Contract', 'Pipeline'],
          statuses: ['Open', 'Pipeline'],
          cpvCodes: STRICT_CF_CPV_CODES,
          publishedFrom: publishedFrom180d,
        },
        size: 100,
      },
    },
    ...TARGETED_CF_KEYWORDS.map((kw) => ({
      label: `kw:${kw}`,
      body: {
        searchCriteria: {
          keyword: kw,
          types: ['Contract', 'Pipeline'],
          statuses: ['Open', 'Pipeline'],
          publishedFrom: publishedFrom180d,
        },
        size: 40,
      },
    })),
  ];

  try {
    const responses = await Promise.all(
      queryPayloads.map((q) =>
        fetch(restEndpoint, {
          method: 'POST',
          headers: postHeaders,
          body: JSON.stringify(q.body),
          cache: 'no-store',
          signal: AbortSignal.timeout(18_000),
        })
          .then(async (res) => ({
            ok: res.ok,
            status: res.status,
            json: res.ok ? await res.json().catch(() => null) : null,
          }))
          .catch(() => ({ ok: false, status: 0, json: null }))
      )
    );

    const anyOk = responses.some((r) => r.ok);
    if (!anyOk) {
      const firstErrStatus = responses.find((r) => !r.ok)?.status ?? 0;
      return {
        items: [],
        error: `Contracts Finder returned HTTP ${firstErrStatus || 'error'}`,
      };
    }

    const byId = new Map<string, Opportunity>();
    const nowMs = Date.now();

    for (const res of responses) {
      const rawRestNotices = Array.isArray(res.json?.noticeList) ? res.json.noticeList : [];
      for (const entry of rawRestNotices) {
        const item = entry?.item || entry;
        if (!item?.id || !item?.title) continue;

        const noticeUuid = String(item.id);
        const oppId = `cf-${noticeUuid.replace(/[^a-zA-Z0-9-]/g, '-')}`;
        if (byId.has(oppId)) continue;

        const noticeStatus = String(item.noticeStatus || '').toLowerCase();
        const noticeType = String(item.noticeType || '').toLowerCase();
        if (noticeStatus.includes('award') || noticeType.includes('award')) {
          continue;
        }

        const stage: 'tender' | 'planning' =
          noticeStatus === 'pipeline' || noticeType === 'pipeline' ? 'planning' : 'tender';

        const deadlineRaw = item.deadlineDate as string | undefined;
        if (stage === 'tender' && deadlineRaw) {
          const dlMs = new Date(deadlineRaw).getTime();
          if (!Number.isNaN(dlMs) && dlMs <= nowMs) {
            continue;
          }
        }

        const cpvTokens = String(item.cpvCodes || '')
          .split(/\s+/)
          .map((s) => s.trim())
          .filter(Boolean);

        const rawRestTitle = decodeHtmlEntities(String(item.title));
        const rawRestSummary = decodeHtmlEntities(
          String(item.description || 'Official UK Government Contracts Finder notice.')
        );

        if (!isRelevantArchitecturalOpportunity(rawRestTitle, rawRestSummary, cpvTokens)) {
          continue;
        }

        // Compute upper ceiling value to prevent £1–£750M DPS frameworks leaking into Under-£30k filters
        const valueLow = Number(item.valueLow) || 0;
        const valueHigh = Number(item.valueHigh) || 0;
        const effectiveCeiling = valueHigh > 0 ? valueHigh : valueLow;

        const postcode =
          typeof item.postcode === 'string' && item.postcode.trim() ? item.postcode.trim() : 'UK';

        const restContacts: Opportunity['contacts'] = [];
        if (item.contactEmail || item.contactName || item.contactPhone) {
          restContacts.push({
            name: typeof item.contactName === 'string' ? decodeHtmlEntities(item.contactName) : undefined,
            role: 'Procurement Contact',
            email: typeof item.contactEmail === 'string' ? item.contactEmail.trim() : undefined,
            phone: typeof item.contactPhone === 'string' ? item.contactPhone.trim() : undefined,
          });
        }

        byId.set(oppId, {
          schemaVersion: '1.0.0',
          id: oppId,
          kind: 'tender',
          source: 'contractsfinder.service.gov.uk',
          sourceId: noticeUuid,
          title: rawRestTitle,
          summary: rawRestSummary,
          postcode,
          geo: {
            lat: 51.5074,
            lng: -0.1278,
            borough: String(item.region || item.town || 'United Kingdom'),
          },
          value: effectiveCeiling > 0 ? effectiveCeiling : undefined,
          valueMin: valueLow > 0 && valueHigh > valueLow ? valueLow : undefined,
          currency: 'GBP',
          deadline: deadlineRaw,
          status: 'new',
          procurementStage: stage,
          cpvCodes: cpvTokens.slice(0, 8),
          buyerOrApplicant: decodeHtmlEntities(
            String(item.organisationName || 'UK Contracting Authority')
          ),
          hasArchitectAgent: false,
          contacts: restContacts,
          url: `https://www.contractsfinder.service.gov.uk/Notice/${encodeURIComponent(noticeUuid)}`,
          documents: [],
          submissionMethodDetails:
            typeof item.approachToMarket === 'string' && item.approachToMarket.trim()
              ? decodeHtmlEntities(item.approachToMarket)
              : undefined,
          procurementMethodDetails:
            typeof item.noticeType === 'string' && item.noticeType.trim()
              ? decodeHtmlEntities(item.noticeType)
              : undefined,
          tags: [
            stage === 'tender' ? 'Open Tender' : 'Pre-Tender / Planning',
            'Contracts Finder',
            ...cpvTokens.slice(0, 2),
          ],
          firstSeenAt: String(item.publishedDate || new Date().toISOString()),
        });
      }
    }

    return { items: Array.from(byId.values()) };
  } catch (err) {
    return {
      items: [],
      error: `Contracts Finder unavailable: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

/**
 * 3. Live GLA Planning London Datahub API (Zero API Key)
 * Fetches up to 1,000 recent London planning applications sorted by `last_updated: desc`,
 * filtering strictly to genuine RIBA / ARB architectural building works and excluding tree works,
 * telecom masts, signage ads, dropped kerbs, and routine condition-discharge submissions.
 */
function formatUkDdMmYyyy(d: Date): string {
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export async function fetchGlaPlanningLive(): Promise<{
  items: Opportunity[];
  error?: string;
}> {
  const endpoint = 'https://planningdata.london.gov.uk/api-guest/applications/_search';
  const now = new Date();
  const fromDate = new Date(now.getTime() - 120 * 86_400_000);
  const gteUk = formatUkDdMmYyyy(fromDate);
  const lteUk = formatUkDdMmYyyy(now);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        size: 1000,
        _source: [
          'lpa_app_no',
          'lpa_name',
          'description',
          'site_number',
          'site_name',
          'street_name',
          'postcode',
          'decision',
          'status',
          'valid_date',
          'last_updated',
          'url_planning_app',
          'application_type',
          'application_type_full',
        ],
        sort: [{ valid_date: { order: 'desc' } }],
        query: {
          bool: {
            must: [
              {
                simple_query_string: {
                  query:
                    'extension | loft | mansard | refurbishment | residential | dwelling | listed | basement | dormer | rebuild | conversion',
                  fields: ['description'],
                },
              },
              {
                range: {
                  valid_date: {
                    gte: gteUk,
                    lte: lteUk,
                  },
                },
              },
            ],
          },
        },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(25_000),
    });

    if (!res.ok) {
      return {
        items: [],
        error: `GLA Planning London Datahub returned HTTP ${res.status}`,
      };
    }

    const json = await res.json();
    const hits = Array.isArray(json?.hits?.hits) ? json.hits.hits : [];
    const byId = new Map<string, Opportunity>();

    for (const hit of hits) {
      const src = hit?._source;
      if (!src) continue;

      const appNo = String(src.lpa_app_no || hit._id || '').trim();
      const borough = String(src.lpa_name || 'Greater London').trim();
      const description = decodeHtmlEntities(
        String(src.description || 'Residential architectural alteration.')
      );

      if (
        !isGenuineArchitecturalPlanningNotice(
          description,
          typeof src.application_type === 'string' ? src.application_type : null,
          typeof src.application_type_full === 'string' ? src.application_type_full : null
        )
      ) {
        continue;
      }

      const oppId = `gla-${(appNo || String(hit._id)).replace(/[^a-zA-Z0-9-]/g, '-')}`;
      if (byId.has(oppId)) continue;

      const addressParts = [src.site_number, src.site_name, src.street_name]
        .map((p) => (typeof p === 'string' ? p.trim() : ''))
        .filter((p) => p.length > 0 && p.toLowerCase() !== 'null');

      const postcode =
        typeof src.postcode === 'string' && src.postcode.trim().length > 0
          ? src.postcode.trim().toUpperCase()
          : undefined;

      const displayAddress =
        addressParts.length > 0
          ? `${addressParts.join(', ')}${borough ? `, ${borough}` : ''}`
          : postcode
            ? `${borough} (${postcode}) — Ref ${appNo}`
            : `${borough} Planning Application ${appNo}`;

      // Map decision / status cleanly
      const decLower = String(src.decision || '').toLowerCase();
      const statusLower = String(src.status || '').toLowerCase();
      let mappedStatus: Opportunity['status'] = 'pending';
      let decisionLabel = 'Pending';

      if (
        decLower.includes('approv') ||
        decLower.includes('grant') ||
        decLower.includes('permit') ||
        decLower.includes('allow')
      ) {
        mappedStatus = 'approved';
        decisionLabel = 'Approved';
      } else if (
        decLower.includes('refus') ||
        decLower.includes('reject') ||
        decLower.includes('dismiss')
      ) {
        mappedStatus = 'refused';
        decisionLabel = 'Refused';
      } else if (statusLower.includes('completed') && !decLower) {
        mappedStatus = 'approved';
        decisionLabel = 'Approved';
      }

      const registeredIso = parseSafeUkDate(src.valid_date, src.last_updated);

      const rawPortalUrl =
        typeof src.url_planning_app === 'string' && src.url_planning_app.trim().startsWith('http')
          ? src.url_planning_app.trim()
          : 'https://www.gov.uk/search-register-planning-decisions';

      const workType = classifyPlanningWorkType(description);

      const opp: Opportunity = {
        schemaVersion: '1.0.0',
        id: oppId,
        kind: 'planning',
        source: 'planningdata.london.gov.uk',
        sourceId: appNo || String(hit._id),
        title: displayAddress,
        summary: description,
        address: displayAddress,
        postcode: postcode || borough,
        geo: { lat: 51.5074, lng: -0.1278, borough },
        currency: 'GBP',
        deadline: registeredIso,
        status: mappedStatus,
        buyerOrApplicant: `${borough} Applicant (${appNo || 'GLA'})`,
        agent: 'See Borough Register',
        hasArchitectAgent: false,
        contacts: [],
        url: rawPortalUrl,
        documents: [],
        tags: [decisionLabel, borough, workType, 'GLA London Datahub'],
        firstSeenAt: registeredIso,
      };

      byId.set(oppId, opp);
    }

    return { items: Array.from(byId.values()) };
  } catch (err) {
    return {
      items: [],
      error: `GLA Planning London Datahub unavailable: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

// Short 5-minute in-memory cache for rapid cross-tab navigation while keeping live data fresh
let liveCache: { data: LiveFeedResult; expiresAt: number } | null = null;
const LIVE_CACHE_TTL_MS = 5 * 60 * 1000;

export async function fetchAllLiveOpportunities(options?: {
  forceRefresh?: boolean;
}): Promise<LiveFeedResult> {
  if (!options?.forceRefresh && liveCache && liveCache.expiresAt > Date.now()) {
    return liveCache.data;
  }

  const [ftsRes, cfRes, glaRes] = await Promise.all([
    fetchFindATenderLive(),
    fetchContractsFinderLive(),
    fetchGlaPlanningLive(),
  ]);

  const errors: string[] = [];
  if (ftsRes.error) errors.push(ftsRes.error);
  if (cfRes.error) errors.push(cfRes.error);
  if (glaRes.error) errors.push(glaRes.error);

  // Sort tenders so CPV 71* (Architecture, Engineering & Surveying) appears first ahead of general 45* construction
  const mergedTenders = [...cfRes.items, ...ftsRes.items].sort((a, b) => {
    const aArch = isArchitecturalCpv(a.cpvCodes) ? 0 : 1;
    const bArch = isArchitecturalCpv(b.cpvCodes) ? 0 : 1;
    if (aArch !== bArch) return aArch - bArch;
    const aOpen = a.procurementStage === 'tender' ? 0 : 1;
    const bOpen = b.procurementStage === 'tender' ? 0 : 1;
    if (aOpen !== bOpen) return aOpen - bOpen;
    return (b.firstSeenAt || '').localeCompare(a.firstSeenAt || '');
  });
  const combined = [...mergedTenders, ...glaRes.items];

  const payload: LiveFeedResult = {
    items: combined,
    errors,
    fetchedAt: new Date().toISOString(),
  };

  // Only cache if at least one stream succeeded
  if (combined.length > 0) {
    liveCache = {
      data: payload,
      expiresAt: Date.now() + LIVE_CACHE_TTL_MS,
    };
  }

  return payload;
}

export function clearLiveOpportunitiesCache(): void {
  liveCache = null;
}

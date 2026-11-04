import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compute30DayLeadVelocity,
  filterLeadsByQualificationStatus,
  isLeadQualified,
} from '../core/lead-analytics';
import { architectStore } from '../pipeline/enquiry-pipeline';
import type { ScoredLeadRecord } from '../core/schemas';

test('compute30DayLeadVelocity returns exactly 30 consecutive days with zero-filled empty dates', () => {
  const leads = architectStore.getLeads('demo-architect');
  const series = compute30DayLeadVelocity(leads, {
    referenceDate: new Date(),
  });

  assert.equal(series.length, 30, 'Must generate 30 daily data points');

  // Verify chronological ordering
  for (let i = 1; i < series.length; i++) {
    assert.ok(
      series[i].date > series[i - 1].date,
      `Dates must be strictly ascending: ${series[i - 1].date} -> ${series[i].date}`
    );
  }

  // Verify days without leads have 0 rather than undefined/NaN
  const zeroDays = series.filter((d) => d.totalLeads === 0);
  assert.ok(zeroDays.length >= 20, 'Days without leads must be represented with 0');
  for (const day of zeroDays) {
    assert.equal(day.qualifiedLeads, 0);
    assert.equal(day.excludedLeads, 0);
  }

  // Verify seeded demo-architect leads (3 qualified + 1 excluded) are accurately aggregated
  const totalCapturedInWindow = series.reduce((sum, d) => sum + d.totalLeads, 0);
  const totalQualifiedInWindow = series.reduce((sum, d) => sum + d.qualifiedLeads, 0);
  const totalExcludedInWindow = series.reduce((sum, d) => sum + d.excludedLeads, 0);

  assert.equal(totalCapturedInWindow, 4);
  assert.equal(totalQualifiedInWindow, 3);
  assert.equal(totalExcludedInWindow, 1);
});

test('compute30DayLeadVelocity safely handles missing or invalid timestamps and never counts excluded leads as qualified', () => {
  const baseLeads = architectStore.getLeads('demo-architect');
  const malformedLead = {
    ...baseLeads[0],
    id: 'lead-malformed-date',
    createdAt: 'not-a-valid-date',
    qualified: true,
  } as ScoredLeadRecord;

  const missingDateLead = {
    ...baseLeads[0],
    id: 'lead-missing-date',
    createdAt: '',
    qualified: true,
  } as ScoredLeadRecord;

  const series = compute30DayLeadVelocity([
    ...baseLeads,
    malformedLead,
    missingDateLead,
  ]);

  assert.equal(series.length, 30);
  const totalQualified = series.reduce((sum, d) => sum + d.qualifiedLeads, 0);
  assert.equal(totalQualified, 3, 'Malformed timestamps must be safely ignored');
});

test('filterLeadsByQualificationStatus filters All, Qualified, and Excluded without mutating input array', () => {
  const originalLeads = architectStore.getLeads('demo-architect');
  const snapshotCopy = JSON.stringify(originalLeads);

  const allLeads = filterLeadsByQualificationStatus(originalLeads, 'All');
  const qualifiedLeads = filterLeadsByQualificationStatus(originalLeads, 'Qualified');
  const excludedLeads = filterLeadsByQualificationStatus(originalLeads, 'Excluded');

  assert.equal(allLeads.length, 4);
  assert.equal(qualifiedLeads.length, 3);
  assert.equal(excludedLeads.length, 1);

  assert.ok(qualifiedLeads.every((l) => isLeadQualified(l) === true));
  assert.ok(excludedLeads.every((l) => isLeadQualified(l) === false));
  assert.equal(excludedLeads[0].submission.name, 'Dan Miller');

  // Ensure original array was not mutated
  assert.equal(JSON.stringify(originalLeads), snapshotCopy);
});

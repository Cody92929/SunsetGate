export function txState(tx) {
  const state = tx.lifecycle?.state;
  const status = (tx.statusName ?? tx.status_name ?? '').toUpperCase();
  const execution = tx.txExecutionResultName;
  if (state === 'finalized' || status === 'FINALIZED') return execution === 'FINISHED_WITH_RETURN' ? 'finalized' : 'failed';
  if (state === 'canceled' || ['UNDETERMINED','CANCELED'].includes(status)) return 'failed';
  return 'pending';
}
export function releaseStatus(release) {
  return !release ? 'AWAITING RELEASE' : !release.review ? 'PENDING REVIEW' : release.review.verdict;
}
export function gateSummary(policy, releases) {
  const rows = policy.config.sdks.map(sdk => ({sdk, release: releases[policy.latest[sdk.id]]}));
  const ready = rows.filter(r => releaseStatus(r.release) === 'READY').length;
  return {rows, ready, required:rows.length, cleared:ready === rows.length && rows.length > 0};
}
export const reasonText = {
  SOURCE_UNAVAILABLE_OR_ALTERED:'Pinned evidence could not be verified. Publish accessible sources with matching content hashes.',
  NO_COVERED_CODE_CHANGE:'No source changes in the covered flow. Documentation alone cannot prove migration.',
  LEGACY_ENDPOINT_IN_COVERED_SOURCE:'The legacy endpoint still appears in a covered source file.',
  REVIEW_INCOMPLETE:'The semantic review did not produce complete, grounded proof.',
  CRITERIA_REVIEW:'Source changes and covered call sites were assessed against the pinned policy.'
};

export function hasIssues(d) {
  return (
    (d.unlabeled_inputs?.length || 0) > 0 ||
    (d.images_without_alt?.length || 0) > 0 ||
    !d.semantic_elements?.main ||
    (!!d.mixed_content && d.mixed_content.length > 0) ||
    !d.security?.content_security_policy
  );
}

export function sectionHasIssues(arr) {
  return arr.some((n) => hasIssues(n));
}

export function issueScore(d) {
  const unlabeled = d.unlabeled_inputs?.length || 0;
  const noAlt = d.images_without_alt?.length || 0;
  const mixed = d.mixed_content?.length || 0;
  const noCSP = d.security?.content_security_policy ? 0 : 1;
  const heading = d.heading_issues?.length || 0;
  const isError = /^4|^5/.test(String(d.status_code)) ? 1 : 0;
  return unlabeled + noAlt + mixed + noCSP + heading + isError;
}

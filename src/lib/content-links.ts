// Public citations can originate in editable guides as well as local files.
export function isGovernmentLink(value: unknown): value is string {
  if (typeof value !== "string" || !/^https:\/\//i.test(value) || /[\s\\]/.test(value)) return false;
  const url = URL.parse(value);
  return !!url && !url.username && !url.password && !url.port &&
    /^(?:[a-z0-9][a-z0-9-]*\.)+gov\.kh$/.test(url.hostname);
}

export function governmentSources(values: unknown[]) {
  return [...new Set(values.flat().filter(isGovernmentLink))];
}

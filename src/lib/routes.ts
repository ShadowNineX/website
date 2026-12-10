export const normalizeRoutePath = (path: string) => {
  let normalized = path;
  if (normalized.endsWith("/index.html")) {
    normalized = normalized.slice(0, -"index.html".length);
  } else if (normalized.endsWith(".html")) {
    normalized = normalized.slice(0, -".html".length);
  }

  let end = normalized.length;
  while (end > 0 && normalized[end - 1] === "/") end--;

  return normalized.slice(0, end) || "/";
};

export const canonicalUrlForPath = (path: string, baseUrl: URL) => {
  const canonicalPath = normalizeRoutePath(path);

  return canonicalPath === "/"
    ? baseUrl.origin
    : new URL(canonicalPath, baseUrl).href;
};

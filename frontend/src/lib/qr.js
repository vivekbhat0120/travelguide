export function getSlugFromCode(code) {
  if (!code) return "sirsi-retreat";

  try {
    const url = new URL(code);
    const match = url.pathname.match(/^\/r\/([^/]+)\/?$/);
    if (match) return decodeURIComponent(match[1]);
  } catch {
    // A plain code is fine — use the default resort guide.
  }

  return "sirsi-retreat";
}

export function getDisplayCode(code) {
  if (!code) return "Demo scan";

  try {
    const url = new URL(code);
    return url.pathname.replace(/\/$/, "") || url.hostname;
  } catch {
    return code.length > 28 ? `${code.slice(0, 28)}…` : code;
  }
}

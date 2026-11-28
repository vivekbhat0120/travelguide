// Dev-only: browser extensions add attributes to the DOM before React hydrates,
// which produces hydration-mismatch errors for markup our app never rendered.
// This runs after the HTML is loaded but before hydration (see Next.js's
// instrumentation-client convention) and strips only the known injected markers.
// It must never run in production, and it deliberately does not use a blanket
// suppressHydrationWarning, so genuine mismatches are still reported.
if (process.env.NODE_ENV !== "production") {
  const EXACT_ATTRIBUTES = new Set(["cz-shortcut-listen"]);
  const PREFIXES = ["bis_"];
  const PROCESSED_PATTERN = /^__processed_[0-9a-f-]+__$/i;

  function isInjectedAttribute(name: string): boolean {
    return (
      EXACT_ATTRIBUTES.has(name) ||
      PREFIXES.some((prefix) => name.startsWith(prefix)) ||
      PROCESSED_PATTERN.test(name)
    );
  }

  function stripInjectedAttributes(element: Element): void {
    for (const attribute of Array.from(element.attributes)) {
      if (isInjectedAttribute(attribute.name)) {
        element.removeAttribute(attribute.name);
      }
    }
  }

  function cleanDocument(): void {
    document.querySelectorAll("*").forEach(stripInjectedAttributes);
  }

  cleanDocument();

  // Some extensions re-apply their markers after the initial sweep.
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type !== "attributes" || !record.attributeName) continue;
      if (isInjectedAttribute(record.attributeName)) {
        stripInjectedAttributes(record.target as Element);
      }
    }
  }).observe(document.documentElement, { attributes: true, subtree: true });
}

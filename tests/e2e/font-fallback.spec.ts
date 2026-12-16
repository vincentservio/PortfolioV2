import { expect, test, type Page } from "@playwright/test";

// REVAMP_05.1: until Geist Sans arrives on a first visit, text is drawn in the
// "Geist Fallback" faces (src/styles/_fonts.scss), sized per weight to Geist's
// widths. If they drift, lines wrap differently in the two fonts and the page
// moves when Geist loads (the Overview measured CLS 0.21 at 1440 × 900 before).
// Measured on the real text of each page, so it holds for any content.

const FALLBACK_FAMILY = "Geist Fallback";
// The faces were sized to within 0.5% of Geist; 2% catches real drift (a font
// update, a lost face) without depending on one sentence's wrapping.
const TOLERANCE = 0.02;

// Playwright's Windows WebKit resolves local() only by family name ("Arial"),
// never by face name ("Arial Bold", "Arial-BoldMT"); measured on a blank page
// (REVAMP_05.1). The face's weight then picks Arial Bold for 600 and 700, which
// match, but Arial Regular for the medium face (450–549), which is sized for
// Bold, so medium text there is about 7% narrower. Not Safari: Safari's local()
// lookup has not been tested. Every other weight is still checked in WebKit.
const WEBKIT_FAMILY_ONLY_WEIGHTS = new Set(["500"]);

async function measureWidthRatios(page: Page) {
  return page.evaluate(async (fallbackFamily) => {
    const geistFamily = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-geist-sans")
      .trim();
    await Promise.all(
      ["400", "500", "600", "700"].map((weight) =>
        document.fonts.load(`${weight} 16px "${fallbackFamily}"`),
      ),
    );
    await document.fonts.ready;
    const faces = [...document.fonts].filter((face) => face.family.includes(fallbackFamily));

    const measure = (text: string, style: CSSStyleDeclaration, family: string) => {
      const probe = document.createElement("span");
      probe.textContent = text;
      Object.assign(probe.style, {
        position: "absolute",
        whiteSpace: "nowrap",
        visibility: "hidden",
        fontFamily: family,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        letterSpacing: style.letterSpacing,
        textTransform: style.textTransform,
      });
      document.body.append(probe);
      const width = probe.getBoundingClientRect().width;
      probe.remove();
      return width;
    };

    // Every visible element with its own text, outside code (Geist Mono).
    const totals: Record<string, { geist: number; fallback: number }> = {};
    for (const element of document.querySelectorAll("body *")) {
      if (element.closest("pre, code, kbd, samp, svg, script, style")) continue;
      if (element.getClientRects().length === 0) continue;
      const text = [...element.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? "")
        .join("")
        .trim();
      if (text.length < 4) continue;
      const style = getComputedStyle(element);
      const total = (totals[style.fontWeight] ??= { geist: 0, fallback: 0 });
      total.geist += measure(text, style, geistFamily);
      total.fallback += measure(text, style, `"${fallbackFamily}"`);
    }
    return {
      bodyFontFamily: getComputedStyle(document.body).fontFamily,
      faceStatuses: faces.map((face) => `${face.weight}: ${face.status}`),
      ratios: Object.fromEntries(
        Object.entries(totals).map(([weight, total]) => [weight, total.fallback / total.geist]),
      ),
    };
  }, FALLBACK_FAMILY);
}

for (const route of ["/", "/resume"]) {
  test(`${route}: the fallback font takes Geist's width at every weight`, async ({
    page,
    browserName,
  }) => {
    await page.goto(route);
    const { bodyFontFamily, faceStatuses, ratios } = await measureWidthRatios(page);

    // The fallback comes straight after Geist in the font stack.
    // Engines differ in quoting family names (Firefox writes none).
    expect(bodyFontFamily).toMatch(/^"?[\w-]+"?, "?Geist Fallback"?, /);
    // All four faces resolved to an installed font (Arial or Liberation Sans).
    expect(faceStatuses).toHaveLength(4);
    for (const status of faceStatuses) expect(status).toMatch(/: loaded$/);

    expect(Object.keys(ratios).length).toBeGreaterThan(0);
    for (const [weight, ratio] of Object.entries(ratios)) {
      if (browserName === "webkit" && WEBKIT_FAMILY_ONLY_WEIGHTS.has(weight)) {
        test.info().annotations.push({
          type: "not checked",
          description: `weight ${weight} (${ratio.toFixed(4)}): WebKit local() family-only lookup`,
        });
        continue;
      }
      expect(
        Math.abs(ratio - 1),
        `weight ${weight}: fallback/Geist width ${ratio.toFixed(4)}`,
      ).toBeLessThanOrEqual(TOLERANCE);
    }
  });
}

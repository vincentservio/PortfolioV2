import { ESLint } from "eslint";
import { beforeAll, describe, expect, it } from "vitest";

// Runs the real ESLint configuration against small JSX snippets, so the rules
// that keep copy in YAML cannot be weakened without a failing test.

const COPY_RULES = new Set(["react/jsx-no-literals", "no-restricted-syntax"]);
// Not written to disk; the path only selects the src/**/*.tsx config block.
const PROBE_FILE_PATH = "src/app/copy-rules-probe.tsx";

const eslint = new ESLint();

async function findCopyViolations(jsx: string): Promise<string[]> {
  const source = `export function Probe({ label }: { label: string }) {\n  return ${jsx};\n}\n`;
  const [result] = await eslint.lintText(source, { filePath: PROBE_FILE_PATH });
  const messages = result?.messages ?? [];
  return messages.flatMap((message) =>
    message.ruleId && COPY_RULES.has(message.ruleId) ? [message.ruleId] : [],
  );
}

// These tests check which rules fire, not how fast ESLint is. The first lint
// loads the whole configuration (about 2–3 s when the machine is idle), but under
// heavy load (a build or other test suites running) it was measured above 30 s
// once in BUILD_ORDER_09, so the warm-up and each test get generous limits.
describe("YAML copy lint rules", { timeout: 20_000 }, () => {
  beforeAll(async () => {
    await eslint.lintText("", { filePath: PROBE_FILE_PATH });
  }, 90_000);

  it.each([
    ["literal JSX text", "<p>Hello there</p>"],
    ["a literal aria-label", '<nav aria-label="Main navigation" />'],
    ["a literal alt", '<img alt="Profile photo" src={label} />'],
    ["a literal title", '<abbr title="Application programming interface">{label}</abbr>'],
    ["a literal placeholder", '<input placeholder="Search projects" aria-label={label} />'],
    ["an expression literal", '<nav aria-label={"Main navigation"} />'],
    ["a template literal with text", "<img alt={`Photo of ${label}`} src={label} />"],
  ])("rejects %s", async (_description, jsx) => {
    expect(await findCopyViolations(jsx)).not.toEqual([]);
  });

  it.each([
    ["copy passed through props", "<nav aria-label={label}><p>{label}</p></nav>"],
    ["an empty alt for a decorative image", '<img alt="" src={label} />'],
    [
      "technical attribute values",
      '<a href="/resume" className="navigationLink" rel="noopener">{label}</a>',
    ],
    ["id references", '<section aria-labelledby="profile-name" id="profile">{label}</section>'],
    ["a template literal made only of content", "<img alt={`${label}`} src={label} />"],
    ["allowed punctuation", "<p>{label} · {label}</p>"],
  ])("allows %s", async (_description, jsx) => {
    expect(await findCopyViolations(jsx)).toEqual([]);
  });
});

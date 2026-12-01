import { describe, expect, it } from "vitest";

import { ContentError, parseContent } from "./parseContent";
import { profileSchema } from "./schemas";

const FILE_PATH = "content/data/profile.yaml";

const VALID_PROFILE_YAML = `
name: Ada Example
professionalTitle: Software Engineer
headline: I build reliable software.
introduction: Builds things.
availability:
  isOpenToOpportunities: true
  label: Open to opportunities
portrait:
  src: /images/portrait.jpg
  alt: Ada Example
engineeringPhilosophy: Understand before building.
`;

describe("parseContent", () => {
  it("returns typed content when the YAML matches the schema", () => {
    const profile = parseContent(FILE_PATH, VALID_PROFILE_YAML, profileSchema);

    expect(profile.name).toBe("Ada Example");
    expect(profile.availability.label).toBe("Open to opportunities");
  });

  it("names the file and every invalid field when validation fails", () => {
    const source = `
name: ""
professionalTitle: Software Engineer
introduction: 42
`;

    expect(() => parseContent(FILE_PATH, source, profileSchema)).toThrow(ContentError);

    try {
      parseContent(FILE_PATH, source, profileSchema);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      expect(message).toContain(FILE_PATH);
      expect(message).toMatch(/- name: must not be empty/);
      expect(message).toMatch(/- introduction: .*expected string/);
      expect(message).toMatch(/- availability: .*expected object/);
    }
  });

  it("rejects unknown keys so typos are not silently ignored", () => {
    const source = `${VALID_PROFILE_YAML}profesionalTitle: Typo\n`;

    expect(() => parseContent(FILE_PATH, source, profileSchema)).toThrow(/profesionalTitle/);
  });

  it("reports YAML syntax errors with the file path and position", () => {
    const source = "name: [unclosed\n";

    expect(() => parseContent(FILE_PATH, source, profileSchema)).toThrow(
      `${FILE_PATH}: invalid YAML`,
    );
    expect(() => parseContent(FILE_PATH, source, profileSchema)).toThrow(/line 2, column 1/);
  });

  it("rejects duplicate keys instead of keeping the last value", () => {
    const source = `${VALID_PROFILE_YAML}name: Second Name\n`;

    expect(() => parseContent(FILE_PATH, source, profileSchema)).toThrow(/invalid YAML/);
  });

  it("explains a missing file root as a whole-file error", () => {
    expect(() => parseContent(FILE_PATH, "", profileSchema)).toThrow(/\(file root\)/);
  });
});

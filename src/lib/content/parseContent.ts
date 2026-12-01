import { parse, YAMLParseError } from "yaml";
import type { z } from "zod";

export class ContentError extends Error {
  override name = "ContentError";
}

/**
 * Parses YAML source and validates it against a schema.
 * `filePath` is used only to make error messages point at the right file.
 */
export function parseContent<Schema extends z.ZodType>(
  filePath: string,
  source: string,
  schema: Schema,
): z.output<Schema> {
  let parsedYaml: unknown;
  try {
    parsedYaml = parse(source, { prettyErrors: true });
  } catch (error) {
    if (error instanceof YAMLParseError) {
      throw new ContentError(`${filePath}: invalid YAML\n${error.message}`);
    }
    throw error;
  }

  const result = schema.safeParse(parsedYaml);
  if (!result.success) {
    const issueLines = result.error.issues.map((issue) => {
      const fieldPath = issue.path.length > 0 ? issue.path.join(".") : "(file root)";
      return `  - ${fieldPath}: ${issue.message}`;
    });
    throw new ContentError(`${filePath}: invalid content\n${issueLines.join("\n")}`);
  }

  return result.data;
}

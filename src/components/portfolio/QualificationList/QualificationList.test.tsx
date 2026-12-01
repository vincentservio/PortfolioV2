import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QualificationList } from "./QualificationList";

describe("QualificationList", () => {
  it("shows each record with only the details it has", () => {
    render(
      <QualificationList
        items={[
          {
            id: "cert",
            title: "Certification",
            source: "Issuer",
            date: "Jun 2025",
            link: { href: "https://example.com/verify/1", label: "View credential" },
          },
          { id: "degree", title: "Degree", source: "University" },
        ]}
      />,
    );

    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(screen.getByText("Jun 2025")).toBeDefined();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "View credential" }).getAttribute("href")).toBe(
      "https://example.com/verify/1",
    );
  });
});

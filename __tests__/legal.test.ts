import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { ReviewNote } from "@/components/policy";
import {
  COMPANY,
  PLACEHOLDER_PREFIX,
  POLICY_STATUS,
  PRODUCTS,
  joinNames,
  productNames,
  productList,
} from "@/app/lib/legal";

const root = join(__dirname, "..");

const LEGAL_SOURCES = [
  "app/lib/legal.ts",
  "app/terms/page.tsx",
  "app/privacy/page.tsx",
  "app/refunds/page.tsx",
  "app/legal/page.tsx",
];

const read = (relativePath: string) =>
  readFileSync(join(root, relativePath), "utf8");

/** Source text with line wrapping collapsed, so assertions about prose are not
 *  sensitive to where the formatter happened to break a line. */
const readProse = (relativePath: string) =>
  read(relativePath).replace(/\s+/g, " ");

describe("legal pages", () => {
  // Product names belong in legal.ts, not hardcoded into page copy. A
  // hardcoded list is how the homepage JSON-LD ended up advertising a product
  // that no longer exists. `allowed` covers clauses that genuinely apply to a
  // single product, where naming it is the point.
  const DRY_SOURCES = [
    {
      path: "app/terms/page.tsx",
      allowed: ["ScanSafeguard", "SellAvant"], // #authorized-testing, #third-party
    },
    {
      // #retention names SellAvant for the Amazon buyer PII carve-out. The
      // other two appear only inside ReviewNote callouts and should drop off
      // this list once those are resolved.
      path: "app/privacy/page.tsx",
      allowed: ["SellAvant", "ScanSafeguard", "MyAwesomeResume"],
    },
    { path: "app/page.tsx", allowed: [] },
    { path: "app/legal/page.tsx", allowed: [] },
  ];

  it.each(DRY_SOURCES)(
    "does not hardcode product names in $path",
    ({ path, allowed }) => {
      expect(PRODUCTS.length).toBeGreaterThan(0);
      const contents = read(path);
      for (const product of PRODUCTS) {
        if (allowed.includes(product.name)) continue;
        expect(contents).not.toContain(product.name);
      }
    },
  );

  it("separates launched products from those still in development", () => {
    expect(productNames("live")).toEqual(["MyAwesomeResume"]);
    expect(joinNames(productNames("early-access", "in-development"))).toBe(
      "SellAvant and ScanSafeguard",
    );
    for (const product of PRODUCTS) {
      expect(["live", "early-access", "in-development"]).toContain(
        product.status,
      );
    }
  });

  it("formats the product list with an Oxford comma", () => {
    expect(productList()).toBe(
      "SellAvant, ScanSafeguard, and MyAwesomeResume",
    );
  });

  it("names Farvision LLC as the merchant of record on the refund page", () => {
    expect(readProse("app/refunds/page.tsx")).toContain("merchant of record");
    expect(COMPANY.statementDescriptor).toBe("FARVISION LLC");
  });

  describe("ReviewNote visibility", () => {
    const original = process.env.VERCEL_ENV;
    afterEach(() => {
      process.env.VERCEL_ENV = original;
    });

    it("renders nothing in production", () => {
      process.env.VERCEL_ENV = "production";
      expect(ReviewNote({ children: "unreviewed" })).toBeNull();
    });

    it("renders on preview deployments and locally", () => {
      process.env.VERCEL_ENV = "preview";
      expect(ReviewNote({ children: "unreviewed" })).not.toBeNull();

      delete process.env.VERCEL_ENV;
      expect(ReviewNote({ children: "unreviewed" })).not.toBeNull();
    });
  });

  it("keeps the customer-facing arbitration notice out of the hidden styling", () => {
    const contents = read("app/terms/page.tsx");
    expect(contents).toContain('className="policy-notice"');
    // A legal disclosure must never be styled as a drafting marker, or it
    // disappears in production along with them.
    expect(contents).not.toContain('className="policy-review"');
  });

  it("blocks publishing while legal placeholders remain", () => {
    // Two kinds of unfinished business block publication: TODO values, and
    // ReviewNote callouts awaiting counsel. Both render on the live page.
    const outstanding = LEGAL_SOURCES.flatMap((source) =>
      read(source)
        .split("\n")
        .map((line, index) => ({ source, line: index + 1, text: line.trim() }))
        .filter(
          (entry) =>
            entry.text.includes(PLACEHOLDER_PREFIX) ||
            entry.text.includes("<ReviewNote>"),
        )
        // The marker's own declaration and the comments describing it are not
        // themselves placeholders.
        .filter(
          (entry) =>
            !entry.text.includes("PLACEHOLDER_PREFIX") &&
            !entry.text.startsWith("*") &&
            !entry.text.startsWith("//"),
        ),
    );

    if (POLICY_STATUS === "published") {
      expect(
        outstanding,
        `Set POLICY_STATUS back to "draft" or resolve these placeholders:\n${outstanding
          .map((entry) => `  ${entry.source}:${entry.line}`)
          .join("\n")}`,
      ).toEqual([]);
    } else {
      // Still in draft: placeholders are expected. This branch exists so the
      // count is visible in test output rather than silently forgotten.
      expect(outstanding.length).toBeGreaterThan(0);
    }
  });
});

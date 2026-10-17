import { describe, expect, it } from "vitest";
import { ok } from "@/domain/result";
import { pullAllPages } from "./sync";
import type { EgestorPage } from "./types";

describe("pullAllPages", () => {
  it("merges all pages", async () => {
    const pages: EgestorPage<{ id: number }>[] = [
      {
        total: 3,
        per_page: 50,
        current_page: 1,
        last_page: 2,
        next_page_url: null,
        prev_page_url: null,
        from: 1,
        to: 2,
        data: [{ id: 1 }, { id: 2 }],
      },
      {
        total: 3,
        per_page: 50,
        current_page: 2,
        last_page: 2,
        next_page_url: null,
        prev_page_url: null,
        from: 3,
        to: 3,
        data: [{ id: 3 }],
      },
    ];

    const result = await pullAllPages(async ({ page }) => {
      const envelope = pages[page - 1];
      if (!envelope) {
        throw new Error("unexpected page");
      }
      return ok(envelope);
    }, {});

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.items).toHaveLength(3);
      expect(result.value.pagesFetched).toBe(2);
      expect(result.value.total).toBe(3);
    }
  });
});

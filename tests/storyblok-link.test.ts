import { describe, expect, it } from "vitest";
import { resolveLink } from "../app/utils/storyblokLink";

describe("resolveLink", () => {
  it("turns story links into site paths", () => {
    expect(resolveLink({ id: "u", linktype: "story", cached_url: "motors/" })).toBe("/motors");
    expect(resolveLink({ id: "u", linktype: "story", cached_url: "motors/porsche-9912-turbo" })).toBe(
      "/motors/porsche-9912-turbo"
    );
  });

  it("prefers the resolved story slug", () => {
    expect(
      resolveLink({ id: "u", linktype: "story", cached_url: "old", story: { full_slug: "motors/" } })
    ).toBe("/motors");
  });

  it("maps the home story to /", () => {
    expect(resolveLink({ id: "u", linktype: "story", cached_url: "home" })).toBe("/");
  });

  it("keeps URLs and builds mailto links", () => {
    expect(resolveLink({ linktype: "url", url: "https://example.com" })).toBe("https://example.com");
    expect(resolveLink({ linktype: "email", email: "a@b.cz" })).toBe("mailto:a@b.cz");
  });

  it("returns an empty string for empty links", () => {
    expect(resolveLink(undefined)).toBe("");
    expect(resolveLink({ id: "", linktype: "story", cached_url: "" })).toBe("");
  });
});

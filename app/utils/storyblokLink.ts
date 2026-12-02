import type { SbMultilink } from "../types/storyblok";

/** Href of a Storyblok link field; "" when the link is empty. */
export function resolveLink(link?: SbMultilink | null): string {
  if (!link) return "";
  if (link.linktype === "url" || link.linktype === "asset") {
    return link.url || link.cached_url || "";
  }
  if (link.linktype === "email") return link.email ? `mailto:${link.email}` : "";

  const slug = (link.story?.full_slug ?? link.cached_url ?? "").replace(/^\/+|\/+$/g, "");
  if (!slug) return link.id ? "/" : "";
  return slug === "home" ? "/" : `/${slug}`;
}

import { useEffect } from "react";

/**
 * Sets the page <title> and the <meta name="description"> tag client-side.
 * Mirrors the manual setMeta pattern already used by ProductDetail so every
 * route can carry its own description without adding a helmet dependency.
 */
function setMetaDescription(content: string) {
  let el = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.name = "description";
    document.head.appendChild(el);
  }
  el.content = content;
}

export function usePageMeta({ title, description }: { title?: string; description?: string }) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) setMetaDescription(description);
  }, [title, description]);
}

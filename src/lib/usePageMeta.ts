import { useEffect } from "react";

const SITE = "https://botify.life";

function setTag(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

function setJsonLd(data: object | null) {
  const id = "page-jsonld";
  document.getElementById(id)?.remove();
  if (!data) return;
  const s = document.createElement("script");
  s.id = id;
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(data);
  document.head.appendChild(s);
}

/** Sets title, description, canonical, og/twitter tags and optional JSON-LD per page. */
export function usePageMeta({
  title, description, image, type = "website", jsonLd = null,
}: { title?: string; description?: string; image?: string; type?: string; jsonLd?: object | null }) {
  const key = JSON.stringify(jsonLd);
  useEffect(() => {
    const url = SITE + window.location.pathname;
    setCanonical(url);
    setTag("property", "og:url", url);
    setTag("property", "og:type", type);
    if (title) {
      document.title = title;
      setTag("property", "og:title", title);
      setTag("name", "twitter:title", title);
    }
    if (description) {
      setTag("name", "description", description);
      setTag("property", "og:description", description);
      setTag("name", "twitter:description", description);
    }
    const img = image ?? `${SITE}/og-image.jpg`;
    setTag("property", "og:image", img);
    setTag("name", "twitter:image", img);
    setJsonLd(jsonLd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, image, type, key]);
}

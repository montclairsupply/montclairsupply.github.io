// Per-route head() metadata; every content route calls this with its own title and description.
export function pageMeta(title: string, description: string) {
  const full = `${title} | Montclair Supply`;
  return [
    { title: full },
    { name: "description", content: description },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

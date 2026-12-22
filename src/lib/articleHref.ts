// Handwritten pieces are writing, under /articles; AI-assisted ones are
// project docs, under /docs.
export function isDoc(data: { handwritten?: boolean }): boolean {
  return !data.handwritten;
}

export function articleHref(slug: string, data: { handwritten?: boolean }): string {
  return `${isDoc(data) ? "/docs" : "/articles"}/${slug}`;
}

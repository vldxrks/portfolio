export function productUrlPath(slug: string) {
  return `/menu/${slug}/`
}

export function publicationUrl(base: string, route: string) {
  return new URL(route.slice(1), base).href
}

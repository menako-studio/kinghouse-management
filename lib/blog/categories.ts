// Blog category slugs (as stored on each post) and the labels the journal shows.
export const BLOG_CATEGORIES = [
  { slug: "owner-tips", label: "Owner insights" },
  { slug: "airbnb-seo", label: "Airbnb SEO" },
  { slug: "revenue-management", label: "Yield and revenue" },
  { slug: "jabodetabek-guide", label: "Area guides" },
  { slug: "guest-experience", label: "Guest stays" },
] as const

export const blogCategoryLabel = (slug: string) => BLOG_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug

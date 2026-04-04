export function getSiteUrl(): string {
  const siteUrl = process.env.TONSKILLS_SITE_URL?.trim();
  if (!siteUrl) {
    throw new Error("TONSKILLS_SITE_URL is required to generate llms and sitemap outputs.");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(siteUrl);
  } catch {
    throw new Error(`TONSKILLS_SITE_URL must be a valid absolute URL. Received: ${siteUrl}`);
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error(`TONSKILLS_SITE_URL must use http or https. Received: ${siteUrl}`);
  }

  parsedUrl.hash = "";
  parsedUrl.search = "";

  return parsedUrl.toString().replace(/\/$/, "");
}

export function toAbsoluteUrl(pathname: string, siteUrl = getSiteUrl()): string {
  return new URL(pathname, `${siteUrl}/`).toString();
}

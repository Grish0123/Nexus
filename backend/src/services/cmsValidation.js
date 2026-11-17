const TOP_LEVEL_FIELDS = new Set([
  "aboutHeroSlides", "aboutJourneyImages", "admissionRequirements", "admissionSteps", "admissionVideo",
  "careerItems", "careerPhotos", "clubs", "contactCampuses", "courseDetails", "courses", "faqs",
  "galleryAlbums", "homeAbout", "homeAdvantages", "homeHeroSlides", "homeMoments", "homeStats",
  "identity", "leadership", "mapEmbedUrl", "notices", "pageHeroes", "schoolName", "socialLinks", "tagline", "testimonials"
]);

const ITEM_FIELDS = new Set([
  "address", "answer", "attachments", "author", "category", "content", "copy", "date", "description", "duration",
  "email", "eyebrow", "image", "image_url", "images", "label", "message", "name", "number", "phone", "platform_name",
  "quote", "requirement", "schoolName", "slug", "step_number", "subtitle", "tagline", "text", "title", "type", "url", "website", "id", "uuid", "slideId",
  "key", "heroEyebrow", "heroTitle", "heroCopy", "heroImage", "introEyebrow", "introTitle", "introCopy", "benefitOneTitle",
  "benefitOneImage", "benefitOneItems", "benefitTwoTitle", "benefitTwoImage", "benefitTwoItems", "bottomSectionEyebrow",
  "bottomSectionTitle", "bottomSectionImage", "bottomSectionItems", "extraSectionOneEyebrow", "extraSectionOneTitle", "extraSectionOneImage",
  "extraSectionOneItems", "extraSectionTwoEyebrow", "extraSectionTwoTitle", "extraSectionTwoImage", "extraSectionTwoItems", "finalEyebrow",
  "finalTitle", "finalCopy"
]);

const URL_FIELDS = new Set(["attachments", "heroImage", "image", "image_url", "mapEmbedUrl", "url", "website"]);
const MAX_ITEMS = 100;
const MAX_STRING = 20_000;

function isSafeUrl(value, field, allowedMediaOrigins) {
  if (value === "") return true;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") && !value.includes("..")) return true;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (["url", "website"].includes(field)) return true;
    if (field === "mapEmbedUrl") return url.hostname.endsWith("google.com") || url.hostname.endsWith("googleapis.com");
    return allowedMediaOrigins.includes(url.origin);
  } catch { return false; }
}

function assertSafeText(value, path) {
  if (typeof value !== "string" || value.length > MAX_STRING) throw new Error(`Invalid ${path}`);
  if (/[<>]/.test(value)) throw new Error(`HTML is not allowed in ${path}`);
}

function validateItem(item, path, allowedMediaOrigins) {
  if (!item || Array.isArray(item) || typeof item !== "object") throw new Error(`Invalid ${path}`);
  for (const [key, value] of Object.entries(item)) {
    if (!ITEM_FIELDS.has(key)) throw new Error(`Unexpected field ${path}.${key}`);
    assertSafeText(value, `${path}.${key}`);
    if (URL_FIELDS.has(key) && !isSafeUrl(value, key, allowedMediaOrigins)) throw new Error(`Unsafe URL in ${path}.${key}`);
    if (key === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error(`Invalid email in ${path}`);
  }
}

function validateList(value, key, allowedMediaOrigins) {
  if (!Array.isArray(value) || value.length > MAX_ITEMS) throw new Error(`Invalid ${key}`);
  value.forEach((item, index) => validateItem(item, `${key}[${index}]`, allowedMediaOrigins));
}

function validateCms(data, { allowedMediaOrigins = [] } = {}) {
  if (!data || Array.isArray(data) || typeof data !== "object") throw new Error("CMS payload must be an object");
  for (const key of Object.keys(data)) if (!TOP_LEVEL_FIELDS.has(key)) throw new Error(`Unexpected CMS field ${key}`);
  for (const [key, value] of Object.entries(data)) {
    if (["admissionVideo", "mapEmbedUrl"].includes(key)) {
      assertSafeText(value, key);
      if (!isSafeUrl(value, key, allowedMediaOrigins)) throw new Error(`Unsafe URL in ${key}`);
    } else if (["schoolName", "tagline"].includes(key)) {
      assertSafeText(value, key);
    } else if (["identity", "homeAbout"].includes(key)) {
      validateItem(value, key, allowedMediaOrigins);
    } else if (key === "pageHeroes") {
      if (!value || Array.isArray(value) || typeof value !== "object") throw new Error("Invalid pageHeroes");
      if (Object.keys(value).length > 20) throw new Error("Too many page heroes");
      for (const [heroKey, hero] of Object.entries(value)) {
        if (!/^[a-z0-9-]{1,50}$/i.test(heroKey)) throw new Error("Invalid page hero key");
        validateItem(hero, `pageHeroes.${heroKey}`, allowedMediaOrigins);
      }
    } else {
      validateList(value, key, allowedMediaOrigins);
    }
  }
  return data;
}

module.exports = { validateCms };

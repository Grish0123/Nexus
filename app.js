const localServerOrigin = "http://localhost:5173";
const remoteApiOrigin = "https://api.nexus.edu.np";
const runningFromFile = () => typeof window !== "undefined" && window.location.protocol === "file:";
const runningFromLocalhost = () => typeof window !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
const apiBase = runningFromFile() ? localServerOrigin : (runningFromLocalhost() ? "" : remoteApiOrigin);
const apiEndpointBase = runningFromFile()
  ? `${localServerOrigin}/api`
  : (runningFromLocalhost() ? "/api" : remoteApiOrigin);

const api = {
  config: `${apiEndpointBase}/school-config/`,
  home: `${apiEndpointBase}/home-page/`,
  notices: `${apiEndpointBase}/notices/`,
  courses: `${apiEndpointBase}/courses-page/`,
  clubs: `${apiEndpointBase}/clubs-page/`,
  memories: `${apiEndpointBase}/memories-page/`,
  social: `${apiEndpointBase}/social-links/`,
  about: `${apiEndpointBase}/aboutus-page/`,
  admission: `${apiEndpointBase}/admission-page/`,
  faqs: `${apiEndpointBase}/contact-faqs/`,
  noticeHero: `${apiEndpointBase}/notices-hero-image/`,
  careerHero: `${apiEndpointBase}/career-hero-image/`,
  cms: runningFromFile() || runningFromLocalhost() ? `${apiBase}/cms` : "cms-data.json"
};

const routes = [
  ["Home", "/"],
  ["About", "/about"],
  ["Admission", "/admissions"],
  ["Notices", "/notices"],
  ["Gallery", "/gallery"],
  ["Courses", "/courses"],
  ["Clubs", "/clubs"],
  ["Careers", "/careers"],
  ["Contact", "/contact"]
];

const siteImages = {
  audience: "site-images/community-session.webp",
  success: "site-images/success-highlights.webp",
  labor: "site-images/labor-day.webp",
  see: "site-images/see-students.webp",
  speaker: "site-images/leadership-address.webp",
  stage: "site-images/award-stage.webp",
  award: "site-images/award-handover.webp",
  bhim: "site-images/chairman-bhim-bahadur-katuwal.png",
  principal: "site-images/principal-rb-katwal.webp",
  vicePrincipal: "site-images/vice-principal-swikriti-rai.webp"
};
const defaultImageFallback = siteImages.bhim;

const curatedSlides = [
  {
    image: siteImages.speaker,
    title: "Leadership That Guides Every Learner",
    subtitle: "Nexus students grow around strong guidance, school values, and confident leadership."
  },
  {
    image: siteImages.stage,
    title: "Celebrating Nexus Pride",
    subtitle: "School events, recognition, and community moments make learning feel alive."
  },
  {
    image: siteImages.success,
    title: "Success Highlights at Nexus",
    subtitle: "Celebrating academic achievement, effort, consistency, and the confidence to aim higher."
  },
  {
    image: siteImages.labor,
    title: "Nexus International School - Respect Every Future",
    subtitle: "A learning culture that helps students value hard work, service, skill, and ambition."
  },
  {
    image: siteImages.see,
    title: "Best Wishes to Our SEE Students",
    subtitle: "A proud learning community standing behind every learner with care, discipline, and belief."
  },
  {
    image: siteImages.speaker,
    title: "Nexus International School - Lead with Confidence",
    subtitle: "Strong leadership, focused guidance, and a school culture built around student growth."
  },
  {
    image: siteImages.award,
    title: "Honouring Excellence and Effort",
    subtitle: "Recognition moments that remind students to keep learning, serving, and leading."
  }
];

const curatedNotices = [
  {
    title: "Labor Day Appreciation",
    date: "2026-05-01",
    content: "Celebrating hard work, service, and the people who help communities move forward.",
    attachments: siteImages.labor
  },
  {
    title: "SEE Best Wishes",
    date: "2026-04-15",
    content: "Best wishes to all SEE students. Stay confident, focused, and believe in yourself.",
    attachments: siteImages.see
  },
  {
    title: "Success Highlights",
    date: "2026-04-08",
    content: "A proud moment for students, teachers, and families as Nexus celebrates strong results.",
    attachments: siteImages.success
  }
];

let appData = null;
let heroTimer = null;
let scrollProgressHandler = null;
let galleryViewerKeyHandler = null;
let fileRoute = "/";

const $ = (selector, parent = document) => parent.querySelector(selector);
const esc = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");
const media = (url = "") => {
  const clean = String(url || "").trim();
  if (!clean) return "";

  if (clean.startsWith(remoteApiOrigin)) {
    const apiPath = clean.replace(remoteApiOrigin, "");
    if (runningFromFile()) return `${localServerOrigin}${apiPath}`;
    if (runningFromLocalhost()) return apiPath;
    return clean;
  }

  if (clean.startsWith("/") && runningFromFile()) {
    return `${localServerOrigin}${clean}`;
  }

  return clean;
};
const digits = (value = "") => String(value).replace(/\D/g, "");
const waPhone = (phone = "") => {
  const clean = digits(phone);
  return clean.startsWith("977") ? clean : `977${clean.replace(/^0+/, "")}`;
};
const imageValue = (item = "") => typeof item === "string" ? item : (item?.image_url || item?.image || item?.src || item?.attachments || "");
const fallbackAttr = (fallback = "") => {
  const firstFallback = media(fallback || defaultImageFallback);
  return firstFallback ? ` data-fallback="${esc(firstFallback)}"` : "";
};
const currentPath = () => window.location.protocol === "file:" ? fileRoute : window.location.pathname;
const isSiteImage = (src = "") => String(src).includes("site-images/");

function apiImagePool(data) {
  const home = data.home || {};
  const about = data.about || {};
  const clubs = Array.isArray(data.clubs) ? data.clubs : data.clubs?.clubs || [];
  const memories = Array.isArray(data.memories) ? data.memories : data.memories?.event_folders || [];
  const courses = Array.isArray(data.courses) ? data.courses : [];
  return [
    ...(home.hero_slider || []).map((item) => item.image_url || item.image),
    home.about_section?.image_url,
    about.hero_video?.image_url,
    ...(about.about_journey || []).map((item) => item.image_url || item.image),
    ...(about.messages || []).map((item) => item.image_url || item.image),
    ...courses.map((item) => item.image_url || item.image),
    ...clubs.map((item) => item.image_url || item.image),
    ...(memories.flatMap((folder) => folder.images || []).map(imageValue)),
    data.noticeHero?.image_url || data.noticeHero?.image,
    data.careerHero?.image_url || data.careerHero?.image
  ].filter(Boolean).map(media);
}

function buildHeroSlides(data) {
  const fallbackSlides = data.home?.hero_slider || [];
  const cmsSlides = cleanList(data.cms?.homeHeroSlides || [], ["title", "subtitle", "image_url"]);
  if (cmsSlides.length) {
    return cmsSlides.map((slide, index) => ({
      ...slide,
      image: slide.image || slide.image_url,
      fallback: slide.fallback || fallbackSlides[index % Math.max(1, fallbackSlides.length)]?.image_url || ""
    }));
  }
  const pool = [
    ...apiImagePool(data),
    ...fallbackSlides.map((item) => item.image_url || item.image).filter(Boolean).map(media)
  ].filter(Boolean);
  return curatedSlides.map((slide, index) => ({
    ...slide,
    fallback: pool[index % Math.max(1, pool.length)] || ""
  }));
}

async function getJson(url, fallback) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return await response.json();
  } catch (error) {
    console.warn(`Failed to load ${url}`, error);
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}

function collectImages(data) {
  const images = [
    siteImages.audience,
    siteImages.speaker,
    siteImages.see,
    siteImages.success,
    siteImages.award,
    siteImages.stage,
    siteImages.labor,
    ...apiImagePool(data)
  ].filter(Boolean);
  return [...new Set(images)].map(media);
}

function statCard(stat) {
  return `
    <div class="stat reveal">
      <div class="stat-value">${esc(stat.number || "")}</div>
      <div class="stat-label">${esc(stat.label || "")}</div>
    </div>
  `;
}

function imageCard(item, className) {
  const src = media(imageValue(item));
  return `
    <article class="${className} reveal">
      <img src="${src}"${fallbackAttr(item.fallback)} alt="${esc(item.title || item.name || "Nexus image")}" loading="lazy">
      <div>
        <h3>${esc(item.title || item.name || "")}</h3>
        <p>${esc(item.description || "")}</p>
      </div>
    </article>
  `;
}

function compactText(value = "", fallback = "") {
  return String(value || fallback || "").replace(/\s+/g, " ").trim();
}

function uniqueBy(items, keyFn) {
  const seen = new Set();
  return items.filter((item) => {
    const key = compactText(keyFn(item)).toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function cleanObject(item = {}) {
  return Object.fromEntries(
    Object.entries(item)
      .map(([key, value]) => [key, typeof value === "string" ? value.trim() : value])
      .filter(([, value]) => value !== "" && value !== null && value !== undefined)
  );
}

function cleanList(items = [], keys = []) {
  return items
    .map(cleanObject)
    .filter((item) => keys.some((key) => compactText(item[key])));
}

function cmsIdentity(cms = {}) {
  const identity = cms.identity || {};
  return {
    schoolName: identity.schoolName || cms.schoolName || "",
    tagline: identity.tagline || cms.tagline || "",
    phone: identity.phone || cms.phone || "",
    email: identity.email || cms.email || "",
    address: identity.address || cms.address || ""
  };
}

function courseList(data) {
  const apiFallbacks = apiImagePool(data);
  const courses = Array.isArray(data.courses) ? data.courses : [];
  return uniqueBy([
    ...courses,
    {
      title: "Cambridge Assessment English Program",
      category: "Language Growth",
      duration: "As per child need",
      students: 120,
      description: "Confidence in English communication through reading, speaking, writing, and practical classroom support.",
      image: siteImages.audience,
      fallback: apiFallbacks[0]
    },
    {
      title: "Montessori and IPC Teaching",
      category: "Foundation Learning",
      duration: "As per child need",
      students: 50,
      description: "Activity-based learning for young learners with care, structure, creativity, and strong learning habits.",
      image: siteImages.see,
      fallback: apiFallbacks[1]
    }
  ], (course) => course.title || course.name);
}

function clubList(data) {
  const apiFallbacks = apiImagePool(data);
  const clubs = Array.isArray(data.clubs) ? data.clubs : data.clubs?.clubs || [];
  return uniqueBy([
    ...clubs,
    {
      name: "Art & Creativity Club",
      description: "A space for drawing, craft, performance, imagination, and confident self-expression.",
      image: siteImages.labor,
      fallback: apiFallbacks[0]
    },
    {
      name: "IT & Computer Club",
      description: "Technology exposure, digital confidence, and curiosity for practical problem solving.",
      image: siteImages.audience,
      fallback: apiFallbacks[1]
    },
    {
      name: "Music & Dance Club",
      description: "Rhythm, stage confidence, cultural pride, teamwork, and joyful participation.",
      image: siteImages.stage,
      fallback: apiFallbacks[2]
    },
    {
      name: "Sports Club",
      description: "Fitness, discipline, teamwork, leadership, and healthy competition.",
      image: siteImages.see,
      fallback: apiFallbacks[3]
    }
  ], (club) => club.name || club.title);
}

function galleryItems(data) {
  const apiFallbacks = apiImagePool(data);
  const folders = Array.isArray(data.memories) ? data.memories : data.memories?.event_folders || [];
  const fromFolders = folders.map((folder, index) => {
    const images = (folder.images || []).map(imageValue).filter(Boolean);
    return {
      title: folder.title || folder.name || `Nexus Memory ${index + 1}`,
      count: `${images.length || 1} photos`,
      image: images[0] || imageValue(folder),
      images,
      fallback: apiFallbacks[index % Math.max(1, apiFallbacks.length)]
    };
  }).filter((item) => item.image);

  const fallbackAlbums = [
    { title: "Student Achievements", images: [siteImages.success, siteImages.award, siteImages.see] },
    { title: "School Events", images: [siteImages.award, siteImages.stage, siteImages.audience, siteImages.speaker, siteImages.success, siteImages.labor] },
    { title: "ECA", images: [siteImages.stage, siteImages.audience, siteImages.see] },
    { title: "Classroom Moments", images: [siteImages.audience, siteImages.speaker, siteImages.stage, siteImages.success] },
    { title: "SEE Wishes", images: [siteImages.see, siteImages.award, siteImages.success] }
  ].map((album, index) => ({
    ...album,
    count: `${album.images.length} photos`,
    image: album.images[0],
    fallback: apiFallbacks[index % Math.max(1, apiFallbacks.length)]
  }));

  return uniqueBy([
    ...fromFolders,
    ...fallbackAlbums
  ], (item) => item.title);
}

function careerItems(data) {
  const config = data.config || {};
  return [
    {
      title: "Teaching Faculty",
      type: "Academic",
      description: "For passionate teachers who can guide students with discipline, care, subject confidence, and classroom energy."
    },
    {
      title: "ECA and Club Mentors",
      type: "Student Life",
      description: "For mentors who can support sports, arts, technology, leadership, and student confidence beyond regular classes."
    },
    {
      title: "Administrative Support",
      type: "School Office",
      description: `For organized team members who can help families, visitors, communication, and daily school operations at ${config.school_name || "Nexus"}.`
    }
  ];
}

function applyCms(data) {
  const cms = data.cms || {};
  const merged = JSON.parse(JSON.stringify(data || {}));
  const identity = cmsIdentity(cms);
  merged.config = {
    ...(merged.config || {}),
    school_name: identity.schoolName || merged.config?.school_name,
    tagline: identity.tagline || merged.config?.tagline,
    contact_email: identity.email || merged.config?.contact_email,
    contact_phone: identity.phone ? [identity.phone] : merged.config?.contact_phone,
    address: identity.address || merged.config?.address
  };

  merged.home ||= {};
  const legacyHero = cleanObject({
    title: cms.heroTitle,
    subtitle: cms.heroSubtitle,
    image_url: cms.heroImage
  });
  const cmsSlides = cleanList(cms.homeHeroSlides || [], ["title", "subtitle", "image_url"]);
  if (cmsSlides.length) merged.home.hero_slider = cmsSlides;
  else if (legacyHero.title || legacyHero.subtitle || legacyHero.image_url) {
    merged.home.hero_slider ||= [{}];
    merged.home.hero_slider[0] = { ...(merged.home.hero_slider[0] || {}), ...legacyHero };
  }

  const homeStats = cleanList(cms.homeStats || [], ["number", "label"]);
  if (homeStats.length) merged.home.stats = homeStats;

  const homeAbout = cleanObject({
    title: cms.homeAbout?.title || cms.aboutTitle,
    description: cms.homeAbout?.description || cms.aboutDescription,
    image_url: cms.homeAbout?.image_url
  });
  if (homeAbout.title || homeAbout.description || homeAbout.image_url) {
    merged.home.about_section = { ...(merged.home.about_section || {}), ...homeAbout };
  }

  const notices = cleanList(cms.notices || [], ["title", "content", "attachments"]);
  if (notices.length) merged.notices = notices;

  const courses = cleanList(cms.courses || [], ["title", "description", "image_url"]);
  if (courses.length) merged.courses = courses;

  const clubs = cleanList(cms.clubs || [], ["name", "title", "description", "image_url"]);
  if (clubs.length) {
    merged.clubs = Array.isArray(merged.clubs)
      ? clubs
      : { ...(merged.clubs || {}), clubs };
  }

  const albums = cleanList(cms.galleryAlbums || [], ["title", "image"]);
  if (albums.length) {
    merged.memories = {
      ...(Array.isArray(merged.memories) ? {} : (merged.memories || {})),
      event_folders: albums.map((album) => ({
        title: album.title,
        images: String(album.images || album.image || "")
          .split(/\n|,/)
          .map((item) => item.trim())
          .filter(Boolean)
      }))
    };
  }

  if (cms.aboutHero?.image_url) {
    merged.about ||= {};
    merged.about.hero_video = { ...(merged.about.hero_video || {}), image_url: cms.aboutHero.image_url };
  }

  const faqs = cleanList(cms.faqs || [], ["question", "answer"]);
  if (faqs.length) merged.faqs = faqs;

  const socials = cleanList(cms.socialLinks || [], ["platform_name", "url"]);
  if (socials.length) merged.social = socials;

  return merged;
}

function navLinks(activePath) {
  return routes.map(([label, href]) => `
    <a class="nav-link ${activePath === href || (activePath === "/admission" && href === "/admissions") ? "active" : ""}" href="${href}" data-link>${label}</a>
  `).join("");
}

function socialBrand(item = {}) {
  const name = String(item.platform_name || item.platform || "").toLowerCase();
  const url = String(item.url || "").toLowerCase();
  if (name.includes("facebook") || url.includes("facebook")) return "facebook";
  if (name.includes("tiktok") || url.includes("tiktok")) return "tiktok";
  if (name.includes("instagram") || url.includes("instagram")) return "instagram";
  return "social";
}

function socialLabel(brand, item = {}) {
  const labels = {
    facebook: "Facebook",
    tiktok: "TikTok",
    instagram: "Instagram"
  };
  return labels[brand] || item.platform_name || "Social";
}

function socialIcon(brand) {
  const icons = {
    facebook: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.4 8.2h2.2V4.6a28 28 0 0 0-3.2-.2c-3.2 0-5.4 1.9-5.4 5.5V13H4.5v4h3.6v6h4.3v-6h3.4l.5-4h-3.9v-2.7c0-1.2.3-2.1 2-2.1Z"/></svg>`,
    tiktok: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.2 3c.4 2.7 1.9 4.4 4.6 4.6v3.8a8 8 0 0 1-4.5-1.4v6.5c0 3.3-2.2 5.5-5.5 5.5-3.1 0-5.6-2-5.6-5.2 0-3.5 2.8-5.6 6.1-5.2v3.9c-1.3-.2-2.4.3-2.4 1.7 0 1.1.8 1.7 1.8 1.7 1.2 0 1.8-.7 1.8-2.1V3h3.7Z"/></svg>`,
    instagram: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.8 2.5h8.4c3 0 5.3 2.4 5.3 5.3v8.4c0 3-2.4 5.3-5.3 5.3H7.8c-3 0-5.3-2.4-5.3-5.3V7.8c0-3 2.4-5.3 5.3-5.3Zm0 2A3.3 3.3 0 0 0 4.5 7.8v8.4a3.3 3.3 0 0 0 3.3 3.3h8.4a3.3 3.3 0 0 0 3.3-3.3V7.8a3.3 3.3 0 0 0-3.3-3.3H7.8Zm4.2 3.8a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4Zm0 2a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm4-2.8a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"/></svg>`
  };
  return icons[brand] || `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 .1 0H12Zm4.2 6.6-2 7.5c-.2.8-.8 1-1.5.6l-2.2-1.6-1.1 1.1c-.1.1-.3.3-.6.3l.2-2.3 4.2-3.8c.2-.2 0-.3-.2-.2l-5.2 3.3-2.2-.7c-.8-.3-.8-.8.2-1.2l8.8-3.4c.6-.2 1 .1.8.9Z"/></svg>`;
}

function footerSocialLinks(socials = []) {
  const preferred = ["facebook", "tiktok", "instagram"];
  const mapped = socials.map((item) => ({ ...item, brand: socialBrand(item) }));
  const ordered = preferred
    .map((brand) => mapped.find((item) => item.brand === brand) || { brand, url: "#" })
    .filter((item) => item.url || item.brand);

  return ordered.map((item) => {
    const brand = item.brand || socialBrand(item);
    const label = socialLabel(brand, item);
    return `
      <a class="social-logo ${brand}" href="${esc(item.url || "#")}" target="_blank" rel="noopener noreferrer" aria-label="${label}">
        ${socialIcon(brand)}
        <span>${label}</span>
      </a>
    `;
  }).join("");
}

function shell(content, data) {
  const config = data.config || {};
  const path = currentPath();
  const school = config.school_name || "Nexus International Academy";
  const logo = media(config.logo) || "favicon_io/apple-touch-icon.png";
  const phone = config.contact_phone?.[0] || "01-4990303";
  const email = config.contact_email || "nexusworldeducation@gmail.com";
  const address = config.address || "Pepsicola Townplanning- 32, Kathmandu";
  const whatsapp = `https://wa.me/${waPhone(phone)}?text=${encodeURIComponent("Hello Nexus International Academy, I want to know about admission.")}`;
  const socials = Array.isArray(data.social) ? data.social : [];

  return `
    <div class="site-shell">
      <div class="topbar">
        <div class="topbar-inner">
          <span>${esc(address)}</span>
          <div class="topbar-links">
            <a href="tel:${esc(phone)}">${esc(phone)}</a>
            <a href="mailto:${esc(email)}">${esc(email)}</a>
          </div>
        </div>
      </div>

      <header class="site-header">
        <div class="scroll-progress" aria-hidden="true"><span></span></div>
        <div class="nav-inner">
          <a class="brand" href="/" data-link>
            <img class="brand-mark" src="${logo}" alt="${esc(school)} logo">
            <span>
              <span class="brand-name">${esc(school)}</span>
              <span class="brand-tagline">${esc(config.tagline || "Excellence towards future")}</span>
            </span>
          </a>
          <nav class="nav-links">${navLinks(path)}</nav>
          <div class="nav-actions"></div>
          <button class="menu-button" type="button" aria-label="Open menu"><span class="menu-lines"></span></button>
        </div>
        <nav class="mobile-panel">${navLinks(path)}</nav>
      </header>

      <main>${content}</main>

      <footer class="site-footer">
        <div class="footer-main">
          <div class="footer-about">
            <a class="footer-brand" href="/" data-link><img src="${logo}" alt="${esc(school)} logo"><span>${esc(school)}</span></a>
            <p>Excellence, discipline, creativity, and care for every learner.</p>
          </div>
          <div class="footer-contact"><h3>Contact</h3><a href="tel:${esc(phone)}">${esc(phone)}</a><a href="mailto:${esc(email)}">${esc(email)}</a><span>${esc(address)}</span></div>
          <div class="footer-social"><h3>Social</h3><div class="social-logos">${footerSocialLinks(socials)}</div></div>
        </div>
        <div class="footer-inner footer-bottom">
          <span>&copy; ${new Date().getFullYear()} ${esc(school)}. All rights reserved.</span>
          <span>${esc(config.tagline || "Excellence towards future")}</span>
        </div>
      </footer>

      <a class="whatsapp-float" href="${whatsapp}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.2A12.6 12.6 0 0 0 5.1 22.1L3.5 28.8l6.9-1.6A12.6 12.6 0 1 0 16 3.2Zm0 23a10.1 10.1 0 0 1-5.1-1.4l-.4-.2-4.1 1 1-4-.3-.4A10.1 10.1 0 1 1 16 26.2Zm5.6-7.5c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-.9 1.2-.3.2-.6.1a8.3 8.3 0 0 1-2.5-1.5 9.3 9.3 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5s0-.4 0-.5-.7-1.7-1-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.4 1 2.8 1.2 3a11.5 11.5 0 0 0 4.4 3.9 14.6 14.6 0 0 0 1.5.6 3.5 3.5 0 0 0 1.6.1c.5-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4s-.2-.2-.5-.4Z"/></svg>
        <span>Chat</span>
      </a>
    </div>
  `;
}

function imageRail(images) {
  const selected = images.slice(0, 8);
  const fallbacks = images.filter((src) => !isSiteImage(src));
  return `
    <div class="image-rail" aria-hidden="true">
      <div class="image-track">
        ${[...selected, ...selected].map((src, index) => `<img src="${src}"${isSiteImage(src) && fallbacks.length ? fallbackAttr(fallbacks[index % fallbacks.length]) : ""} alt="" loading="lazy">`).join("")}
      </div>
    </div>
  `;
}

function pageHero(title, copy, image, eyebrow = "Nexus International Academy", fallback = "") {
  const heroClass = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const override = appData?.cms?.pageHeroes?.[heroClass] || {};
  title = override.title || title;
  copy = override.copy || copy;
  image = override.image_url || image;
  eyebrow = override.eyebrow || eyebrow;
  const imageSrc = media(image);
  const fallbackData = fallbackAttr(fallback);
  const safeTitle = esc(title);
  const heroVisuals = {
    academics: `<div class="page-hero-visual hero-visual-browser reveal reveal-right"><div class="browser-bar"><span></span><span></span><span></span></div><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"></div>`,
    courses: `<div class="page-hero-visual hero-visual-browser reveal reveal-right"><div class="browser-bar"><span></span><span></span><span></span></div><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"></div>`,
    "student-life": `<div class="page-hero-visual hero-visual-stack reveal reveal-right"><span class="stack-card stack-back"></span><span class="stack-card stack-mid"></span><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"></div>`,
    gallery: `<div class="page-hero-visual hero-visual-stack reveal reveal-right"><span class="stack-card stack-back"></span><span class="stack-card stack-mid"></span><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"></div>`,
    notices: `<div class="page-hero-visual hero-visual-notice reveal reveal-right"><span class="notice-pin"></span><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"><div class="notice-slip"><strong>Notice</strong><span>Updates</span></div></div>`,
    clubs: `<div class="page-hero-visual hero-visual-orbit reveal reveal-right"><span class="orbit-ring"></span><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"><span class="orbit-dot dot-one"></span><span class="orbit-dot dot-two"></span></div>`,
    careers: `<div class="page-hero-visual hero-visual-id reveal reveal-right"><div class="id-top"></div><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"><div class="id-caption"><strong>Join Nexus</strong><span>Careers</span></div></div>`,
    "contact-nexus": `<div class="page-hero-visual hero-visual-map reveal reveal-right"><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"><span class="map-pin"></span><span class="map-line"></span></div>`
  };
  const visual = heroClass === "admissions"
    ? `<figure class="page-hero-frame reveal reveal-right"><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"></figure>`
    : (heroVisuals[heroClass] || `<div class="page-hero-visual hero-visual-default reveal reveal-right"><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"></div>`);
  return `
    <section class="page-hero page-hero-${esc(heroClass)}">
      <div class="page-hero-bg"><img src="${imageSrc}"${fallbackData} alt="${safeTitle}"></div>
      <div class="section-inner page-hero-inner">
        <div class="page-hero-copy">
          <span class="eyebrow reveal">${esc(eyebrow)}</span>
          <h1 class="reveal">${esc(title)}</h1>
          <p class="reveal">${esc(copy)}</p>
        </div>
        ${visual}
      </div>
    </section>
  `;
}

function homePage(data) {
  const home = data.home || {};
  const config = data.config || {};
  const slides = buildHeroSlides(data);
  const hero = slides[0] || {};
  const stats = home.stats || [];
  const images = collectImages(data);
  const notices = Array.isArray(data.notices) ? data.notices : [];
  const latestNotice = [...notices].sort((a, b) => new Date(b.date) - new Date(a.date))[0] || {};
  const heroCopy = hero.subtitle || "A future-ready school in Kathmandu where discipline, confidence, creativity, and leadership grow together.";
  const apiFallbacks = apiImagePool(data);
  return `
    <section class="hero">
      <div class="hero-bg"><img id="heroImage" src="${media(hero.image_url || hero.image || images[0])}"${fallbackAttr(hero.fallback || apiFallbacks[0])} alt="${esc(hero.title || config.school_name)}"></div>
      <div class="hero-inner">
        <div class="hero-copy-panel">
          <span class="eyebrow reveal">Admissions Open</span>
          <h1 class="reveal" id="heroTitle">${esc(hero.title || "Nexus School - Where Learning Meets Excellence")}</h1>
          <p class="hero-copy reveal" id="heroCopy">${esc(heroCopy)}</p>
        </div>
      </div>
      <a class="hero-side-tab" href="/admissions" data-link>Admission Enquiry</a>
      <div class="hero-progress">${slides.map((_, i) => `<button class="${i === 0 ? "active" : ""}" data-slide="${i}" aria-label="Hero slide ${i + 1}"></button>`).join("")}</div>
    </section>
    <div class="stats-band">${stats.slice(0, 4).map(statCard).join("")}</div>
    <section class="quick-band" aria-label="Important school actions">
      <div class="quick-card reveal">
        <span>Latest Notice</span>
        <strong>${esc(latestNotice.title || "School updates and announcements")}</strong>
        <a href="/notices" data-link>View notices</a>
      </div>
      <div class="quick-card reveal">
        <span>Admissions</span>
        <strong>Ask about seats, visits, and documents.</strong>
        <a href="/admissions" data-link>See process</a>
      </div>
      <div class="quick-card reveal">
        <span>Visit Nexus</span>
        <strong>${esc(config.address || "Pepsicola, Kathmandu")}</strong>
        <a href="/contact" data-link>Contact office</a>
      </div>
    </section>
    <section class="home-moment-strip" aria-label="Nexus featured homepage images">
      <div class="section-inner">
        <div class="home-moment-head reveal">
          <span class="section-kicker">Nexus Moments</span>
          <h2>Leadership, celebration, and achievement on the main page.</h2>
        </div>
        <div class="home-moment-grid">
          <figure class="home-moment-card reveal">
            <img src="${siteImages.speaker}"${fallbackAttr(apiFallbacks[0])} alt="Nexus leadership address" loading="lazy">
            <figcaption><span>01</span><strong>Leadership Address</strong></figcaption>
          </figure>
          <figure class="home-moment-card reveal">
            <img src="${siteImages.stage}"${fallbackAttr(apiFallbacks[1])} alt="Nexus stage celebration" loading="lazy">
            <figcaption><span>02</span><strong>School Celebration</strong></figcaption>
          </figure>
          <figure class="home-moment-card reveal">
            <img src="${siteImages.success}"${fallbackAttr(apiFallbacks[2])} alt="Nexus success highlights" loading="lazy">
            <figcaption><span>03</span><strong>Success Highlights</strong></figcaption>
          </figure>
        </div>
      </div>
    </section>
    <section class="section premium-home">
      <div class="section-inner home-showcase-grid">
        <div class="home-showcase-copy reveal">
          <span class="section-kicker">Featured Moments</span>
          <h2 class="section-title">Nexus moments with achievement, care, leadership, and community.</h2>
          <p class="section-lead">Families can see real school events, student confidence, recognition moments, and everyday learning energy.</p>
          <div class="showcase-actions">
            <a class="btn dark magnetic" href="/about" data-link>Meet Nexus</a>
            <a class="btn light magnetic" href="/notices" data-link>See Updates</a>
          </div>
          <div class="pin-story-cards">
            <article class="pin-story-card reveal"><span>01</span><h3>Real campus life</h3><p>Students are seen in classrooms, events, celebrations, and school community moments.</p></article>
            <article class="pin-story-card reveal"><span>02</span><h3>Confidence in action</h3><p>Clubs, stage programs, awards, and leadership opportunities help learners grow visibly.</p></article>
            <article class="pin-story-card reveal"><span>03</span><h3>One Nexus story</h3><p>The photos stay present while the story rises, so families feel the rhythm of the school.</p></article>
          </div>
        </div>
        <div class="home-collage reveal" aria-label="Nexus featured images">
          <figure class="collage-large"><img src="${siteImages.audience}"${fallbackAttr(apiFallbacks[1])} alt="Nexus community session" loading="lazy"><figcaption>Community</figcaption></figure>
          <figure><img src="${siteImages.success}"${fallbackAttr(apiFallbacks[2])} alt="Nexus success highlights" loading="lazy"><figcaption>Results</figcaption></figure>
          <figure><img src="${siteImages.stage}"${fallbackAttr(apiFallbacks[3])} alt="Nexus stage event" loading="lazy"><figcaption>Events</figcaption></figure>
          <figure><img src="${siteImages.award}"${fallbackAttr(apiFallbacks[4])} alt="Nexus award moment" loading="lazy"><figcaption>Awards</figcaption></figure>
        </div>
      </div>
    </section>
    <section class="nexus-advantage-showcase">
      <div class="advantage-bg"><img src="${siteImages.audience}"${fallbackAttr(apiFallbacks[0])} alt="Nexus learning advantage" loading="lazy"></div>
      <div class="advantage-title reveal">
        <span class="section-kicker">Nexus Advantages</span>
        <h2>Experience the Nexus difference.</h2>
      </div>
      <div class="advantage-panels">
        <article class="advantage-panel green reveal">
          <h3>Strong academic foundation</h3>
          <p>Disciplined classrooms, clear routines, and caring guidance help students build steady learning habits.</p>
        </article>
        <article class="advantage-panel gold reveal">
          <h3>Confidence beyond books</h3>
          <p>Events, clubs, presentations, and recognition moments help learners speak, perform, and lead.</p>
        </article>
        <article class="advantage-panel coral reveal">
          <h3>Learning with real support</h3>
          <p>Teachers and families work together so every child feels noticed, encouraged, and ready for the next step.</p>
        </article>
        <article class="advantage-panel teal reveal">
          <h3>Activities with purpose</h3>
          <p>Sports, creativity, teamwork, and school culture shape character along with academic progress.</p>
        </article>
      </div>
    </section>
    <section class="section testimonial-showcase">
      <div class="section-inner">
        <div class="section-head centered-head">
          <div>
            <span class="section-kicker reveal">Voices of Nexus</span>
            <h2 class="section-title reveal">Families and students feel the difference.</h2>
          </div>
          <p class="section-lead reveal">A school becomes meaningful through the confidence, trust, and progress people experience inside it.</p>
        </div>
        <div class="testimonials-grid">
          <article class="testimonial-card reveal press-card">
            <span class="testimonial-badge">Testimonial</span>
            <strong class="quote-mark" aria-hidden="true">"</strong>
            <blockquote>Nexus gave me a strong foundation for future studies. The knowledge and discipline I gained here still help me in my journey.</blockquote>
            <div class="testimonial-person"><img src="${siteImages.success}"${fallbackAttr(apiFallbacks[0])} alt="Alumni testimonial" loading="lazy"><div><h3>Alumni Testimonial</h3><p>Community Member</p></div></div>
          </article>
          <article class="testimonial-card reveal press-card">
            <span class="testimonial-badge">Testimonial</span>
            <strong class="quote-mark" aria-hidden="true">"</strong>
            <blockquote>I love studying at Nexus. Teachers explain clearly, the environment is friendly, and I feel more confident every day.</blockquote>
            <div class="testimonial-person"><img src="${siteImages.audience}"${fallbackAttr(apiFallbacks[1])} alt="Student testimonial" loading="lazy"><div><h3>Student Testimonial</h3><p>Community Member</p></div></div>
          </article>
          <article class="testimonial-card reveal press-card">
            <span class="testimonial-badge">Testimonial</span>
            <strong class="quote-mark" aria-hidden="true">"</strong>
            <blockquote>Nexus has transformed my child's learning experience. The teachers are caring, and the school focuses on academics and character.</blockquote>
            <div class="testimonial-person"><img src="${siteImages.stage}"${fallbackAttr(apiFallbacks[2])} alt="Parent testimonial" loading="lazy"><div><h3>Parent Testimonial</h3><p>Community Member</p></div></div>
          </article>
        </div>
      </div>
    </section>
    <section class="identity-band">
      <div class="section-inner identity-grid">
        <div class="identity-copy reveal"><span class="section-kicker">Nexus at a glance</span><h2>Names, numbers, and real campus life on every page.</h2></div>
        <div class="identity-facts">
          <a class="identity-fact reveal press-card" href="/about" data-link><strong>${esc(config.school_name || "Nexus International Academy")}</strong><span>About school</span></a>
          <a class="identity-fact reveal press-card" href="/courses" data-link><strong>${esc(config.tagline || "Excellence towards future")}</strong><span>Courses</span></a>
          <a class="identity-fact reveal press-card" href="/contact" data-link><strong>${esc(config.address || "Kathmandu")}</strong><span>Visit us</span></a>
        </div>
      </div>
    </section>
    ${imageRail(images)}
    <section class="section">
      <div class="section-inner pathways">
        <a class="pathway reveal press-card" href="/about" data-link><img src="${siteImages.speaker}"${fallbackAttr(apiFallbacks[0])} alt="About Nexus" loading="lazy"><span class="pathway-number">01</span><h3>About Nexus</h3><p>Journey, leadership, people, and values.</p></a>
        <a class="pathway reveal press-card" href="/courses" data-link><img src="${siteImages.audience}"${fallbackAttr(apiFallbacks[1])} alt="Nexus courses" loading="lazy"><span class="pathway-number">02</span><h3>Courses</h3><p>Programs, syllabus direction, and learning levels.</p></a>
        <a class="pathway reveal press-card" href="/clubs" data-link><img src="${siteImages.stage}"${fallbackAttr(apiFallbacks[2])} alt="Nexus clubs" loading="lazy"><span class="pathway-number">03</span><h3>Clubs</h3><p>Activities, confidence, creativity, and teamwork.</p></a>
      </div>
    </section>
  `;
}

function aboutPage(data) {
  const about = data.about || {};
  const homeAbout = data.home?.about_section || {};
  const journey = about.about_journey?.[0] || {};
  const messages = Array.isArray(about.messages) ? about.messages : [];
  const fallbackLeadership = [{
    title: "Message from the Chairman",
    author: "Bhim Bahadur Katuwal",
    priority: 1,
    image: siteImages.bhim,
    fallback: siteImages.award,
    featured: true,
    message: "At Nexus, we believe education is a promise to every child and every family. Our responsibility is to build a school where discipline, care, confidence, and opportunity come together, so students grow with strong values and the courage to shape a meaningful future."
  }, {
    title: "Message from the Principal",
    author: "R.B. Katwal",
    priority: 2,
    image: siteImages.principal,
    fallback: siteImages.speaker,
    message: "In the 21st century, education must meet global standards. At Nexus, we combine innovation with tradition to build minds that think, create, and lead. Your child's bright future is our promise."
  }, {
    title: "Message from the Vice Principal",
    author: "Swikriti Rai",
    priority: 3,
    image: siteImages.vicePrincipal,
    fallback: siteImages.stage,
    message: "Education is not merely the acquisition of knowledge; it is the formation of character, confidence, and competence. At Nexus, we are committed to academic excellence, discipline, innovation, and holistic development."
  }];
  const leadershipMessages = uniqueBy([...messages, ...fallbackLeadership], (item) => item.author || item.title)
    .sort((a, b) => (a.priority || 99) - (b.priority || 99));
  const fallbackTeam = [
    { name: "Bhim Bahadur Katuwal", role: "Chairman", image: siteImages.bhim },
    { name: "R.B. Katwal", role: "Principal", image: siteImages.principal },
    { name: "Swikriti Rai", role: "Vice Principal", image: siteImages.vicePrincipal },
    { name: "Academic Team", role: "Teaching Faculty", image: siteImages.audience },
    { name: "Student Support Team", role: "Guidance and Care", image: siteImages.speaker },
    { name: "Activity Coordinators", role: "Clubs and Events", image: siteImages.stage }
  ];
  const team = uniqueBy([...(about.team_members || []), ...fallbackTeam], (member) => member.name || member.role);
  const primaryLeadership = leadershipMessages.slice(0, 3);
  const primaryNames = new Set(primaryLeadership.map((member) => String(member.author || member.name || "").toLowerCase()));
  const extraLeadershipStaff = leadershipMessages.slice(3).map((member) => ({
    name: member.author || member.name,
    role: member.title || member.role || "Leadership",
    image_url: member.image_url,
    image: member.image,
    fallback: member.fallback,
    description: member.message
  }));
  const remainingStaff = uniqueBy([...extraLeadershipStaff, ...team], (member) => member.name || member.role)
    .filter((member) => !primaryNames.has(String(member.name || member.author || "").toLowerCase()));
  const teachingStaff = remainingStaff.filter((member) => /(teacher|teaching|faculty|academic|coordinator|mentor|principal|eca|club)/i.test(`${member.role || ""} ${member.title || ""}`));
  const nonTeachingStaff = remainingStaff.filter((member) => !teachingStaff.includes(member));
  const staffCard = (member) => `<article class="team-card about-staff-card reveal press-card">${member.image_url || member.image ? `<img src="${media(member.image_url || member.image)}"${fallbackAttr(member.fallback || "")} alt="${esc(member.name || member.author || "Nexus staff")}" loading="lazy">` : `<div class="team-avatar">${esc((member.name || member.author || "N")[0])}</div>`}<div><h3>${esc(member.name || member.author || "Nexus Team")}</h3><p>${esc(member.role || member.title || "Nexus Team")}</p>${member.description ? `<small>${esc(compactText(member.description, ""))}</small>` : ""}</div></article>`;
  const apiFallbacks = apiImagePool(data);
  const introText = homeAbout.description || journey.description || "Nexus School is committed to providing quality education that nurtures knowledge, creativity, confidence, and character. We create a learning environment where students feel supported, inspired, and prepared for the future.";
  const journeyText = journey.description || "Nexus stands on a strong foundation of academic care, disciplined learning, leadership, and family trust. From classroom confidence to public events and achievements, the school experience is built to help learners grow with purpose.";
  return `
    <section class="about-campus-hero scroll-scene">
      <div class="section-inner">
        <div class="about-campus-frame reveal">
          <img class="about-campus-main" src="${siteImages.audience}"${fallbackAttr(about.hero_video?.image_url || homeAbout.image_url || apiFallbacks[0])} alt="Nexus school community" loading="lazy">
          <div class="about-campus-overlay">
            <span>About Nexus</span>
            <h1>Learning with discipline, confidence, and care.</h1>
          </div>
          <img class="about-float about-float-left" src="${siteImages.speaker}"${fallbackAttr(apiFallbacks[1])} alt="Nexus leadership" loading="lazy">
          <img class="about-float about-float-bottom" src="${siteImages.success}"${fallbackAttr(apiFallbacks[2])} alt="Nexus success highlights" loading="lazy">
          <img class="about-float about-float-right" src="${siteImages.stage}"${fallbackAttr(apiFallbacks[3])} alt="Nexus event" loading="lazy">
        </div>
      </div>
    </section>
    <section class="about-showcase-section">
      <div class="section-inner about-showcase-stack">
        <article class="about-showcase-row reveal">
          <figure class="about-showcase-image"><img src="${siteImages.speaker}"${fallbackAttr(apiFallbacks[1])} alt="Nexus leadership and student guidance" loading="lazy"></figure>
          <span class="about-showcase-label">Our Story</span>
          <div class="about-showcase-card">
            <h2>Our story starts with every learner who walks through Nexus.</h2>
            <p>${esc(introText)}</p>
            <a class="text-arrow" href="/contact" data-link>Meet Nexus <span aria-hidden="true">-></span></a>
          </div>
        </article>
        <article class="about-showcase-row flipped reveal">
          <figure class="about-showcase-image"><img src="${siteImages.stage}"${fallbackAttr(homeAbout.image_url || journey.image_url || apiFallbacks[1])} alt="Nexus event moment" loading="lazy"></figure>
          <span class="about-showcase-label">${esc(journey.title || "Our Journey")}</span>
          <div class="about-showcase-card">
            <h2>Built on values, sharpened by results.</h2>
            <p>${esc(journeyText)}</p>
            <div class="pill-list">${(homeAbout.features || ["Quality Education", "Experienced Teachers", "Modern Learning", "Student Confidence"]).map((f) => `<span class="pill">${esc(f)}</span>`).join("")}</div>
          </div>
        </article>
        <article class="about-showcase-row reveal">
          <figure class="about-showcase-image"><img src="${siteImages.audience}"${fallbackAttr(journey.image_url || journey.image || apiFallbacks[2])} alt="Holistic learning at Nexus" loading="lazy"></figure>
          <span class="about-showcase-label">Holistic Education Approach</span>
          <div class="about-showcase-card">
            <h2>Academics, confidence, and character grow together.</h2>
            <p>At Nexus, academics, discipline, creativity, confidence, and extracurricular exposure work together so students grow as capable people, not only exam takers.</p>
            <div class="about-mini-links">
              <a href="/courses" data-link><strong>Our Learning Culture</strong><span>Browse courses</span></a>
              <a href="/gallery" data-link><strong>Our Community</strong><span>View gallery</span></a>
            </div>
          </div>
        </article>
      </div>
    </section>
    <section class="section leadership-section about-leadership-section">
      <div class="section-inner">
        <div class="about-leadership-head reveal">
          <span class="section-kicker">Our Leadership</span>
          <h2 class="section-title">Guidance from the people shaping Nexus.</h2>
        </div>
        <div class="leadership-grid about-leadership-grid">
          ${primaryLeadership.map((m, index) => `<article class="leader-card about-leader-card ${index === 0 ? "chairman-card" : ""} reveal press-card"><img src="${media(m.image_url || m.image || (index ? siteImages.award : siteImages.speaker))}"${fallbackAttr(m.fallback || (!m.image_url && !m.image ? apiFallbacks[index % Math.max(1, apiFallbacks.length)] : ""))} alt="${esc(m.author)}" loading="lazy"><div><h3>${esc(m.author)}</h3><span>${esc(m.title)}</span><p>${esc(m.message)}</p></div></article>`).join("")}
        </div>
        <details class="about-staff-reveal reveal">
          <summary>View All <span aria-hidden="true">›</span></summary>
          <div class="about-staff-groups">
            <section class="about-staff-group">
              <h3>Teaching Staff</h3>
              <div class="about-staff-grid">${(teachingStaff.length ? teachingStaff : remainingStaff).map(staffCard).join("")}</div>
            </section>
            <section class="about-staff-group">
              <h3>Non Teaching Staff</h3>
              <div class="about-staff-grid">${(nonTeachingStaff.length ? nonTeachingStaff : []).map(staffCard).join("") || `<p class="about-staff-empty">More team profiles will be added soon.</p>`}</div>
            </section>
          </div>
        </details>
      </div>
    </section>
  `;
}

function academicsPage(data) {
  const facilities = data.home?.facilities || [];
  const apiFallbacks = apiImagePool(data);
  const hero = data.home?.hero_slider?.[1]?.image_url || apiFallbacks[0];
  const featuredFacilities = [
    { title: "Result Focus", description: "Achievement stories and steady academic support for every learner.", image: siteImages.success, fallback: apiFallbacks[1] },
    { title: "Career Awareness", description: "Students learn to respect work, service, and future pathways.", image: siteImages.labor, fallback: apiFallbacks[2] },
    { title: "Public Confidence", description: "Events and presentations help students grow beyond textbooks.", image: siteImages.stage, fallback: apiFallbacks[3] },
    { title: "Recognition Culture", description: "Effort and excellence are noticed, celebrated, and encouraged.", image: siteImages.award, fallback: apiFallbacks[4] },
    ...facilities
  ];
  return `
    ${pageHero("Academics", "Modern learning with disciplined foundations, practical exposure, and confident classroom culture.", siteImages.success, "Academics", hero)}
    <section class="section premium-academics">
      <div class="section-inner premium-split">
        <div class="premium-sticky-copy reveal">
          <span class="section-kicker">Academic Standard</span>
          <h2 class="section-title">Structured learning for future-ready students.</h2>
          <p class="section-lead">Nexus combines classroom teaching, technology exposure, language growth, creativity, results, and student care so learners build confidence step by step.</p>
          <a class="btn dark" href="/courses" data-link>View Courses</a>
        </div>
        <div class="premium-feature-grid">${featuredFacilities.map((item, index) => imageCard(item, `facility-card premium-feature-card press-card ${index === 0 ? "featured" : ""}`)).join("")}</div>
      </div>
    </section>
  `;
}

function coursesPage(data) {
  const courses = courseList(data);
  const apiFallbacks = apiImagePool(data);
  const heroImage = courses[0]?.image_url || courses[0]?.image || siteImages.audience;
  return `
    ${pageHero("Courses", "Explore each Nexus program in a clean, focused place with learning details, student fit, and next steps.", heroImage, "Academic Programs", apiFallbacks[0])}
    <section class="section paper courses-section premium-courses">
      <div class="section-inner">
        <div class="premium-page-head courses-head">
          <div>
            <span class="section-kicker reveal">Our Courses</span>
            <h2 class="section-title reveal">Focused programs for confident learning.</h2>
          </div>
          <p class="section-lead reveal">Clear learning paths, caring guidance, practical classroom routines, and the right level of support for every child.</p>
        </div>
        <div class="premium-course-list">
          ${courses.map((course, index) => {
            const title = course.title || course.name || "Nexus Course";
            const description = compactText(course.description || course.coordinator?.bio, "Structured learning guided by experienced educators, practical exposure, and careful student support.");
            const src = media(course.image_url || course.image || siteImages.audience);
            const fallback = course.fallback || apiFallbacks[index % Math.max(1, apiFallbacks.length)];
            return `
              <article class="course-card course-detail-card premium-course-card reveal press-card">
                <figure class="course-image">
                  <img src="${src}"${fallbackAttr(fallback)} alt="${esc(title)}" loading="lazy">
                  <figcaption>${String(index + 1).padStart(2, "0")}</figcaption>
                </figure>
                <div class="course-body">
                  <span class="course-pill">${esc(course.duration || course.level || "As per child need")}</span>
                  <h3>${esc(title)}</h3>
                  <p>${esc(description)}</p>
                  <div class="course-meta">
                    <span>${esc(course.category || "Academic")}</span>
                    <span>${esc(course.students ? `${course.students} students` : "Guided groups")}</span>
                  </div>
                  <a class="course-action" href="/contact" data-link><span>Ask for Syllabus</span><strong aria-hidden="true">&rsaquo;</strong></a>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function lifePage(data) {
  const clubs = clubList(data).slice(0, 3);
  const apiFallbacks = apiImagePool(data);
  const previews = galleryItems(data).slice(0, 3);
  return `
    ${pageHero("Student Life", "A quick gateway to real activities, gallery memories, clubs, and student confidence at Nexus.", siteImages.stage, "Life at Nexus", data.clubs?.hero_image?.image_url || apiFallbacks[0])}
    <section class="student-life-editorial premium-life">
      <div class="section-inner">
        <div class="student-life-intro reveal">
          <span class="section-kicker">Student Life</span>
          <h2>We celebrate the growth that happens outside the classroom.</h2>
          <p>At Nexus, students discover confidence through clubs, events, leadership opportunities, creative work, sports, recognition, and everyday school participation.</p>
        </div>
        <div class="life-feature-row premium-life-row">
          <figure class="life-feature-photo reveal reveal-left"><img src="${siteImages.stage}"${fallbackAttr(apiFallbacks[1])} alt="Nexus stage and student activities" loading="lazy"></figure>
          <div class="life-feature-copy reveal reveal-right">
            <span>01</span>
            <h3>Activities that bring confidence forward.</h3>
            <p>Students learn to speak, perform, lead, organize, support friends, and feel proud of their school identity.</p>
            <a class="text-arrow" href="/clubs" data-link>Explore clubs <span aria-hidden="true">-></span></a>
          </div>
        </div>
        <div class="life-feature-row flipped premium-life-row">
          <figure class="life-feature-photo reveal reveal-right"><img src="${siteImages.award}"${fallbackAttr(apiFallbacks[2])} alt="Nexus recognition and achievement" loading="lazy"></figure>
          <div class="life-feature-copy reveal reveal-left">
            <span>02</span>
            <h3>Achievement is noticed, shared, and celebrated.</h3>
            <p>Recognition moments, school events, classroom wins, and gallery memories help learners see that effort matters.</p>
            <a class="text-arrow" href="/gallery" data-link>View memories <span aria-hidden="true">-></span></a>
          </div>
        </div>
        <div class="gallery-preview-grid life-preview-strip premium-memory-strip">${previews.map((item, index) => `<figure class="gallery-preview reveal"><img src="${media(item.image)}"${fallbackAttr(item.fallback || apiFallbacks[index % Math.max(1, apiFallbacks.length)])} alt="${esc(item.title)}" loading="lazy"><figcaption>${esc(item.title)}</figcaption></figure>`).join("")}</div>
      </div>
    </section>
    <section class="section paper"><div class="section-inner"><div class="premium-page-head"><div><span class="section-kicker reveal">Club Preview</span><h2 class="section-title reveal">A few activities families can explore.</h2></div><a class="btn dark reveal" href="/clubs" data-link>View All Clubs</a></div><div class="clubs-grid premium-club-strip">${clubs.map((club, index) => `<article class="club-card reveal press-card"><img src="${media(club.image_url || club.image)}"${fallbackAttr(club.fallback || apiFallbacks[index % Math.max(1, apiFallbacks.length)])} alt="${esc(club.name || club.title)}" loading="lazy"><div><h3>${esc(club.name || club.title)}</h3><p>${esc(club.description)}</p></div></article>`).join("")}</div></div></section>
  `;
}

function galleryPage(data) {
  const items = galleryItems(data);
  const apiFallbacks = apiImagePool(data);
  return `
    ${pageHero("Gallery", "A polished visual archive of Nexus achievements, events, ECA, classroom energy, and student moments.", siteImages.award, "Nexus Memories", apiFallbacks[0])}
    <section class="section gallery-section premium-gallery">
      <div class="section-inner">
        <div class="gallery-feature premium-page-head reveal">
          <div>
            <span class="section-kicker">Photo Gallery</span>
            <h2 class="section-title">Real moments, arranged beautifully.</h2>
            <p class="section-lead">Browse achievements, events, ECA, classroom moments, and memories that show the spirit of Nexus.</p>
          </div>
          <div class="gallery-stats">
            <span><strong>${items.length}</strong> collections</span>
            <span><strong>Real</strong> campus life</span>
          </div>
        </div>
        <div class="gallery-grid gallery-page-grid premium-gallery-grid">
          ${items.map((item, index) => {
            const albumImages = (item.images?.length ? item.images : [item.image]).map(media);
            return `<figure class="gallery-item reveal" role="button" tabindex="0" data-gallery-src="${esc(media(item.image))}" data-gallery-images="${esc(JSON.stringify(albumImages))}" data-gallery-title="${esc(item.title)}"><img src="${media(item.image)}"${fallbackAttr(item.fallback || apiFallbacks[index % Math.max(1, apiFallbacks.length)])} alt="${esc(item.title)}" loading="lazy"><figcaption class="gallery-label"><strong>${esc(item.title)}</strong><span>${esc(item.count || "Open image")} - Click to open</span></figcaption></figure>`;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function clubsPage(data) {
  const clubs = clubList(data);
  const apiFallbacks = apiImagePool(data);
  const heroImage = data.clubs?.hero_image?.image_url || clubs[0]?.image_url || clubs[0]?.image || siteImages.stage;
  return `
    ${pageHero("Clubs", "Student activities designed for creativity, leadership, teamwork, confidence, and personal growth.", heroImage, "Student Life", apiFallbacks[0])}
    <section class="section clubs-section premium-clubs">
      <div class="section-inner">
        <div class="premium-page-head clubs-head">
          <div><span class="section-kicker reveal">Explore Our Clubs</span><h2 class="section-title reveal">Activities with room for every learner to participate.</h2></div>
          <p class="section-lead reveal">Students build leadership, creativity, teamwork, discipline, and expression through guided activities.</p>
        </div>
        <div class="clubs-grid clubs-page-grid premium-club-grid">
          ${clubs.map((club, index) => `<article class="club-card reveal press-card"><img src="${media(club.image_url || club.image)}"${fallbackAttr(club.fallback || apiFallbacks[index % Math.max(1, apiFallbacks.length)])} alt="${esc(club.name || club.title)}" loading="lazy"><div><span>${esc(club.category || "Nexus Club")}</span><h3>${esc(club.name || club.title)}</h3><p>${esc(compactText(club.description, "Creative student activities guided by the Nexus team."))}</p></div></article>`).join("")}
        </div>
      </div>
    </section>
  `;
}

function careersPage(data) {
  const config = data.config || {};
  const phone = config.contact_phone?.[0] || "01-4990303";
  const email = config.contact_email || "nexusworldeducation@gmail.com";
  const roles = careerItems(data);
  const apiFallbacks = apiImagePool(data);
  return `
    ${pageHero("Careers", "Join a school culture built around discipline, care, excellence, and student growth.", siteImages.speaker, "Work With Nexus", data.careerHero?.image_url || data.careerHero?.image || apiFallbacks[0])}
    <section class="section paper careers-section premium-careers">
      <div class="section-inner career-layout">
        <div class="career-intro reveal">
          <figure><img src="${siteImages.speaker}"${fallbackAttr(apiFallbacks[0])} alt="Nexus career opportunity" loading="lazy"></figure>
          <span class="section-kicker">Open Interest</span>
          <h2 class="section-title">Bring your skill, warmth, and discipline to Nexus.</h2>
          <p class="section-lead">Share your details with the school office for teaching, activity, and administrative opportunities at Nexus.</p>
          <div class="contact-list career-contact"><a href="tel:${esc(phone)}">${esc(phone)}</a><a href="mailto:${esc(email)}">${esc(email)}</a></div>
        </div>
        <div class="career-card-grid premium-career-grid">
          ${roles.map((role) => `<article class="career-card reveal press-card"><span>${esc(role.type)}</span><h3>${esc(role.title)}</h3><p>${esc(role.description)}</p><a href="mailto:${esc(email)}">Send CV</a></article>`).join("")}
        </div>
      </div>
    </section>
  `;
}

function admissionsPage(data) {
  const admission = data.admission || {};
  const steps = (admission.process_steps || []).length ? admission.process_steps : [
    { step_number: 1, description: "Enquiry: Contact the school office and share the learner's grade, needs, and visit preference." },
    { step_number: 2, description: "School Visit: Meet the team, understand the learning environment, and ask about seat availability." },
    { step_number: 3, description: "Application: Submit the form with the documents requested by the admission office." },
    { step_number: 4, description: "Confirmation: Complete the final discussion, admission decision, and enrollment steps." }
  ];
  const requirements = admission.requirements?.[0]?.requirement || ["Birth certificate", "Previous school report", "Transfer certificate if applicable", "Passport-size photographs"];
  const faqs = (admission.faqs || []).length ? admission.faqs : [
    { question: "How can parents start the admission process?", answer: "Parents can call the school office, send an inquiry, or book a school visit to discuss grade level, seat availability, documents, and next steps." },
    { question: "Can we visit the school before applying?", answer: "Yes. Families are encouraged to visit Nexus, see the learning environment, and speak with the office before completing the admission form." },
    { question: "Which documents are usually needed?", answer: "The office usually asks for a birth certificate, previous school report, transfer certificate if applicable, and passport-size photographs." }
  ];
  const apiFallbacks = apiImagePool(data);
  const admissionSlides = [
    { image: siteImages.award, fallback: apiFallbacks[1], alt: "Nexus students during admission and school event" },
    { image: siteImages.stage, fallback: data.home?.hero_slider?.[2]?.image_url || apiFallbacks[2], alt: "Nexus students on stage" },
    { image: siteImages.audience, fallback: apiFallbacks[3], alt: "Nexus classroom and student life" }
  ];
  return `
    ${pageHero("Admissions", admission.timeline?.description || "Enroll now and give your child a strong foundation for a brighter future.", siteImages.see, "Admissions", data.home?.hero_slider?.[2]?.image_url || apiFallbacks[0])}
    <section class="section admission-hero-panel premium-admission-intro scroll-scene">
      <div class="section-inner admission-showcase">
        <figure class="admission-photo admission-slider reveal reveal-left">
          ${admissionSlides.map((slide, index) => `<img class="admission-slide ${index === 0 ? "active" : ""}" src="${media(slide.image)}"${fallbackAttr(slide.fallback)} alt="${esc(slide.alt)}" loading="${index === 0 ? "eager" : "lazy"}">`).join("")}
          <figcaption class="admission-slider-dots" aria-hidden="true">${admissionSlides.map((_, index) => `<span class="${index === 0 ? "active" : ""}"></span>`).join("")}</figcaption>
        </figure>
        <div class="admission-copy reveal reveal-right">
          <span class="section-kicker">Admission Focus</span>
          <h2 class="section-title">A calm, clear start for families choosing Nexus.</h2>
          <p class="section-lead">From enquiry to school visit, every step is designed to help parents understand the learning environment and feel confident about the next move.</p>
          <p>Families can begin with a simple enquiry, visit the school, understand availability, and complete documents with guidance from the office.</p>
          <p>Nexus keeps each step clear so parents can choose the right grade, ask the right questions, and feel confident before admission confirmation.</p>
          <a class="btn dark" href="/contact" data-link>Book a School Visit</a>
        </div>
      </div>
    </section>
    <section class="section admission-audience-section premium-audience">
      <div class="section-inner admission-audience-grid">
        <article class="admission-audience-card reveal">
          <figure><img src="${siteImages.audience}"${fallbackAttr(apiFallbacks[2])} alt="Nexus students admission support" loading="lazy"></figure>
          <span>Student</span>
          <h2>Start with confidence.</h2>
          <p>Students get a welcoming school visit, friendly guidance, and a clear picture of classrooms, activities, and daily learning at Nexus.</p>
        </article>
        <article class="admission-audience-card reveal">
          <figure><img src="${siteImages.see}"${fallbackAttr(apiFallbacks[3])} alt="Nexus parent admission guidance" loading="lazy"></figure>
          <span>Parents</span>
          <h2>Understand every step.</h2>
          <p>Families can ask about seats, documents, fees, learning support, school culture, and the right entry point for their child.</p>
        </article>
      </div>
    </section>
    <section class="admission-assist-section premium-admission-assist">
      <div class="admission-assist-image"><img src="${siteImages.stage}"${fallbackAttr(apiFallbacks[4])} alt="Nexus admission journey support" loading="lazy"></div>
      <div class="section-inner admission-assist-panel reveal">
        <aside class="admission-assist-copy">
          <span class="section-kicker">Admission Guidance</span>
          <h2>Let us assist your family's journey.</h2>
          <p>Choosing a school is a meaningful decision. Nexus helps families move through enquiry, visit, documents, and confirmation with calm guidance.</p>
        </aside>
        <div class="admission-tabs" aria-label="Admission guidance areas">
          <div class="admission-tab active">Before you apply</div>
          <div class="admission-tab">Visit and documents</div>
          <div class="admission-tab">Joining Nexus</div>
        </div>
        <div class="admission-assist-content">
          <article><h3>Ask about the right grade</h3><p>Share your child's current level and needs so the school can guide you toward the right admission conversation.</p></article>
          <article><h3>Book a school visit</h3><p>Meet the office, see the environment, understand routines, and discuss availability before completing the form.</p></article>
        </div>
      </div>
    </section>
    <section class="section paper admission-process-section premium-process"><div class="section-inner"><div class="premium-page-head"><div><span class="section-kicker reveal">Process</span><h2 class="section-title reveal">${esc(admission.timeline?.title || "Admission Open")}</h2></div><a class="btn dark reveal" href="/contact" data-link>Book a Visit</a></div><div class="admission-timeline">${steps.map((step, index) => { const parts = String(step.description).split(":"); const title = parts.length > 1 ? parts.shift() : "Step"; return `<article class="admission-step reveal press-card" style="--delay:${index * 90}ms"><strong>${String(step.step_number || index + 1).padStart(2, "0")}</strong><div><h3>${esc(title)}</h3><p>${esc(parts.join(":").trim() || step.description)}</p></div></article>`; }).join("")}</div><div class="admission-details"><article class="requirements-card reveal reveal-left"><h3>Documents usually required</h3><ul>${requirements.map((item) => `<li>${esc(item)}</li>`).join("")}</ul></article><article class="requirements-card gold reveal reveal-right"><h3>Need help?</h3><p>Contact the school office and ask about seat availability, forms, and visit timing.</p><a class="btn dark" href="/contact" data-link>Ask About Seats</a></article></div></div></section>
    <section class="section premium-faq-section"><div class="section-inner faq-grid"><div><span class="section-kicker reveal">Admission FAQs</span><h2 class="section-title reveal">Answers before you visit.</h2></div><div class="faq-list">${faqs.map((faq) => `<details class="faq-item reveal"><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`).join("")}</div></div></section>
  `;
}

function noticesPage(data) {
  const apiFallbacks = apiImagePool(data);
  const sourceNotices = data.cms?.notices?.length
    ? (Array.isArray(data.notices) ? data.notices : [])
    : [...curatedNotices, ...(Array.isArray(data.notices) ? data.notices : [])];
  const notices = uniqueBy(sourceNotices, (notice) => `${notice.title || ""}-${notice.date || ""}`)
    .filter((notice) => {
      const text = `${notice.title || ""} ${notice.content || ""}`.toLowerCase();
      return !/(dummy|demo|sample|testing|ignore)/.test(text);
  });
  return `
    ${pageHero("Notices", "School updates, events, announcements, and important information in one clean view.", siteImages.labor, "Updates", data.noticeHero?.image_url || data.noticeHero?.image || apiFallbacks[0])}
    <section class="section notices-section premium-notices"><div class="section-inner"><div class="premium-page-head"><div><span class="section-kicker reveal">School Notices</span><h2 class="section-title reveal">Important updates in a clear timeline.</h2></div><p class="section-lead reveal">Announcements, events, reminders, and information from the school office.</p></div><div class="notices-grid premium-notice-grid">${notices.map((n, index) => `<article class="notice-card reveal press-card">${imageValue(n) ? `<img class="notice-image" src="${media(imageValue(n))}"${fallbackAttr(apiFallbacks[index % Math.max(1, apiFallbacks.length)])} alt="${esc(n.title)}" loading="lazy">` : ""}<div class="notice-body"><span class="notice-date">${esc(new Date(n.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))}</span><h3>${esc(n.title)}</h3><p>${esc(n.content)}</p></div></article>`).join("")}</div></div></section>
  `;
}

function contactPage(data) {
  const config = data.config || {};
  const faqs = Array.isArray(data.faqs) ? data.faqs : [];
  const phone = config.contact_phone?.[0] || "01-4990303";
  const email = config.contact_email || "nexusworldeducation@gmail.com";
  const apiFallbacks = apiImagePool(data);
  return `
    ${pageHero("Contact Nexus", "Visit, call, email, or message the school for admissions and general information.", siteImages.audience, "Contact", data.careerHero?.image_url || data.careerHero?.image || apiFallbacks[0])}
    <section class="section premium-contact-section"><div class="section-inner contact-band"><div class="contact-story"><span class="section-kicker reveal">Visit us</span><h2 class="section-title reveal">Ready to see Nexus?</h2><p class="section-lead reveal">Reach the school directly, ask about admissions, or schedule a visit.</p><div class="contact-photo reveal"><img src="${siteImages.speaker}"${fallbackAttr(apiFallbacks[1])} alt="Nexus school contact" loading="lazy"></div></div><div class="contact-card reveal"><h3>${esc(config.school_name || "Nexus International Academy")}</h3><div class="contact-list"><a href="tel:${esc(phone)}">${esc(phone)}</a><a href="mailto:${esc(email)}">${esc(email)}</a><span>${esc(config.address || "Pepsicola Townplanning- 32, Kathmandu")}</span></div><form class="contact-form" action="mailto:${esc(email)}" method="post" enctype="text/plain"><input name="name" placeholder="Parent or student name" required><input name="phone" placeholder="Phone number" required><textarea name="message" placeholder="Tell us what you want to know"></textarea><button class="btn dark" type="submit">Send Inquiry</button></form></div></div></section>
    <section class="section paper premium-faq-section"><div class="section-inner faq-grid"><div><span class="section-kicker reveal">Questions</span><h2 class="section-title reveal">Fast answers for parents.</h2></div><div class="faq-list">${faqs.map((faq) => `<details class="faq-item reveal"><summary>${esc(faq.question)}</summary><p>${esc(faq.answer)}</p></details>`).join("")}</div></div></section>
  `;
}

const adminPageHeroDefaults = [
  ["academics", "Academics", "Academic Standard", "Modern learning with disciplined foundations, practical exposure, and confident classroom culture.", siteImages.success],
  ["courses", "Courses", "Academic Programs", "Explore each Nexus program in a clean, focused place with learning details, student fit, and next steps.", siteImages.audience],
  ["student-life", "Student Life", "Life at Nexus", "A quick gateway to real activities, gallery memories, clubs, and student confidence at Nexus.", siteImages.stage],
  ["gallery", "Gallery", "Nexus Memories", "A polished visual archive of Nexus achievements, events, ECA, classroom energy, and student moments.", siteImages.award],
  ["clubs", "Clubs", "Student Life", "Student activities designed for creativity, leadership, teamwork, confidence, and personal growth.", siteImages.stage],
  ["careers", "Careers", "Work With Nexus", "Join a school culture built around discipline, care, excellence, and student growth.", siteImages.speaker],
  ["admissions", "Admissions", "Admissions", "Enroll now and give your child a strong foundation for a brighter future.", siteImages.see],
  ["notices", "Notices", "Updates", "School updates, events, announcements, and important information in one clean view.", siteImages.labor],
  ["contact-nexus", "Contact Nexus", "Contact", "Visit, call, email, or message the school for admissions and general information.", siteImages.audience]
];

function adminInput(label, name, value = "", type = "text") {
  return `<label>${esc(label)}<input name="${esc(name)}" type="${esc(type)}" value="${esc(value || "")}"></label>`;
}

function adminTextarea(label, name, value = "") {
  return `<label>${esc(label)}<textarea name="${esc(name)}">${esc(value || "")}</textarea></label>`;
}

function adminImageField(label, name, value = "") {
  const options = Object.values(siteImages).map((src) => `<option value="${esc(src)}"></option>`).join("");
  return `<label>${esc(label)}<input name="${esc(name)}" value="${esc(value || "")}" list="${esc(name)}-options" data-image-input><datalist id="${esc(name)}-options">${options}</datalist></label>`;
}

function adminItem(title, body) {
  return `<article class="admin-repeat-item" data-admin-item><div class="admin-repeat-top"><strong>${esc(title)}</strong><button class="admin-icon-button" type="button" data-remove-admin-item aria-label="Remove item">x</button></div>${body}</article>`;
}

function adminRepeater(type, title, description, items, renderItem) {
  const panel = type.split("-")[0];
  return `<div class="admin-card wide" data-admin-panel="${esc(panel)}" data-admin-repeater="${esc(type)}"><div class="admin-card-head"><div><h3>${esc(title)}</h3><p>${esc(description)}</p></div><button class="btn light" type="button" data-add-admin-item="${esc(type)}">Add</button></div><div class="admin-repeat-grid">${items.map(renderItem).join("")}</div></div>`;
}

function adminPage(data) {
  const cms = data.cms || {};
  const config = data.config || {};
  const identity = cmsIdentity(cms);
  const home = data.home || {};
  const homeAbout = cms.homeAbout || home.about_section || {};
  const heroSlides = cleanList(cms.homeHeroSlides || [], ["title", "subtitle", "image_url"]).length
    ? cms.homeHeroSlides
    : curatedSlides.slice(0, 5).map((slide) => ({ title: slide.title, subtitle: slide.subtitle, image_url: slide.image }));
  const stats = cleanList(cms.homeStats || [], ["number", "label"]).length
    ? cms.homeStats
    : (home.stats || [{ number: "20+", label: "Years of trust" }, { number: "1000+", label: "Learners guided" }, { number: "4", label: "Focused pathways" }]).slice(0, 4);
  const notices = cleanList(cms.notices || [], ["title", "content", "attachments"]).length
    ? cms.notices
    : (Array.isArray(data.notices) ? data.notices.slice(0, 4) : []);
  const courses = cleanList(cms.courses || [], ["title", "description", "image_url"]).length ? cms.courses : courseList(data).slice(0, 4);
  const clubs = cleanList(cms.clubs || [], ["name", "title", "description", "image_url"]).length ? cms.clubs : clubList(data).slice(0, 4);
  const albums = cleanList(cms.galleryAlbums || [], ["title", "image"]).length
    ? cms.galleryAlbums
    : galleryItems(data).slice(0, 4).map((item) => ({ title: item.title, image: item.image, images: (item.images || [item.image]).join("\n") }));
  const faqs = cleanList(cms.faqs || [], ["question", "answer"]).length ? cms.faqs : (Array.isArray(data.faqs) ? data.faqs.slice(0, 5) : []);
  const socials = cleanList(cms.socialLinks || [], ["platform_name", "url"]).length ? cms.socialLinks : (Array.isArray(data.social) ? data.social.slice(0, 4) : []);
  const pageHeroes = cms.pageHeroes || {};
  const tabs = ["Identity", "Home", "Pages", "About", "Notices", "Courses", "Clubs", "Gallery", "Contact"];

  return `
    <section class="admin-shell">
      <div class="admin-login" data-admin-login>
        <form class="admin-login-card" id="adminLoginForm">
          <div class="admin-logo">CMS</div>
          <h1>Nexus Admin Login</h1>
          <p>Sign in to manage public website content.</p>
          ${adminInput("Username", "username", "admin")}
          ${adminInput("Password", "password", "", "password")}
          <button class="btn dark" type="submit">Login</button>
          <div class="admin-status" id="adminLoginStatus"></div>
        </form>
      </div>
      <aside class="admin-sidebar">
        <div class="admin-logo">CMS</div>
        <h1>Nexus Admin</h1>
        <p>Manage the website from one organized content panel.</p>
        <nav class="admin-tabs" aria-label="Admin sections">
          ${tabs.map((label, index) => `<button class="${index === 0 ? "active" : ""}" type="button" data-admin-tab="${esc(label.toLowerCase())}">${esc(label)}</button>`).join("")}
        </nav>
        <a class="btn" href="/" data-link>View Site</a>
      </aside>
      <section class="admin-workspace" data-admin-editor hidden>
        <div class="admin-top">
          <div>
            <span class="section-kicker">Dashboard</span>
            <h2>Website Content Manager</h2>
            <p>Edit public pages, save once, and the website reads the updated CMS content.</p>
          </div>
          <div class="admin-actions">
            <button class="btn light" type="button" id="adminLogout">Logout</button>
            <button class="btn dark" type="submit" form="cmsForm">Save Changes</button>
          </div>
        </div>
        <div class="admin-overview">
          <div><span>Identity</span><strong>${esc(identity.schoolName || config.school_name || "Nexus")}</strong></div>
          <div><span>Hero Slides</span><strong>${heroSlides.length}</strong></div>
          <div><span>Editable Pages</span><strong>${adminPageHeroDefaults.length}</strong></div>
        </div>
        <form class="admin-form" id="cmsForm">
          <div class="admin-card" data-admin-panel="identity">
            <h3>School Identity</h3>
            ${adminInput("School name", "schoolName", identity.schoolName || config.school_name || "")}
            ${adminInput("Tagline", "tagline", identity.tagline || config.tagline || "")}
            ${adminInput("Phone", "phone", identity.phone || config.contact_phone?.[0] || "")}
            ${adminInput("Email", "email", identity.email || config.contact_email || "", "email")}
            ${adminTextarea("Address", "address", identity.address || config.address || "")}
          </div>

          <div class="admin-card" data-admin-panel="home">
            <h3>Homepage About</h3>
            ${adminInput("About title", "aboutTitle", homeAbout.title || "")}
            ${adminTextarea("About description", "aboutDescription", homeAbout.description || "")}
            ${adminImageField("About image", "aboutImage", homeAbout.image_url || "")}
          </div>

          <div class="admin-card" data-admin-panel="about">
            <h3>About Page Media</h3>
            ${adminImageField("About hero image", "aboutHeroImage", cms.aboutHero?.image_url || data.about?.hero_video?.image_url || siteImages.audience)}
          </div>

          ${adminRepeater("home-slides", "Homepage Hero Slides", "Change the large rotating hero images, titles, and subtitles.", heroSlides, (slide, index) => adminItem(`Slide ${index + 1}`, `${adminInput("Title", "title", slide.title || "")}${adminTextarea("Subtitle", "subtitle", slide.subtitle || "")}${adminImageField("Image URL or site image", "image_url", slide.image_url || slide.image || "")}`))}
          ${adminRepeater("home-stats", "Homepage Stats", "Numbers shown below the homepage hero.", stats, (stat, index) => adminItem(`Stat ${index + 1}`, `${adminInput("Number", "number", stat.number || "")}${adminInput("Label", "label", stat.label || "")}`))}
          ${adminRepeater("pages-heroes", "Page Hero Content", "Update each inner page headline, intro, eyebrow, and image.", adminPageHeroDefaults, ([key, title, eyebrow, copy, image]) => {
            const hero = pageHeroes[key] || {};
            return adminItem(title, `<input type="hidden" name="key" value="${esc(key)}">${adminInput("Title", "title", hero.title || title)}${adminInput("Eyebrow", "eyebrow", hero.eyebrow || eyebrow)}${adminTextarea("Intro copy", "copy", hero.copy || copy)}${adminImageField("Hero image", "image_url", hero.image_url || image)}`);
          })}
          ${adminRepeater("notices", "Notices", "Announcements shown on the notices page and homepage latest notice card.", notices, (notice, index) => adminItem(`Notice ${index + 1}`, `${adminInput("Date", "date", String(notice.date || "").slice(0, 10), "date")}${adminInput("Title", "title", notice.title || "")}${adminTextarea("Message", "content", notice.content || "")}${adminImageField("Attachment image", "attachments", notice.attachments || "")}`))}
          ${adminRepeater("courses", "Courses", "Programs shown on the courses page.", courses, (course, index) => adminItem(`Course ${index + 1}`, `${adminInput("Title", "title", course.title || course.name || "")}${adminInput("Category", "category", course.category || "")}${adminInput("Duration", "duration", course.duration || "")}${adminInput("Students", "students", course.students || "")}${adminTextarea("Description", "description", course.description || "")}${adminImageField("Image", "image_url", course.image_url || course.image || "")}`))}
          ${adminRepeater("clubs", "Clubs", "Activities shown on the clubs and student life pages.", clubs, (club, index) => adminItem(`Club ${index + 1}`, `${adminInput("Name", "name", club.name || club.title || "")}${adminInput("Category", "category", club.category || "")}${adminTextarea("Description", "description", club.description || "")}${adminImageField("Image", "image_url", club.image_url || club.image || "")}`))}
          ${adminRepeater("gallery", "Gallery Albums", "Gallery collections. Put one image URL per line for album images.", albums, (album, index) => adminItem(`Album ${index + 1}`, `${adminInput("Title", "title", album.title || "")}${adminImageField("Cover image", "image", album.image || "")}${adminTextarea("Album images", "images", album.images || album.image || "")}`))}
          ${adminRepeater("contact-faqs", "FAQs", "Questions shown on the contact page.", faqs, (faq, index) => adminItem(`FAQ ${index + 1}`, `${adminInput("Question", "question", faq.question || "")}${adminTextarea("Answer", "answer", faq.answer || "")}`))}
          ${adminRepeater("contact-socials", "Social Links", "Footer and social links used across the site.", socials, (social, index) => adminItem(`Social ${index + 1}`, `${adminInput("Platform", "platform_name", social.platform_name || social.platform || "")}${adminInput("URL", "url", social.url || "", "url")}`))}
        </form>
        <div class="admin-status" id="adminStatus"></div>
      </section>
    </section>
  `;
}

function render() {
  const path = currentPath();
  const pages = {
    "/": homePage,
    "/about": aboutPage,
    "/academics": academicsPage,
    "/courses": coursesPage,
    "/life": lifePage,
    "/student-life": lifePage,
    "/gallery": galleryPage,
    "/clubs": clubsPage,
    "/careers": careersPage,
    "/admission": admissionsPage,
    "/admissions": admissionsPage,
    "/notices": noticesPage,
    "/contact": contactPage,
    "/admin": adminPage
  };
  const page = pages[path] || homePage;
  document.body.dataset.route = path;
  $("#app").innerHTML = shell(page(appData), appData);
  wireInteractions();
}

function wireInteractions() {
  if (heroTimer) {
    clearInterval(heroTimer);
    heroTimer = null;
  }
  if (scrollProgressHandler) {
    window.removeEventListener("scroll", scrollProgressHandler);
    scrollProgressHandler = null;
  }
  if (galleryViewerKeyHandler) {
    document.removeEventListener("keydown", galleryViewerKeyHandler);
    galleryViewerKeyHandler = null;
  }

  const progressBar = $(".scroll-progress span");
  const updateScrollProgress = () => {
    document.body.classList.toggle("header-scrolled", window.scrollY > 24);
    if (!progressBar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progressBar.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
  };
  updateScrollProgress();
  scrollProgressHandler = updateScrollProgress;
  window.addEventListener("scroll", scrollProgressHandler, { passive: true });

  const handleMissingImage = (image) => {
    const fallback = image.dataset.fallback || "";
    const current = image.getAttribute("src") || "";
    if (fallback && image.dataset.usedFallback !== "true" && fallback !== current) {
      image.dataset.usedFallback = "true";
      image.classList.remove("image-failed");
      image.src = fallback;
      return;
    }

    if (defaultImageFallback && image.dataset.usedDefaultFallback !== "true" && current !== defaultImageFallback) {
      image.dataset.usedDefaultFallback = "true";
      image.classList.remove("image-failed");
      image.src = defaultImageFallback;
      return;
    }

    image.classList.add("image-failed");
    const rail = image.closest(".image-track");
    if (rail) image.remove();
  };

  document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => handleMissingImage(image));
    if (image.complete && image.naturalWidth === 0) handleMissingImage(image);
  });

  const menuButton = $(".menu-button");
  const mobilePanel = $(".mobile-panel");
  menuButton?.addEventListener("click", () => {
    mobilePanel.classList.toggle("open");
    document.body.classList.toggle("menu-open", mobilePanel.classList.contains("open"));
  });

  document.querySelectorAll("[data-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const url = new URL(link.href, window.location.origin);
      if (url.origin !== window.location.origin) return;
      event.preventDefault();
      if (window.location.protocol === "file:") {
        fileRoute = url.pathname;
        document.body.classList.remove("menu-open");
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      history.pushState({}, "", url.pathname);
      document.body.classList.remove("menu-open");
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  const closeGalleryViewer = () => {
    $(".gallery-viewer")?.remove();
    document.body.classList.remove("viewer-open");
  };

  const openGalleryViewer = (item) => {
    const src = item.querySelector("img")?.src || item.dataset.gallerySrc || "";
    const title = item.dataset.galleryTitle || item.querySelector("img")?.alt || "Gallery image";
    let images = [];
    try {
      images = JSON.parse(item.dataset.galleryImages || "[]");
    } catch {
      images = [];
    }
    if (!images.length) images = [src];
    if (!src) return;
    closeGalleryViewer();
    const viewer = document.createElement("div");
    viewer.className = "gallery-viewer";
    viewer.innerHTML = `
      <button class="gallery-viewer-close" type="button" aria-label="Close image">&times;</button>
      <figure class="gallery-viewer-frame">
        <img src="${esc(src)}" alt="${esc(title)}">
        <figcaption>${esc(title)} <span>1 / ${images.length}</span></figcaption>
      </figure>
      <div class="gallery-viewer-thumbs">
        ${images.map((image, index) => `<button class="${index === 0 ? "active" : ""}" type="button" data-viewer-image="${esc(image)}" data-viewer-index="${index}" aria-label="Open ${esc(title)} photo ${index + 1}"><img src="${esc(image)}" alt=""></button>`).join("")}
      </div>
    `;
    document.body.appendChild(viewer);
    document.body.classList.add("viewer-open");
    const mainImage = viewer.querySelector(".gallery-viewer-frame img");
    const caption = viewer.querySelector(".gallery-viewer-frame figcaption");
    viewer.querySelectorAll("[data-viewer-image]").forEach((button) => {
      button.addEventListener("click", () => {
        mainImage.src = button.dataset.viewerImage;
        caption.innerHTML = `${esc(title)} <span>${Number(button.dataset.viewerIndex) + 1} / ${images.length}</span>`;
        viewer.querySelectorAll("[data-viewer-image]").forEach((thumb) => thumb.classList.toggle("active", thumb === button));
      });
    });
    viewer.addEventListener("click", (event) => {
      if (event.target === viewer || event.target.closest(".gallery-viewer-close")) closeGalleryViewer();
    });
  };

  document.querySelectorAll(".gallery-item[data-gallery-src]").forEach((item) => {
    item.addEventListener("click", () => openGalleryViewer(item));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openGalleryViewer(item);
      }
    });
  });

  galleryViewerKeyHandler = (event) => {
    if (event.key === "Escape") closeGalleryViewer();
  };
  document.addEventListener("keydown", galleryViewerKeyHandler);

  const adminEditor = $("[data-admin-editor]");
  const adminLogin = $("[data-admin-login]");
  const showAdminEditor = (authenticated) => {
    if (adminEditor) adminEditor.hidden = !authenticated;
    if (adminLogin) adminLogin.hidden = authenticated;
  };

  if (adminEditor && adminLogin) {
    fetch(`${apiBase}/cms/session`)
      .then((response) => response.json())
      .then((session) => showAdminEditor(Boolean(session.authenticated)))
      .catch(() => showAdminEditor(false));
  }

  $("#adminLoginForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = $("#adminLoginStatus");
    status.textContent = "Checking...";
    status.className = "admin-status";
    try {
      const response = await fetch(`${apiBase}/cms/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.get("username"),
          password: form.get("password")
        })
      });
      if (!response.ok) throw new Error((await response.json()).error || "Login failed");
      showAdminEditor(true);
      status.textContent = "";
    } catch (error) {
      status.textContent = error.message;
      status.className = "admin-status error";
    }
  });

  $("#adminLogout")?.addEventListener("click", async () => {
    await fetch(`${apiBase}/cms/logout`, { method: "POST" });
    showAdminEditor(false);
  });

  document.querySelectorAll("[data-admin-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-admin-tab]").forEach((tab) => tab.classList.toggle("active", tab === button));
      const panel = button.dataset.adminTab;
      document.querySelectorAll("[data-admin-panel]").forEach((card) => {
        card.hidden = card.dataset.adminPanel !== panel;
      });
    });
  });
  document.querySelectorAll("[data-admin-panel]").forEach((card) => {
    card.hidden = card.dataset.adminPanel !== "identity";
  });

  document.querySelectorAll("[data-add-admin-item]").forEach((button) => {
    button.addEventListener("click", () => {
      const repeater = button.closest("[data-admin-repeater]");
      const grid = repeater?.querySelector(".admin-repeat-grid");
      const first = grid?.querySelector("[data-admin-item]");
      if (!grid || !first) return;
      const clone = first.cloneNode(true);
      clone.querySelectorAll("input, textarea").forEach((field) => {
        if (field.type !== "hidden") field.value = "";
      });
      clone.querySelector(".admin-repeat-top strong").textContent = "New item";
      grid.appendChild(clone);
    });
  });

  document.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove-admin-item]");
    if (!remove) return;
    const grid = remove.closest(".admin-repeat-grid");
    if (grid?.querySelectorAll("[data-admin-item]").length > 1) {
      remove.closest("[data-admin-item]")?.remove();
    }
  });

  const itemField = (item, name) => item.querySelector(`[name="${name}"]`)?.value.trim() || "";
  const collectRepeat = (type, mapper) => [...document.querySelectorAll(`[data-admin-repeater="${type}"] [data-admin-item]`)].map(mapper);

  $("#cmsForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = $("#adminStatus");
    const pageHeroes = Object.fromEntries(collectRepeat("pages-heroes", (item) => [itemField(item, "key"), {
      title: itemField(item, "title"),
      eyebrow: itemField(item, "eyebrow"),
      copy: itemField(item, "copy"),
      image_url: itemField(item, "image_url")
    }]).filter(([key]) => key));

    const cms = {
      identity: {
        schoolName: form.get("schoolName"),
        tagline: form.get("tagline"),
        phone: form.get("phone"),
        email: form.get("email"),
        address: form.get("address")
      },
      homeAbout: {
        title: form.get("aboutTitle"),
        description: form.get("aboutDescription"),
        image_url: form.get("aboutImage")
      },
      aboutHero: {
        image_url: form.get("aboutHeroImage")
      },
      homeHeroSlides: collectRepeat("home-slides", (item) => ({
        title: itemField(item, "title"),
        subtitle: itemField(item, "subtitle"),
        image_url: itemField(item, "image_url")
      })).filter((item) => item.title || item.subtitle || item.image_url),
      homeStats: collectRepeat("home-stats", (item) => ({
        number: itemField(item, "number"),
        label: itemField(item, "label")
      })).filter((item) => item.number || item.label),
      pageHeroes,
      notices: collectRepeat("notices", (item, index) => ({
        title: itemField(item, "title"),
        date: itemField(item, "date") || new Date().toISOString().slice(0, 10),
        category: "General",
        priority: index + 1,
        content: itemField(item, "content"),
        attachments: itemField(item, "attachments")
      })).filter((item) => item.title || item.content || item.attachments),
      courses: collectRepeat("courses", (item) => ({
        title: itemField(item, "title"),
        category: itemField(item, "category"),
        duration: itemField(item, "duration"),
        students: itemField(item, "students"),
        description: itemField(item, "description"),
        image_url: itemField(item, "image_url")
      })).filter((item) => item.title || item.description || item.image_url),
      clubs: collectRepeat("clubs", (item) => ({
        name: itemField(item, "name"),
        category: itemField(item, "category"),
        description: itemField(item, "description"),
        image_url: itemField(item, "image_url")
      })).filter((item) => item.name || item.description || item.image_url),
      galleryAlbums: collectRepeat("gallery", (item) => ({
        title: itemField(item, "title"),
        image: itemField(item, "image"),
        images: itemField(item, "images")
      })).filter((item) => item.title || item.image || item.images),
      faqs: collectRepeat("contact-faqs", (item) => ({
        question: itemField(item, "question"),
        answer: itemField(item, "answer")
      })).filter((item) => item.question || item.answer),
      socialLinks: collectRepeat("contact-socials", (item) => ({
        platform_name: itemField(item, "platform_name"),
        url: itemField(item, "url")
      })).filter((item) => item.platform_name || item.url)
    };

    status.textContent = "Saving...";
    status.className = "admin-status";
    try {
      const response = await fetch(api.cms, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cms)
      });
      if (!response.ok) throw new Error((await response.json()).error || "Save failed");
      appData = applyCms({ ...appData, cms });
      status.textContent = "Saved. Public pages now use your CMS content.";
      status.className = "admin-status success";
    } catch (error) {
      status.textContent = `Save failed: ${error.message}`;
      status.className = "admin-status error";
    }
  });

  const slides = buildHeroSlides(appData);
  const setHeroSlide = (index) => {
    const slide = slides[index];
    if (!slide) return;
    const image = $("#heroImage");
    const title = $("#heroTitle");
    const copy = $("#heroCopy");
    title?.classList.add("hero-text-changing");
    copy?.classList.add("hero-text-changing");
    if (image) {
      const heroBg = image.closest(".hero-bg");
      heroBg?.querySelectorAll(".hero-next").forEach((item) => item.remove());
      image.dataset.usedFallback = "false";
      image.dataset.fallback = media(slide.fallback || "");
      image.classList.remove("image-failed");
      image.classList.remove("hero-changing", "hero-entering", "hero-current-leaving");
      const nextImage = image.cloneNode(false);
      nextImage.removeAttribute("id");
      nextImage.className = "hero-next";
      nextImage.dataset.fallback = media(slide.fallback || "");
      nextImage.src = media(slide.image_url || slide.image);
      nextImage.alt = slide.title || image.alt || "";
      heroBg?.appendChild(nextImage);
      image.classList.add("hero-current-leaving");
      window.setTimeout(() => {
        image.src = nextImage.src;
        image.alt = nextImage.alt;
        image.dataset.fallback = nextImage.dataset.fallback || "";
        image.classList.remove("hero-current-leaving");
        nextImage.remove();
      }, 2450);
    }
    window.setTimeout(() => {
      if (title) {
        title.textContent = slide.title || "Nexus School - Where Learning Meets Excellence";
        title.classList.remove("hero-text-changing");
      }
      if (copy) {
        copy.textContent = slide.subtitle || "A future-ready school in Kathmandu where discipline, confidence, creativity, and leadership grow together.";
        copy.classList.remove("hero-text-changing");
      }
    }, 220);
    document.querySelectorAll(".hero-progress button").forEach((item) => {
      item.classList.toggle("active", Number(item.dataset.slide) === index);
    });
  };

  $(".hero-progress")?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-slide]");
    if (!button) return;
    setHeroSlide(Number(button.dataset.slide));
  });

  if (slides.length > 1 && $(".hero-progress")) {
    let index = 0;
    heroTimer = setInterval(() => {
      index = (index + 1) % slides.length;
      setHeroSlide(index);
    }, 6000);
  }

  document.querySelectorAll(".reveal").forEach((element, index) => {
    if (!element.style.getPropertyValue("--delay")) {
      element.style.setProperty("--delay", `${Math.min(index % 6, 5) * 70}ms`);
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

async function boot() {
  try {
    $("#app").innerHTML = `<div class="fallback"><div><span class="eyebrow">Nexus International Academy</span><h1>Loading the new school experience...</h1></div></div>`;
    const [config, home, notices, courses, clubs, memories, social, about, admission, faqs, noticeHero, careerHero, cms] = await Promise.all([
      getJson(api.config, {}),
      getJson(api.home, {}),
      getJson(api.notices, []),
      getJson(api.courses, []),
      getJson(api.clubs, {}),
      getJson(api.memories, {}),
      getJson(api.social, []),
      getJson(api.about, {}),
      getJson(api.admission, {}),
      getJson(api.faqs, []),
      getJson(api.noticeHero, {}),
      getJson(api.careerHero, {}),
      getJson(api.cms, {})
    ]);
    appData = applyCms({ config, home, notices, courses, clubs, memories, social, about, admission, faqs, noticeHero, careerHero, cms });
    render();
  } catch (error) {
    console.error(error);
    $("#app").innerHTML = `
      <div class="fallback">
        <div>
          <span class="eyebrow">Nexus International Academy</span>
          <h1>Site could not start.</h1>
          <p style="color:rgba(255,255,255,.72);max-width:620px;line-height:1.7">The local server is running, but the app hit a JavaScript error. Try Ctrl + F5 once. If it still appears, restart with npm run dev.</p>
        </div>
      </div>
    `;
  }
}

window.addEventListener("popstate", render);
boot();

import { routes } from "../../utils/content";
import { FaFacebookF, FaGlobe, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import styles from "./Layout.module.scss";

function SocialIcon({ name }) {
  const value = String(name || "").toLowerCase();
  if (value.includes("facebook")) return <FaFacebookF />;
  if (value.includes("instagram")) return <FaInstagram />;
  if (value.includes("youtube")) return <FaYoutube />;
  if (value.includes("linkedin")) return <FaLinkedinIn />;
  return <FaGlobe />;
}

export function Footer({ config, social }) {
  const schoolName = config?.school_name || "Nexus International Academy";
  const footerGroups = [
    ["Explore", routes.slice(0, 4)],
    ["Nexus", routes.slice(4, 8)]
  ];

  return (
    <footer className={styles.footer}>
      <section className={styles.footerCta}>
        <div>
          <h2>Excellence Towards <strong>Future</strong></h2>
          <div>
            <a href="/contact" data-link>Contact us</a>
            <a href="/admissions" data-link>Apply now</a>
          </div>
        </div>
      </section>
      <div className={styles.footerGrid}>
        <section>
          <img src="/favicon_io/apple-touch-icon.png" alt={`${schoolName} logo`} />
          <h2>{schoolName}</h2>
          <p>{config?.tagline || "Excellence towards future"}</p>
          <p>{config?.address || "Pepsicola Townplanning-32, Kathmandu"}</p>
          <div className={styles.socialIcons}>
            {(social || []).slice(0, 4).map((item) => (
              <a href={item.url} key={item.url} rel="noreferrer" target="_blank" aria-label={item.platform_name || item.platform || "Social"}>
                <SocialIcon name={item.platform_name || item.platform} />
              </a>
            ))}
          </div>
        </section>
        {footerGroups.map(([title, links]) => (
          <section key={title}>
            <h3>{title}</h3>
            {links.map(([label, href]) => <a href={href} data-link key={href}>{label}</a>)}
          </section>
        ))}
        <section>
          <h3>Contact</h3>
          <a href={`tel:${config?.contact_phone?.[0] || "01-4990303"}`}>{config?.contact_phone?.[0] || "01-4990303"}</a>
          <a href={`mailto:${config?.contact_email || "nexusworldeducation@gmail.com"}`}>{config?.contact_email || "nexusworldeducation@gmail.com"}</a>
          <a className={styles.footerButton} href="/contact" data-link>Get in touch</a>
        </section>
      </div>
      <div className={styles.footerBottom}>© Copyright {schoolName}. All rights reserved</div>
    </footer>
  );
}

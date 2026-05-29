import { routes } from "../../utils/content";
import styles from "./Layout.module.scss";

export function Footer({ config, social }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerGrid}>
        <section>
          <h2>{config?.school_name || "Nexus International Academy"}</h2>
          <p>{config?.tagline || "Excellence towards future"}</p>
          <p>{config?.address || "Pepsicola Townplanning-32, Kathmandu"}</p>
        </section>
        <section>
          <h3>Pages</h3>
          {routes.map(([label, href]) => <a href={href} data-link key={href}>{label}</a>)}
        </section>
        <section>
          <h3>Contact</h3>
          <a href={`tel:${config?.contact_phone?.[0] || "01-4990303"}`}>{config?.contact_phone?.[0] || "01-4990303"}</a>
          <a href={`mailto:${config?.contact_email || "nexusworldeducation@gmail.com"}`}>{config?.contact_email || "nexusworldeducation@gmail.com"}</a>
        </section>
        <section>
          <h3>Social</h3>
          {(social || []).slice(0, 4).map((item) => (
            <a href={item.url} key={item.url} rel="noreferrer" target="_blank">{item.platform_name || item.platform || "Social"}</a>
          ))}
        </section>
      </div>
    </footer>
  );
}

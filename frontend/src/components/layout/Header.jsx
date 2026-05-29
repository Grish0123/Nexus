import { routes } from "../../utils/content";
import { siteImages } from "../../data/siteImages";
import styles from "./Layout.module.scss";

export function Header({ activePath, config }) {
  return (
    <header className={styles.header}>
      <div className={styles.navInner}>
        <a className={styles.brand} href="/" data-link>
          <img src="/favicon_io/android-chrome-192x192.png" alt="Nexus logo" />
          <span>
            <strong>{config?.school_name || "Nexus International Academy"}</strong>
            <small>{config?.tagline || "Excellence towards future"}</small>
          </span>
        </a>
        <nav className={styles.navLinks}>
          {routes.map(([label, href]) => (
            <a className={activePath === href ? styles.active : ""} href={href} data-link key={href}>
              {label}
            </a>
          ))}
        </nav>
        <a className={styles.applyButton} href="/admissions" data-link>Apply Now</a>
      </div>
    </header>
  );
}

import { media } from "../../utils/content";
import styles from "./PageHero.module.scss";

export function PageHero({ copy, eyebrow, image_url, title }) {
  const heroImage = media(image_url);

  return (
    <section
      className={styles.hero}
      style={{ "--page-hero-image": `url(${heroImage})` }}
    >
      <div className={styles.overlay} />
      <div className={styles.inner}>
        <span>{eyebrow}</span>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>
    </section>
  );
}

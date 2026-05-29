import { PageHero } from "../components/common/PageHero.jsx";
import { imageValue, media } from "../utils/content";
import styles from "./Pages.module.scss";

export function CardsPage({ hero, items, kind }) {
  return (
    <>
      <PageHero {...hero} />
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.sectionHead}>
            <span>{kind}</span>
            <h2>Explore Nexus {hero.title}</h2>
            <p>Clear, organized information with real school images and practical details.</p>
          </div>
          <div className={styles.grid}>
            {items.map((item, index) => (
              <article className={styles.card} key={`${item.title || item.name}-${index}`}>
                <img src={media(imageValue(item))} alt={item.title || item.name} />
                <div>
                  <span>{item.category || item.type || item.duration || "Nexus"}</span>
                  <h3>{item.title || item.name}</h3>
                  <p>{item.description}</p>
                  {kind === "course" && <a className={styles.textButton} href="/contact" data-link>Ask for Syllabus</a>}
                  {kind === "career" && <a className={styles.textButton} href={`mailto:${data.config?.contact_email || "nexusworldeducation@gmail.com"}`}>Send CV</a>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

import { PageHero } from "../components/common/PageHero.jsx";
import { imageValue, media, pageHero } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./Pages.module.scss";

export function NoticesPage({ data, items }) {
  const hero = pageHero(data, "notices", {
    copy: "School updates, events, announcements, and important information in one clean view.",
    eyebrow: "Updates",
    image_url: data.noticeHero?.image_url || siteImages.labor,
    title: "Notices"
  });

  return (
    <>
      <PageHero {...hero} />
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.grid}>
            {items.map((notice, index) => (
              <article className={styles.card} key={`${notice.title}-${index}`}>
                <img src={media(imageValue(notice), siteImages.labor)} alt={notice.title} />
                <div>
                  <span className={styles.noticeDate}>{new Date(notice.date).toLocaleDateString()}</span>
                  <h3>{notice.title}</h3>
                  <p>{notice.content}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

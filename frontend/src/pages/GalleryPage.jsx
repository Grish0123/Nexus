import { useState } from "react";
import { PageHero } from "../components/common/PageHero.jsx";
import { media, pageHero } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./Pages.module.scss";

export function GalleryPage({ data, items }) {
  const [viewer, setViewer] = useState(null);
  const hero = pageHero(data, "gallery", {
    copy: "A polished visual archive of Nexus achievements, events, ECA, classroom energy, and student moments.",
    eyebrow: "Nexus Memories",
    image_url: siteImages.award,
    title: "Gallery"
  });

  return (
    <>
      <PageHero {...hero} />
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.galleryFeature}>
            <div className={styles.sectionHead}>
              <span>Photo Gallery</span>
              <h2>Real moments, arranged beautifully.</h2>
              <p>Browse achievements, events, ECA, classroom moments, and memories that show the spirit of Nexus.</p>
            </div>
            <div className={styles.galleryStats}>
              <span><strong>{items.length}</strong> collections</span>
              <span><strong>Real</strong> campus life</span>
            </div>
          </div>
          <div className={styles.gallery}>
            {items.map((item, index) => (
              <button className={styles.galleryItem} key={`${item.title}-${index}`} onClick={() => setViewer(item)} type="button">
                <img src={media(item.image)} alt={item.title} />
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.count || `${item.images?.length || 1} photos`} - Click to open</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
      {viewer && (
        <div className={styles.viewer} onClick={() => setViewer(null)} role="presentation">
          <figure onClick={(event) => event.stopPropagation()}>
            <button onClick={() => setViewer(null)} type="button" aria-label="Close gallery">x</button>
            <img src={media(viewer.images?.[0] || viewer.image)} alt={viewer.title} />
            <figcaption>{viewer.title}</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}

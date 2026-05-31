import { PageHero } from "../components/common/PageHero.jsx";
import { imageValue, media } from "../utils/content";
import styles from "./CardsPage.module.scss";

const careerFaces = [
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?auto=format&fit=crop&w=420&q=80",
  "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=420&q=80"
];

const courseHeroImage = "/site-images/Nexus.png";

function CourseHero({ hero }) {
  return (
    <section className={styles.courseHero}>
      <div className={styles.courseHeroInner}>
        <span className={styles.courseBadge}>{hero.eyebrow}</span>
        <h1>
          Develop New Skills
          <br />Uniquely
        </h1>
        <p>{hero.copy}</p>
        <div className={styles.courseActions}>
          <a href="/admission" data-link>Start your journey</a>
        </div>
      </div>
      <img className={styles.courseKids} src={courseHeroImage} alt="" aria-hidden="true" />
    </section>
  );
}

function CareerHero({ hero }) {
  return (
    <section className={styles.careerHero}>
      <div className={styles.careerPortraits} aria-hidden="true">
        {careerFaces.map((image, index) => (
          <span className={styles[`careerFace${index + 1}`]} key={image}>
            <img src={image} alt="" />
          </span>
        ))}
      </div>
      <div className={styles.careerHeroInner}>
        <span>{hero.eyebrow}</span>
        <h1>
          Work with people
          <br />
          <em>who shape futures</em>
        </h1>
        <p>{hero.copy}</p>
        <a href="#career-openings" data-link>View Open Positions</a>
      </div>
    </section>
  );
}

export function CardsPage({ data, hero, items, kind }) {
  return (
    <>
      {kind === "course" && <CourseHero hero={hero} />}
      {kind === "career" && <CareerHero hero={hero} />}
      {kind !== "course" && kind !== "career" && <PageHero {...hero} />}
      <section className={styles.section} id={kind === "career" ? "career-openings" : undefined}>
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

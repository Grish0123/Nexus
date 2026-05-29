import { PageHero } from "../components/common/PageHero.jsx";
import { leadership, media, pageHero, teamMembers } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./Pages.module.scss";

export function AboutPage({ data }) {
  const hero = pageHero(data, "about", {
    copy: "A school culture built around disciplined learning, care, confidence, and family trust.",
    eyebrow: "About Nexus",
    image_url: data.about?.hero_video?.image_url || siteImages.audience,
    title: "Learning with discipline, confidence, and care."
  });
  const journey = data.about?.about_journey?.[0] || {};
  const intro = data.home?.about_section?.description || "Nexus School is committed to providing quality education that nurtures knowledge, creativity, confidence, and character.";
  const leaders = leadership(data);
  const team = teamMembers(data);

  return (
    <>
      <PageHero {...hero} />
      <section className={styles.section}>
        <div className={`${styles.inner} ${styles.split}`}>
          <img src={siteImages.speaker} alt="Nexus leadership" />
          <div className={styles.sectionHead}>
            <span>Our Story</span>
            <h2>Our story starts with every learner who walks through Nexus.</h2>
            <p>{intro}</p>
          </div>
        </div>
      </section>
      <section className={styles.sectionMuted}>
        <div className={`${styles.inner} ${styles.storyGrid}`}>
          <div className={styles.sectionHead}>
            <span>{journey.title || "Our Journey"}</span>
            <h2>Built on values, sharpened by results.</h2>
            <p>{journey.description || "Nexus stands on a strong foundation of academic care, disciplined learning, leadership, and family trust. From classroom confidence to public events and achievements, the school experience helps learners grow with purpose."}</p>
            <div className={styles.pills}>
              {(data.home?.about_section?.features || ["Quality Education", "Experienced Teachers", "Modern Learning", "Student Confidence"]).map((feature) => (
                <span key={feature}>{feature}</span>
              ))}
            </div>
          </div>
          <img src={media(journey.image_url || journey.image || siteImages.stage)} alt="Nexus journey" />
        </div>
      </section>
      <section className={styles.section}>
        <div className={styles.inner}>
          <div className={styles.sectionHead}>
            <span>Leadership</span>
            <h2>Guidance from the people shaping Nexus.</h2>
          </div>
          <div className={styles.leadershipGrid}>
            {leaders.map((leader) => (
              <article className={`${styles.card} ${leader.featured ? styles.featuredCard : ""}`} key={leader.author}>
                <img src={media(leader.image_url || leader.image)} alt={leader.author} />
                <div>
                  <span>{leader.title}</span>
                  <h3>{leader.author}</h3>
                  <p>{leader.message}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.sectionMuted}>
        <div className={styles.inner}>
          <div className={styles.sectionHead}>
            <span>People of Nexus</span>
            <h2>A school becomes trusted through its team.</h2>
          </div>
          <div className={styles.teamGrid}>
            {team.slice(0, 6).map((member) => (
              <article className={styles.teamCard} key={member.name}>
                <img src={media(member.image_url || member.image)} alt={member.name} />
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

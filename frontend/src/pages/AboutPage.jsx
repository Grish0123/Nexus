import { useEffect, useMemo, useRef, useState } from "react";
import { leadership, media, pageHero, teamMembers } from "../utils/content";
import { siteImages } from "../data/siteImages";
import styles from "./AboutPage.module.scss";

const facultyDescriptions = {
  "Academic Team": "Subject teachers and class mentors who keep everyday learning structured, engaging, and focused on progress.",
  "Student Support Team": "Care-focused staff who guide students with confidence, discipline, wellbeing, and regular family communication.",
  "Activity Coordinators": "Event and club coordinators who help students discover leadership, creativity, teamwork, and public confidence."
};

const facultyMembers = {
  "Academic Team": ["Subject Teachers", "Class Teachers", "Exam Coordinators", "Learning Mentors"],
  "Student Support Team": ["Student Counsellor", "Discipline Incharge", "Parent Relations Team", "Wellbeing Mentor"],
  "Activity Coordinators": ["ECA Coordinator", "Sports Coordinator", "House Incharges", "Event Volunteers"]
};

export function AboutPage({ data }) {
  const [openFaculty, setOpenFaculty] = useState(null);
  const [activeHero, setActiveHero] = useState(0);
  const [storyProgress, setStoryProgress] = useState(0);
  const storyRef = useRef(null);
  const hero = pageHero(data, "about", {
    copy: "A school culture built around disciplined learning, care, confidence, and family trust.",
    eyebrow: "About Nexus",
    image_url: data.about?.hero_video?.image_url || siteImages.audience,
    title: "Learning with discipline, confidence, and care."
  });
  const heroSlides = [
    {
      image: media(hero.image_url || siteImages.audience),
      title: hero.title,
      copy: hero.copy,
      action: "Explore Nexus"
    },
    {
      image: siteImages.stage,
      title: "A learning culture built with care.",
      copy: "Students grow through discipline, confidence, achievement, and meaningful school experiences.",
      action: "View Gallery"
    },
    {
      image: siteImages.success,
      title: "Every learner has a story here.",
      copy: "Nexus brings families, teachers, and students together around strong values and bright futures.",
      action: "Start Admission"
    }
  ];
  const journey = data.about?.about_journey?.[0] || {};
  const intro = data.home?.about_section?.description || "Nexus School is committed to quality education that builds knowledge, creativity, confidence, and character. Our story begins with every learner’s curiosity and potential, supported by dedicated teachers, a caring environment, and meaningful learning experiences.";
  const introWords = useMemo(() => intro.split(/\s+/).filter(Boolean), [intro]);
  const highlightedIntroWords = Math.ceil(storyProgress * introWords.length);
  const journeyImages = [
    media(journey.image_url || journey.image || siteImages.stage),
    siteImages.audience,
    siteImages.award
  ];
  const leaders = leadership(data);
  const team = teamMembers(data);
  const highlightedMessages = leaders.slice(0, 3);
  const highlightedNames = new Set(highlightedMessages.map((leader) => leader.author));
  const faculty = team.filter((member) => !highlightedNames.has(member.name)).slice(0, 3).map((member) => {
    const members = Array.isArray(member.members) ? member.members : facultyMembers[member.name];

    return {
      ...member,
      description: member.description || facultyDescriptions[member.name] || "A dedicated faculty group supporting students through learning, care, activities, and school life.",
      members: members || ["Faculty Lead", "Class Mentors", "Support Members"]
    };
  });

  useEffect(() => {
    function updateStoryProgress() {
      const element = storyRef.current;

      if (!element) return;

      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight || document.documentElement.clientHeight;
      const start = viewport * 0.82;
      const end = viewport * 0.24;
      const nextProgress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));

      setStoryProgress(nextProgress);
    }

    updateStoryProgress();
    window.addEventListener("scroll", updateStoryProgress, { passive: true });
    window.addEventListener("resize", updateStoryProgress);

    return () => {
      window.removeEventListener("scroll", updateStoryProgress);
      window.removeEventListener("resize", updateStoryProgress);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveHero((current) => (current + 1) % heroSlides.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <>
      <section className={styles.aboutHero}>
        <div className={styles.aboutHeroTrack} style={{ transform: `translateX(-${activeHero * 100}%)` }}>
          {heroSlides.map((slide) => (
            <img src={slide.image} alt="" aria-hidden="true" key={slide.title} />
          ))}
        </div>
        <button
          className={`${styles.aboutHeroArrow} ${styles.aboutHeroPrev}`}
          onClick={() => setActiveHero((activeHero - 1 + heroSlides.length) % heroSlides.length)}
          type="button"
          aria-label="Previous about slide"
        >
          ‹
        </button>
        <button
          className={`${styles.aboutHeroArrow} ${styles.aboutHeroNext}`}
          onClick={() => setActiveHero((activeHero + 1) % heroSlides.length)}
          type="button"
          aria-label="Next about slide"
        >
          ›
        </button>
        <div className={styles.aboutHeroInner}>
          <article className={styles.aboutHeroCard}>
            <span>{hero.eyebrow}</span>
            <h1>{heroSlides[activeHero].title}</h1>
            <p>{heroSlides[activeHero].copy}</p>
            <a href={activeHero === 1 ? "/gallery" : "/admissions"} data-link>{heroSlides[activeHero].action}</a>
          </article>
        </div>
        <div className={styles.aboutHeroBars}>
          {heroSlides.map((slide, index) => (
            <button
              className={index === activeHero ? styles.aboutHeroBarActive : ""}
              key={slide.title}
              onClick={() => setActiveHero(index)}
              type="button"
              aria-label={`Show about slide ${index + 1}`}
            />
          ))}
        </div>
      </section>
      <section className={styles.storyHighlight}>
        <div className={`${styles.inner} ${styles.storyHighlightInner}`} ref={storyRef}>
          <span>Our Story</span>
          <h2>
            {introWords.map((word, index) => (
              <span className={index < highlightedIntroWords ? styles.storyWordActive : ""} key={`${word}-${index}`}>
                {word}{" "}
              </span>
            ))}
          </h2>
          <div className={styles.storyActions}>
            <a href="/admissions" data-link>Start Admission</a>
            <a href="/gallery" data-link>View Gallery</a>
          </div>
        </div>
      </section>
      <section className={styles.sectionMuted}>
        <div className={`${styles.inner} ${styles.journeyShowcase}`}>
          <div className={`${styles.sectionHead} ${styles.journeyHead}`}>
            <span>{journey.title || "Our Journey"}</span>
            <h2>Built on values, sharpened by results.</h2>
            <p>{journey.description || "Nexus stands on a strong foundation of academic care, disciplined learning, leadership, and family trust. From classroom confidence to public events and achievements, the school experience helps learners grow with purpose."}</p>
            <div className={styles.pills}>
              {(data.home?.about_section?.features || ["Quality Education", "Experienced Teachers", "Modern Learning", "Student Confidence"]).map((feature) => (
                <span key={feature}>{feature}</span>
              ))}
            </div>
          </div>
          <div className={styles.journeyImageGrid}>
            {journeyImages.map((image, index) => (
              <img src={image} alt={`Nexus journey ${index + 1}`} key={image} />
            ))}
          </div>
        </div>
      </section>
      <section className={styles.section}>
        <div className={`${styles.inner} ${styles.leadershipSection}`}>
          <div className={`${styles.sectionHead} ${styles.centerHead}`}>
            <span>Messages From Leadership</span>
            <h2>Guidance from the people shaping Nexus.</h2>
            <p>Thoughtful leadership, experienced educators, and a caring faculty shape the learning culture at Nexus.</p>
          </div>

          <div className={styles.messageGrid}>
            {highlightedMessages.map((leader) => (
              <article className={styles.messageCard} key={leader.author}>
                <img src={media(leader.image_url || leader.image)} alt={leader.author} />
                <div>
                  <span>{leader.title}</span>
                  <h3>{leader.author}</h3>
                  <p>{leader.message}</p>
                </div>
              </article>
            ))}
          </div>

          <div className={styles.facultyBlock}>
            <div className={styles.facultyIntro}>
              <div>
                <span>Faculty Support</span>
                <h3>The team behind everyday learning.</h3>
              </div>
            </div>
            <div className={styles.facultyGrid}>
              {faculty.map((member) => (
                <article className={`${styles.facultyCard} ${openFaculty === member.name ? styles.facultyCardOpen : ""}`} key={member.name}>
                  <img src={media(member.image_url || member.image)} alt={member.name} />
                  <div>
                    <span>{member.role}</span>
                    <h3>{member.name}</h3>
                    <p>{member.description}</p>
                    <button
                      type="button"
                      aria-expanded={openFaculty === member.name}
                      onClick={() => setOpenFaculty(openFaculty === member.name ? null : member.name)}
                    >
                      {openFaculty === member.name ? "Show less" : "Explore team"}
                    </button>
                    {openFaculty === member.name && (
                      <ul>
                        {member.members.map((facultyMember) => (
                          <li key={facultyMember}>{facultyMember}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

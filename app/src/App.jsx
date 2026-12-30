import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import projectsData from "../../project.json";
import galleryData from "../../gallery.json";
const socialLinks = [
  { name: "GitHub", href: "https://github.com/wicaksonohanif", icon: "/icons/github.svg" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/wicaksono-hanif-supriyanto-8959332a4", icon: "/icons/linkedin.svg" },
  { name: "YouTube", href: "https://www.youtube.com/@wicaksonohanif", icon: "/icons/youtube.svg" },
  { name: "Medium", href: "https://medium.com/@wicaksonohanif_", icon: "/icons/medium.svg" },
  { name: "Instagram", href: "https://www.instagram.com/wicaksonohanif_/", icon: "/icons/instagram.svg" }
];

const channels = [
  {
    eyebrow: "COMMUNITY",
    title: "Nifnetwork",
    description: "Project documentation, activities, and everyday moments.",
    label: "Visit Instagram",
    href: "https://www.instagram.com/niifnetwork_/",
    image: "/blogpost_thumbnail/niifnetwork_thumbnail.png",
    className: "channel-network"
  }
];

const professionalExperiences = [
  {
    period: "Jul 2026 — Present",
    role: "Data Analyst",
    organization: "PT Tunas Ridean Tbk. (Tunas Group)",
    location: "Pasar Minggu, Jakarta, Indonesia",
    highlights: [
      "Analyzed transaction data and developed process automation.",
      "Built RPA workflows to collect company transaction data automatically.",
      "Designed an automatic tax reconciliation workflow using KNIME Analytics Platform."
    ]
  },
  {
    period: "Feb 2026 — Present",
    role: "Associate Data Scientist Course Instructor",
    organization: "Lembaga Pengembangan Komputerisasi, Universitas Gunadarma",
    location: "Depok, West Java, Indonesia",
    highlights: [
      "Led intensive data science training for cohorts of 25 participants.",
      "Taught data science, AI, Python, Flask, database design, and CRUD operations.",
      "Designed BNSP-aligned modules and guided case studies and programming labs."
    ]
  },
  {
    period: "Sep 2024 — Present",
    role: "HPC UG Development Team",
    organization: "High Performance Computing (HPC), Universitas Gunadarma",
    location: "Depok, West Java, Indonesia",
    highlights: [
      "Developed data science and HPC lab modules for university and external programs.",
      "Presented NVIDIA DGX-1 and DGX A100 systems to institutional and international visitors; mentored workshops."
    ]
  },
  {
    period: "Sep 2024 — Present",
    role: "Assistant, Mata Kuliah Praktikum Unggulan (DGX)",
    organization: "High Performance Computing (HPC), Universitas Gunadarma",
    location: "Depok, West Java, Indonesia",
    highlights: [
      "Guided students using NVIDIA DGX systems and helped troubleshoot programming tasks.",
      "Contributed to AI research and prepared teams for AI and data science competitions."
    ]
  },
  {
    period: "Jan 2026 — May 2026",
    role: "Data Mining Course Instructor",
    organization: "karsakarsa",
    location: "Indonesia",
    highlights: [
      "Taught online data mining classes with 10+ participants per batch.",
      "Created a beginner-friendly curriculum and taught the CRISP-DM methodology.",
      "Guided end-to-end machine learning projects using Python, Scikit-Learn, PyTorch, and Streamlit."
    ]
  },
  {
    period: "Sep 2025",
    role: "Data Analyst",
    organization: "Selawe Labs",
    location: "Indonesia",
    highlights: [
      "Collected and analyzed social media comments about brands, campaigns, and trending topics.",
      "Built analytics workflows with NLP-based sentiment analysis and presented findings to stakeholders."
    ]
  },
  {
    period: "Feb 2025 — Aug 2025",
    role: "International Summer Course Assistant",
    organization: "High Performance Computing (HPC), Universitas Gunadarma",
    location: "Depok, West Java, Indonesia",
    highlights: [
      "Supported instructors during intensive lecture sessions.",
      "Demonstrated end-to-end NLP projects and discussed research in English with international faculty."
    ]
  },
  {
    period: "Sep 2024 — Feb 2026",
    role: "Associate Data Scientist Course Assistant",
    organization: "Lembaga Pengembangan Komputerisasi, Universitas Gunadarma",
    location: "Depok, West Java, Indonesia",
    highlights: [
      "Supported instructors in delivering industry-aligned data science courses.",
      "Taught Python, web development, data collection, understanding, and preparation; helped debug learner projects."
    ]
  }
];

function ExternalLink({ href, children, className = "", ...props }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={className}
      {...props}
    >
      {children}
    </a>
  );
}

function Reveal({ children, className = "", ...props }) {
  return (
    <div className={`reveal ${className}`} {...props}>
      {children}
    </div>
  );
}

function ProjectCard({ project, featured = false, compact = false }) {
  const [description, setDescription] = useState("");

  useEffect(() => {
    const repository = project.url.replace("https://github.com/", "");
    const controller = new AbortController();

    fetch(`https://api.github.com/repos/${repository}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (data.description) setDescription(data.description);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.info(`Using local project details for ${repository}.`);
        }
      });

    return () => controller.abort();
  }, [project.url]);

  return (
    <article className={`project-card ${featured ? "project-featured" : ""} ${compact ? "project-compact" : ""}`}>
      <ExternalLink href={project.url} className="project-image-link" aria-label={`View ${project.title} on GitHub`}>
        <img src={`/${project.image.replace(/^assets\//, "")}`} alt="" loading="lazy" />
        <span className="image-arrow" aria-hidden="true">↗</span>
      </ExternalLink>
      <div className="project-copy">
        <p className="eyebrow">{featured ? "FEATURED PROJECT" : "SELECTED WORK"}</p>
        <h3><ExternalLink href={project.url}>{project.title}</ExternalLink></h3>
        {featured && (
          <p className="project-description">
            {description || "Explore the project, methodology, and results in the repository."}
          </p>
        )}
        {featured && <ExternalLink href={project.url} className="text-link">Explore repository <span aria-hidden="true">↗</span></ExternalLink>}
      </div>
    </article>
  );
}

function MediumStories() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/medium-posts", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Medium feed returned ${response.status}`);
        return response.json();
      })
      .then((data) => {
        setPosts(data.posts);
        setStatus("ready");
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setStatus("error");
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <section className="medium-stories glass-panel" aria-labelledby="medium-heading">
      <div className="medium-heading">
        <div>
          <p className="eyebrow">LATEST FROM MEDIUM</p>
          <h3 id="medium-heading">Catatan Mingguan Hanif.</h3>
        </div>
        <ExternalLink href="https://medium.com/@wicaksonohanif_" className="text-link">All stories <span aria-hidden="true">↗</span></ExternalLink>
      </div>
      {status === "loading" && <p className="medium-message">Loading the latest stories…</p>}
      {status === "error" && <p className="medium-message">Stories are temporarily unavailable. Visit my Medium profile to see the latest.</p>}
      {status === "ready" && posts.length === 0 && <p className="medium-message">No Medium stories were found in the feed yet.</p>}
      {status === "ready" && posts.length > 0 && (
        <div className="medium-story-grid">
          {posts.slice(0, 1).map((post) => (
            <ExternalLink key={post.link} href={post.link} className="medium-story">
              <img src={post.thumbnail} alt="" loading="lazy" />
              <span className="medium-story-content">
                <span className="medium-story-title">{post.title}</span>
                <span className="medium-story-excerpt">{post.excerpt}</span>
                <span className="text-link">Read the story <span aria-hidden="true">↗</span></span>
              </span>
              <span className="medium-story-arrow" aria-hidden="true">↗</span>
            </ExternalLink>
          ))}
        </div>
      )}
    </section>
  );
}

function LatestYouTubeVideo() {
  const [video, setVideo] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/youtube-latest", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`YouTube feed returned ${response.status}`);
        return response.json();
      })
      .then((data) => {
        setVideo(data.video);
        setStatus("ready");
      })
      .catch((error) => {
        if (error.name !== "AbortError") setStatus("error");
      });

    return () => controller.abort();
  }, []);

  return (
    <article className="channel-card channel-youtube">
      {status === "ready" && video ? (
        <div className="youtube-player">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
            title={video.title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="youtube-placeholder">
          {status === "loading" ? "Loading latest public video…" : "The latest video is temporarily unavailable."}
        </div>
      )}
      <div className="channel-copy">
        <p className="eyebrow">LATEST PUBLIC VIDEO</p>
        <h3>{video?.title || "Latest from YouTube"}</h3>
        {video && <ExternalLink href={video.link} className="text-link">Open on YouTube <span aria-hidden="true">↗</span></ExternalLink>}
        {!video && status === "error" && <ExternalLink href="https://www.youtube.com/@wicaksonohanif" className="text-link">Visit my channel <span aria-hidden="true">↗</span></ExternalLink>}
      </div>
    </article>
  );
}

function Contributions() {
  const [weeks, setWeeks] = useState([]);
  const [total, setTotal] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://github-contributions-api.jogruber.de/v4/wicaksonohanif?y=last", {
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) throw new Error("Contribution feed unavailable");
        return response.json();
      })
      .then((data) => {
        const days = data.contributions || [];
        const padded = [...Array(Math.max(0, 7 - new Date(days[0]?.date).getDay())).fill(null), ...days];
        const grouped = [];
        for (let index = 0; index < padded.length; index += 7) grouped.push(padded.slice(index, index + 7));
        setWeeks(grouped);
        setTotal(data.total?.lastYear ?? days.reduce((sum, day) => sum + day.count, 0));
      })
      .catch((error) => {
        if (error.name !== "AbortError") setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="contribution-panel glass-panel">
      <div className="contribution-heading">
        <div>
          <p className="eyebrow">OPEN SOURCE, IN PROGRESS</p>
          <h3>Showing up, one commit at a time.</h3>
        </div>
        <p className="contribution-total">{total === null ? " " : <><strong>{total}</strong><span> contributions in the last year</span></>}</p>
      </div>
      {failed ? (
        <p className="feed-fallback">Contribution activity is temporarily unavailable. Visit my GitHub profile to see the latest.</p>
      ) : (
        <div className="contribution-scroll" aria-label="GitHub contributions over the last year">
          <div className="contribution-grid">
            {weeks.flatMap((week, weekIndex) =>
              week.map((day, dayIndex) =>
                day ? (
                  <span
                    key={`${weekIndex}-${dayIndex}`}
                    className={`contribution-day level-${Math.min(day.level ?? (day.count ? 1 : 0), 4)}`}
                    title={`${day.count} contributions on ${day.date}`}
                  />
                ) : <span key={`${weekIndex}-${dayIndex}`} className="contribution-day empty" />
              )
            )}
          </div>
          <div className="contribution-legend"><span>Less</span>{[0, 1, 2, 3, 4].map((level) => <i key={level} className={`contribution-day level-${level}`} />)}<span>More</span></div>
        </div>
      )}
      <ExternalLink href="https://github.com/wicaksonohanif" className="text-link">View GitHub profile <span aria-hidden="true">↗</span></ExternalLink>
    </section>
  );
}

function App() {
  const projects = projectsData.projects;
  const gallery = galleryData.images;
  const [menuOpen, setMenuOpen] = useState(false);
  const [visibleGallery, setVisibleGallery] = useState(8);
  const [visibleProjectList, setVisibleProjectList] = useState(3);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [visibleGallery, visibleProjectList]);

  return (
    <>
      <header className="site-header">
        <nav className="nav-shell" aria-label="Main navigation">
          <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>
            <img src="/icons/logo_dark.png" alt="" />
            <span>Wicaksono Hanif<span className="brand-dot">.</span></span>
          </a>
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span />
          </button>
          <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
            {["About", "Work", "Writing", "Gallery", "Contact"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{item}</a>
            ))}
            <ExternalLink href="https://github.com/wicaksonohanif" className="nav-cta">GitHub <span aria-hidden="true">↗</span></ExternalLink>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
          <div className="hero-inner page-shell">
            <div className="hero-copy">
              <p className="hero-kicker"><span className="status-dot" /> DATA SCIENCE <span className="kicker-divider">/</span> AUTOMATION</p>
              <h1>Turning complex data into <em>clear impact.</em></h1>
              <p className="hero-description">I'm Wicaksono Hanif, a data scientist and automation engineer building thoughtful machine learning solutions—from raw data to useful applications.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#work">Explore my work <span aria-hidden="true">↘</span></a>
                <a className="button button-quiet" href="#contact">Let's connect <span aria-hidden="true">↗</span></a>
              </div>
              <div className="hero-socials" aria-label="Social profiles">
                {socialLinks.map((link) => <ExternalLink key={link.name} href={link.href} aria-label={link.name}><img src={link.icon} alt="" /></ExternalLink>)}
              </div>
            </div>
            <div className="hero-visual">
              <div className="portrait-frame">
                <img className="portrait" src="/profile_img/profile_pict.png" alt="Portrait of Wicaksono Hanif" />
                <div className="portrait-stamp"><span>CURIOUS<br />BY DESIGN</span><span className="stamp-star">✳</span></div>
              </div>
              <div className="floating-note note-top"><span className="note-icon">✳</span><span>Research<br />meets practice</span></div>
              <div className="floating-note note-bottom"><span className="note-metric">01</span><span>Build with<br />purpose</span></div>
              <span className="visual-orbit orbit-one" /><span className="visual-orbit orbit-two" />
            </div>
            <a className="scroll-cue" href="#about"><span /> SCROLL TO EXPLORE</a>
          </div>
        </section>

        <section className="about-section section-pad" id="about">
          <div className="page-shell about-layout">
            <Reveal className="about-image-wrap">
              <img src="/profile_img/about_pict.png" alt="Wicaksono working on a project" loading="lazy" />
              <span className="image-caption">A little context behind the code.</span>
            </Reveal>
            <Reveal className="about-copy">
              <p className="eyebrow">A LITTLE ABOUT ME</p>
              <h2>Curiosity is where the best work <em>begins.</em></h2>
              <p>I'm a final-year Informatics student focused on data science, machine learning, and automation. I enjoy building end-to-end pipelines across text, audio, and computer vision—and making the results useful beyond a notebook.</p>
              <p>Alongside technical work, I've led technical teams and supported others as a laboratory assistant. I'm exploring opportunities in data analytics, data science, and AI/ML engineering.</p>
              <div className="skill-list">
                {["Data Science", "Machine Learning", "Data Analytics", "Automation", "Computer Vision", "Audio Processing"].map((skill) => <span key={skill}>{skill}</span>)}
              </div>
              <a className="text-link" href="#contact">More about my journey <span aria-hidden="true">↘</span></a>
            </Reveal>
          </div>
        </section>

        <section className="experience-section section-pad" id="experience">
          <div className="page-shell">
            <Reveal className="section-heading experience-heading">
              <div><p className="eyebrow">WHERE I'VE MADE AN IMPACT</p><h2>Professional <em>experience.</em></h2></div>
            </Reveal>
            <div className="experience-timeline" aria-label="Professional experience timeline">
              <div className="experience-track">
                {professionalExperiences.map((experience) => (
                  <Reveal className="experience-item" key={`${experience.organization}-${experience.role}`}>
                    <span className="experience-node" aria-hidden="true" />
                    <article className="experience-card">
                      <p className="experience-period">{experience.period}</p>
                      <h3>{experience.role}</h3>
                      <p className="experience-organization">{experience.organization}</p>
                      <p className="experience-location">{experience.location}</p>
                      <ul>
                        {experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                      </ul>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="work-section section-pad" id="work">
          <div className="page-shell">
            <Reveal className="section-heading">
              <div><p className="eyebrow">SELECTED PROJECTS</p><h2>Work with a point <em>of view.</em></h2></div>
            </Reveal>
            <div className="featured-projects">
              {projects.slice(0, 3).map((project, index) => (
                <Reveal key={project.url} className={index === 0 ? "featured-wrap" : "small-feature-wrap"}>
                  <ProjectCard project={project} featured={index === 0} compact={index > 0} />
                </Reveal>
              ))}
            </div>
            <Reveal className="project-list-wrap">
              <div className="project-list-heading"><p className="eyebrow">MORE EXPERIMENTS</p><span></span></div>
              <ul className="project-list">
                {projects.slice(3, 3 + visibleProjectList).map((project, index) => (
                  <li key={project.url}><span className="project-index">0{index + 4}</span><ExternalLink href={project.url}>{project.title}</ExternalLink><span className="list-arrow" aria-hidden="true">↗</span></li>
                ))}
              </ul>
              {visibleProjectList < projects.length - 3 && (
                <button className="button button-outline project-more" onClick={() => setVisibleProjectList((count) => Math.min(count + 3, projects.length - 3))}>
                  View more projects <span aria-hidden="true">↓</span>
                </button>
              )}
            </Reveal>
            <Reveal><Contributions /></Reveal>
          </div>
        </section>

        <section className="writing-section section-pad" id="writing">
          <div className="page-shell">
            <Reveal className="section-heading writing-heading">
              <div><p className="eyebrow">BEYOND THE PORTFOLIO</p><h2>Ideas &amp; <em>Thoughts.</em></h2></div>
            </Reveal>
            <Reveal><MediumStories /></Reveal>
            <div className="channel-grid">
                <Reveal><LatestYouTubeVideo /></Reveal>
                {channels.map((channel) => (
                  <Reveal key={channel.eyebrow}>
                    <article className={`channel-card ${channel.className}`}>
                      <ExternalLink href={channel.href} className="channel-image"><img src={channel.image} alt="" loading="lazy" /><span className="channel-arrow">↗</span></ExternalLink>
                      <div className="channel-copy"><p className="eyebrow">{channel.eyebrow}</p><h3>{channel.title}</h3><p>{channel.description}</p><ExternalLink href={channel.href} className="text-link">{channel.label} <span aria-hidden="true">↗</span></ExternalLink></div>
                    </article>
                  </Reveal>
                ))}
            </div>
          </div>
        </section>

        <section className="gallery-section section-pad" id="gallery">
          <div className="page-shell">
            <Reveal className="section-heading gallery-heading">
              <div><p className="eyebrow">CAPTURED MOMENTS</p><h2>Outside the <em>screen.</em></h2></div>
            </Reveal>
            <div className="gallery-grid">
              {gallery.slice(0, visibleGallery).map((image, index) => (
                <Reveal key={image} className="gallery-item">
                  <img src={`/gallery/${image}`} alt={`Portfolio gallery moment ${index + 1}`} loading="lazy" />
                </Reveal>
              ))}
            </div>
            {visibleGallery < gallery.length && <button className="button button-outline gallery-more" onClick={() => setVisibleGallery((count) => Math.min(count + 8, gallery.length))}>Show more moments <span aria-hidden="true">↓</span></button>}
          </div>
        </section>

        <section className="contact-section section-pad" id="contact">
          <div className="page-shell contact-layout">
            <Reveal>
              <p className="eyebrow">FOR BUSINESS INQUIRIES &amp; COLLABORATIONS</p>
              <h2>Let's create something <em>meaningful together.</em></h2>
              <p className="contact-description">I'm open to conversations about data science, machine learning, automation, and new opportunities. Get in touch to discuss how we might work together.</p>
              <a className="button button-light" href="mailto:contact.wicaksonohanif@gmail.com">Email me <span aria-hidden="true">↗</span></a>
            </Reveal>
            <Reveal className="contact-card glass-panel">
              <p className="eyebrow">FIND ME AROUND THE WEB</p>
              <div className="contact-social-list">
                {socialLinks.map((link) => <ExternalLink key={link.name} href={link.href}><span>{link.name}</span><span aria-hidden="true">↗</span></ExternalLink>)}
              </div>
            </Reveal>
          </div>
          <footer className="page-shell footer"><span>© 2027 Wicaksono Hanif Supriyanto. All rights reserved.</span></footer>
        </section>
      </main>
      <Analytics />
    </>
  );
}

export default App;

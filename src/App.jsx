import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { fadeInUp } from "./motion";
import { useDarkMode } from "./useDarkMode";
import { Github, Linkedin, Mail, Instagram, Facebook } from "lucide-react";

const Experiences = lazy(() => import("./components/Experiences"));
const Projects = lazy(() => import("./components/Projects"));
const ContactForm = lazy(() => import("./components/ContactForm"));
const ImageViewer = lazy(() => import("./components/ImageViewer"));

function App() {
  const darkMode = useDarkMode();
  const [expandedImage, setExpandedImage] = useState(null);
  const imageTrigger = useRef(null);

  const openImage = (src, alt, isLogo = false) => {
    imageTrigger.current = document.activeElement;
    setExpandedImage({ src, alt, isLogo });
  };

  useEffect(() => {
    if (!expandedImage) return;
    const trigger = imageTrigger.current;
    // nav, theme toggle and footer live in the Astro layout, outside this component
    const chrome = document.querySelectorAll('[data-chrome]');
    chrome.forEach((el) => { el.inert = true; });
    const onKeyDown = (e) => { if (e.key === 'Escape') setExpandedImage(null); };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      chrome.forEach((el) => { el.inert = false; });
      // runs after the page is no longer inert, so focus can return to what opened the viewer
      trigger?.focus();
    };
  }, [expandedImage]);

  return (
    <MotionConfig reducedMotion="user">
      {/* inert while the image viewer is open, so Tab stays inside the dialog */}
      <div inert={expandedImage ? "" : undefined}>

        {/* Header Section */}
        <motion.header 
          initial="hidden" animate="visible" variants={fadeInUp}
          className="mb-16"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 mb-8 text-center sm:text-left">
            <div className="relative group">
              {/* Subtle ambient blur glow behind avatar */}
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-emerald-500/20 blur-md opacity-40 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <button 
                onClick={() => openImage("/images/email-avatar.jpeg", "Charles Terrenal")}
                aria-label="View profile photo"
                className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-black/15 dark:border-white/15 shrink-0 bg-[#e2e2dc] dark:bg-[#1a1a1a] transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:border-black/30 dark:hover:border-white/30 cursor-pointer block p-0 ring-1 ring-black/5 dark:ring-white/10"
              >
                <img
                  src="/images/email-avatar.jpeg"
                  alt="Charles Terrenal"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  width="128"
                  height="128"
                />
                
                {/* Diagonal light sheen overlay effect on hover */}
                <div 
                  className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" 
                  aria-hidden="true" 
                />
              </button>
            </div>
            <div className="pt-0 sm:pt-2 flex flex-col items-center sm:items-start">
              <h1 className="text-xl sm:text-2xl font-bold text-black dark:text-white mb-2 lowercase tracking-tight transition-colors duration-500">charles vincent terrenal</h1>
              <p className="text-[13px] sm:text-sm text-black/60 dark:text-white/60 mb-4 leading-relaxed lowercase transition-colors duration-500">
                bs computer engineering student at pup, specializing in networking.<br className="hidden sm:block" />
                <span className="sm:hidden"> </span>aspiring to be a network engineer and a leader in tech.
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-3 sm:gap-4 text-black/50 dark:text-white/50 transition-colors duration-500 flex-wrap">
                <div className="flex items-center gap-4">
                  <a href="https://linkedin.com/in/charlesterrenal" target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="p-1.5 -m-1.5 rounded hover:text-black dark:hover:text-white transition-colors">
                    <Linkedin className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a href="https://github.com/charlesterrenal" target="_blank" rel="noreferrer" aria-label="GitHub profile" className="p-1.5 -m-1.5 rounded hover:text-black dark:hover:text-white transition-colors">
                    <Github className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a href="mailto:contact@charlesterrenal.com" aria-label="Send email" className="p-1.5 -m-1.5 rounded hover:text-black dark:hover:text-white transition-colors">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
                
                <div className="w-[1px] h-4 bg-black/10 dark:bg-white/10"></div>
                
                <div className="flex items-center gap-4">
                  <a href="https://www.instagram.com/charleiterrenal/" target="_blank" rel="noreferrer" aria-label="Instagram profile" className="p-1.5 -m-1.5 rounded hover:text-black dark:hover:text-white transition-colors">
                    <Instagram className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a href="https://www.facebook.com/charlesterrenal1/" target="_blank" rel="noreferrer" aria-label="Facebook profile" className="p-1.5 -m-1.5 rounded hover:text-black dark:hover:text-white transition-colors">
                    <Facebook className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Affiliations / Tools Pills */}
          <div className="flex flex-row flex-wrap justify-center sm:justify-start gap-2 sm:gap-2.5 mb-10">
            <a href="https://www.pup.edu.ph/cea/" target="_blank" rel="noreferrer" className="pill !no-underline text-left">
              <img src="/images/pup-logo.webp" alt="" className="w-5 h-5 rounded-md object-cover shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-black dark:text-white leading-tight transition-colors duration-500">pup</span>
                <span className="text-[11px] text-black/60 dark:text-white/60 leading-tight transition-colors duration-500 whitespace-nowrap">college of engineering</span>
              </div>
            </a>
            <a href="https://stellarph.io" target="_blank" rel="noreferrer" className="pill !no-underline text-left">
              <img src="/images/stellar-logo.webp" alt="" className="w-5 h-5 rounded-md object-cover shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-black dark:text-white leading-tight transition-colors duration-500">stellarph</span>
                <span className="text-[11px] text-black/60 dark:text-white/60 leading-tight transition-colors duration-500">tech intern</span>
              </div>
            </a>
            <a href="https://www.linkedin.com/company/cncp-mnl/" target="_blank" rel="noreferrer" className="pill !no-underline text-left">
              <img src="/images/cncp-logo.webp" alt="" className="w-5 h-5 rounded-md object-cover shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-black dark:text-white leading-tight transition-colors duration-500">cncp</span>
                <span className="text-[11px] text-black/60 dark:text-white/60 leading-tight transition-colors duration-500 whitespace-nowrap">ent. networking</span>
              </div>
            </a>
            <a href="https://www.facebook.com/ICPEP.SE.PUPManila" target="_blank" rel="noreferrer" className="pill !no-underline text-left">
              <img src="/images/icpeppup-logo.webp" alt="" className="w-5 h-5 rounded-md object-cover shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-black dark:text-white leading-tight transition-colors duration-500 whitespace-nowrap">icpep.se - pup manila</span>
                <span className="text-[11px] text-black/60 dark:text-white/60 leading-tight transition-colors duration-500 whitespace-nowrap">avp internal</span>
              </div>
            </a>
          </div>
        </motion.header>

        {/* About Section */}
        <motion.section id="about" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="mb-16">
          <h2 className="section-title">about</h2>
          <p className="text-[13px] text-black/60 dark:text-white/60 leading-relaxed lowercase transition-colors duration-500 mb-8">
            i'm a computer engineering student at pup sta. mesa with a passion for networking, cloud computing, and self-hosted environments.<br /><br />
            i also love exploring virtualization and automation through my homelab setup, where i get hands-on experience building and breaking things.<br /><br />
            beyond my homelab, i'm highly active in the tech community and love attending and volunteering in local tech events.
          </p>
        </motion.section>

        {/* Experiences Section - Lazy Loaded */}
        <Suspense fallback={<div className="h-48 animate-pulse bg-black/5 dark:bg-white/5 rounded-xl mb-16" />}>
          <Experiences openImage={openImage} />
        </Suspense>

        {/* Education / Certifications Section */}
        <motion.section id="certifications" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="mb-16">
          <h2 className="section-title">certifications</h2>
          <div className="mt-8">
            {[
              { name: "data center foundation certificate (dcfc)", issuer: "epi · oct 2026", logo: "/images/epi-logo.webp", image: "/images/dcfc-certification.webp" },
              { name: "mechatronics servicing nc ii", issuer: "tesda", logo: "/images/tesda-logo.webp", image: "/images/nc2-ms.webp" },
              { name: "computer systems servicing nc ii", issuer: "tesda", logo: "/images/tesda-logo.webp", image: "/images/nc2-css.webp" },
            ].map((cert, i, certs) => (
              <div key={cert.name} className={`timeline-container${i === certs.length - 1 ? " !pb-0 !border-transparent" : ""}`}>
                <button onClick={() => openImage(cert.logo, `${cert.issuer.split(" · ")[0]} logo`, true)} aria-label={`View ${cert.issuer.split(" · ")[0]} logo`} className="timeline-icon cursor-pointer">
                  <img src={cert.logo} alt="" className="w-full h-full rounded-full object-cover bg-white" />
                </button>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-1 gap-2">
                  <h3 className="text-[13px] font-medium text-black dark:text-white lowercase transition-colors duration-500">
                    <button onClick={() => openImage(cert.image, `${cert.name} certificate`)} aria-label={`View ${cert.name} certificate`} className="text-left cursor-pointer underline-offset-4 decoration-black/30 dark:decoration-white/30 hover:underline focus-visible:underline">
                      {cert.name}
                    </button>
                  </h3>
                  <span className="text-xs text-black/60 dark:text-white/60 lowercase shrink-0 font-mono transition-colors duration-500">{cert.issuer}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Tech Stack */}
        <motion.section initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="mb-16">
          <h2 className="section-title">tech stack</h2>
          <div className="flex flex-wrap gap-2 mt-4">
            {["python", "javascript", "sql", "bash", "next.js", "supabase", "ansible", "docker/lxc", "proxmox ve", "vmware", "linux", "cisco ios", "cloudflare", "tailscale", "git", "eve-ng / gns3", "appsheet", "n8n", "gcp", "azure", "kanban / agile"].map((tech) => (
              <span key={tech} className="tech-pill">{tech}</span>
            ))}
          </div>
        </motion.section>

        {/* Projects Section - Lazy Loaded */}
        <Suspense fallback={<div className="h-64 animate-pulse bg-black/5 dark:bg-white/5 rounded-xl mb-16" />}>
          <Projects darkMode={darkMode} openImage={openImage} />
        </Suspense>

        {/* Let's Work Together Section - Lazy Loaded */}
        <motion.section id="contact" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeInUp} className="mb-12">
          <h2 className="section-title mb-6">let's work together</h2>
          <Suspense fallback={<div className="h-64 animate-pulse bg-black/5 dark:bg-white/5 rounded-xl" />}>
            <ContactForm darkMode={darkMode} />
          </Suspense>
        </motion.section>

      </div>

      {/* Fullscreen Image Viewer */}
      <AnimatePresence>
        {expandedImage && (
          <Suspense fallback={null}>
            <ImageViewer src={expandedImage.src} alt={expandedImage.alt} isLogo={expandedImage.isLogo} onClose={() => setExpandedImage(null)} />
          </Suspense>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;

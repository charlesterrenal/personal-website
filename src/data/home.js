// Homepage content. Sections (src/components/home/) read from here.
// Logo `slug` = file in src/icons/; `color` = brand hex shown on hover / when the row is lit.
// `slug: null` = no usable official SVG, so the name shows as text (shortcut: replace when one is found).
// logos are imported so <Image> can serve small optimized copies
import stellarLogo from "../assets/logos/stellar-logo.webp";
import sttgdcMark from "../assets/logos/sttgdc-mark.png";
import nexusLogo from "../assets/logos/nexus-logo.webp";
import cncpLogo from "../assets/logos/cncp-logo.webp";
import icpepLogo from "../assets/logos/icpeppup-logo.webp";
// community photos: one grade for all (brightness matched, saturation 0.85) from the originals; focus = object-position keeping faces in the phone crop
import stellarPhoto from "../assets/home/communities/stellarph.jpg";
import cncpPhoto from "../assets/home/communities/cncp.jpg";
import icpepPhoto from "../assets/home/communities/icpep.jpg";
import tdPhoto from "../assets/home/communities/tutorialsdojo.jpg";
import tdLogo from "../assets/logos/td-logo.png"; // community.tutorialsdojo.ai/brand/td-icon-192.png, white mark flattened on black
import hackathonsPhImg from "../assets/work/hackathons-ph.png";
import smarth2woImg from "../assets/work/smarth2wo.png";
import memoryHubImg from "../assets/work/memory-hub.png";
import orbitImg from "../assets/work/orbit.png";
import ahhsImg from "../assets/work/ahhs.png";

const cream = "#DFDCC9"; // near-black brand colors (OpenAI, Notion) stay cream

export const expertise = [
  {
    name: "Networking",
    claim: "I've worked on enterprise networks, on site and remote.",
    logos: [
      { name: "Cisco", slug: "cisco", color: "#1BA0D7" },
      { name: "Fortinet", slug: "fortinet", color: "#EE3124" },
      { name: "Palo Alto Networks", slug: "paloaltonetworks", color: "#F04E23" },
      { name: "Juniper", slug: "junipernetworks", color: "#84B135" },
      { name: "Wireshark", slug: "wireshark", color: "#1679A7" },
      // GNS3: white mark from GNS3's gns3-web-ui repo, recolored
      { name: "GNS3", slug: "gns3", color: "#1295CB" },
    ],
  },
  {
    name: "Cloud",
    claim: "I deploy projects on the big three clouds, and I'm active in their local communities.",
    logos: [
      { name: "AWS", slug: "amazonwebservices", color: "#FF9900" },
      { name: "Azure", slug: "microsoftazure", color: "#0078D4" },
      { name: "Google Cloud", slug: "googlecloud", color: "#4285F4" },
      { name: "Cloudflare", slug: "cloudflare", color: "#F38020" },
    ],
  },
  {
    name: "Homelab",
    claim: "I run my own server at home and watch it like production.",
    logos: [
      { name: "Docker", slug: "docker", color: "#2496ED" },
      { name: "Proxmox", slug: "proxmox", color: "#E57000" },
      { name: "Linux", slug: "linux", color: "#FCC624" },
      { name: "Tailscale", slug: "tailscale", color: "#ECEAE3" },
      { name: "nginx", slug: "nginx", color: "#009639" },
      { name: "Uptime Kuma", slug: "uptimekuma", color: "#5CDD8B" },
    ],
  },
  {
    name: "Web & IoT",
    claim: "I ship web apps on real deadlines, and sometimes the hardware too.",
    logos: [
      { name: "React", slug: "react", color: "#61DAFB" },
      { name: "Next.js", slug: "nextdotjs", color: "#ECEAE3" },
      { name: "Supabase", slug: "supabase", color: "#3FCF8E" },
      { name: "Vercel", slug: "vercel", color: "#ECEAE3" },
      { name: "FastAPI", slug: "fastapi", color: "#009688" },
      { name: "Espressif", slug: "espressif", color: "#E7352C" },
      { name: "MQTT", slug: "mqtt", color: "#ECEAE3" },
    ],
  },
  {
    name: "AI & Automation",
    claim: "I build with AI, and teach people to use it well.",
    logos: [
      { name: "Claude", slug: "claude", color: "#D97757" },
      { name: "OpenAI", slug: "openai", color: cream },
      { name: "Gemini", slug: "gemini", color: "#8E75B2" },
      { name: "n8n", slug: "n8n", color: "#FF91AC" },
      { name: "Python", slug: "python", color: "#3776AB" },
    ],
  },
  {
    name: "Productivity",
    claim: "I set up the docs, notes, chat and design tools that keep a team moving.",
    logos: [
      // Microsoft 365: the 2022 logo from Wikimedia Commons (Microsoft trademark). The file holds a cream silhouette and the real
      // gradient logo; Expertise.astro crossfades to the gradient when the cell lights (user's pick), so `color` only tints the silhouette
      { name: "Microsoft 365", slug: "microsoft365", color: "#7B83EB" },
      { name: "Notion", slug: "notion", color: cream },
      { name: "Obsidian", slug: "obsidian", color: "#7C3AED" },
      { name: "Slack", slug: "slack", color: "#E01E5A" },
      { name: "Figma", slug: "figma", color: "#F24E1E" },
      { name: "Canva", slug: "canva", color: "#00C4CC" },
    ],
  },
];

export const work = [
  {
    name: "HackathonsPH",
    year: "2026",
    line: "An index of every hackathon in the Philippines, so builders can find their next one. I led the build at StellarPH.",
    url: "https://www.hackathons.ph",
    image: hackathonsPhImg,
    imageAlt: "HackathonsPH homepage: \"Every hackathon in the Philippines\" beside a featured hackathon card",
    stack: [
      { name: "Next.js", slug: "nextdotjs", color: "#ECEAE3" },
      { name: "Supabase", slug: "supabase", color: "#3FCF8E" },
      { name: "Vercel", slug: "vercel", color: "#ECEAE3" },
      { name: "Cloudflare", slug: "cloudflare", color: "#F38020" },
      { name: "n8n", slug: "n8n", color: "#FF91AC" },
    ],
  },
  {
    name: "SmartH2wo",
    year: "2026",
    line: "A smart water dispenser for our PUP thesis: pay by QR or coins, with live monitoring and predictive maintenance.",
    url: "https://github.com/charlesterrenal/smarth2wo",
    image: smarth2woImg,
    imageAlt: "SmartH2wo landing page: \"Smart water management for the modern age\" on a dark blue background",
    stack: [
      { name: "Espressif", slug: "espressif", color: "#E7352C" },
      { name: "MQTT", slug: "mqtt", color: "#ECEAE3" },
      { name: "FastAPI", slug: "fastapi", color: "#009688" },
      { name: "React", slug: "react", color: "#61DAFB" },
      { name: "Supabase", slug: "supabase", color: "#3FCF8E" },
    ],
  },
  {
    name: "Memory Hub",
    year: "2026",
    line: "One plain-Markdown memory that all my AI tools share, so nothing I learn gets lost between chats.",
    url: "https://github.com/charlesterrenal/memory-hub",
    image: memoryHubImg,
    imageAlt: "The Memory Hub vault open in Obsidian: a dashboard of tasks beside a graph of linked notes",
    stack: [
      { name: "Obsidian", slug: "obsidian", color: "#7C3AED" },
      { name: "Python", slug: "python", color: "#3776AB" },
      { name: "Markdown", slug: "markdown", color: cream },
      { name: "Claude", slug: "claude", color: "#D97757" },
    ],
  },
  {
    name: "Orbit",
    year: "2026",
    line: "A dashboard for my homelab: every service's status and the server's health on one page.",
    url: "https://github.com/charlesterrenal/orbit-dashboard",
    image: orbitImg,
    imageAlt: "Orbit dashboard listing homelab services with their uptime, plus server CPU, memory and storage",
    stack: [
      { name: "React", slug: "react", color: "#61DAFB" },
      { name: "Vite", slug: "vite", color: "#646CFF" },
      { name: "Docker", slug: "docker", color: "#2496ED" },
      { name: "nginx", slug: "nginx", color: "#009639" },
      { name: "Proxmox", slug: "proxmox", color: "#E57000" },
    ],
  },
  {
    name: "AHHS",
    year: "2026",
    line: "A Humble Home Server: my Proxmox homelab on an old Dell laptop, split into containers for automation, media, monitoring and local AI.",
    url: "https://github.com/charlesterrenal/ahhs",
    image: ahhsImg,
    imageAlt: "Proxmox web console showing the homelab's containers and a server load graph",
    stack: [
      { name: "Proxmox", slug: "proxmox", color: "#E57000" },
      { name: "Docker", slug: "docker", color: "#2496ED" },
      { name: "Cloudflare", slug: "cloudflare", color: "#F38020" },
      { name: "Tailscale", slug: "tailscale", color: "#ECEAE3" },
      { name: "n8n", slug: "n8n", color: "#FF91AC" },
    ],
  },
];

export const experience = [
  {
    company: "StellarPH",
    logo: stellarLogo,
    url: "https://stellarph.io",
    dates: "Jun 2026 – present",
    role: "Tech Team",
    line: "Led intern delivery of HackathonsPH through launch and shipped PH100 2026 on a fixed deadline.",
  },
  {
    company: "ST Telemedia GDC",
    logo: sttgdcMark, // Figma export of the 2026 mark; sttgdc.com blocked scripted fetch (403), swap for the site's SVG if wanted
    inset: true, // mark sits inside the white tile with padding
    url: "https://www.sttelemediagdc.com/ph-en/",
    dates: "Feb – May 2026",
    role: "Network & Security",
    line: "Configured Cisco 9200 switches, built a Proxmox syslog server over VPN, and three AppSheet apps.",
  },
  {
    company: "Nexus Technologies",
    logo: nexusLogo,
    url: "https://nexustech.com.ph",
    dates: "Jul – Sep 2025",
    role: "Solutions & Services",
    line: "Serviced 400+ thermal printers and inspected networks across five client sites.",
  },
];

// order = carousel order, and it loops; the second slide is focused at load (user: StellarPH is the main slide).
// Tutorials Dojo (blue) sits between the two purples: StellarPH and, through the loop, Cisco NetConnect
export const communities = [
  {
    name: "Tutorials Dojo",
    role: null, // the community has no roles
    line: "Builders and people in tech coming together to collaborate.",
    color: "#0050B2",
    url: "https://community.tutorialsdojo.ai/community",
    logo: tdLogo,
    photo: tdPhoto, photoAlt: "A selfie with a fellow builder at a Tutorials Dojo meetup", focus: "55% 42%",
  },
  {
    name: "StellarPH",
    role: "Tech team",
    line: "Inspiring, educating, and backing Filipino founders. I'm on the team and handle tech at the events.",
    color: "#731DFF",
    url: "https://stellarph.io",
    logo: stellarLogo,
    photo: stellarPhoto, photoAlt: "The StellarPH team at PH100, in front of the event screen", focus: "50% 40%",
  },
  {
    name: "ICPEP.SE PUP Manila",
    role: "AVP Internal",
    line: "Internal affairs, paperwork, and updates for the CpE student body.",
    color: "#E5482A",
    url: "https://www.facebook.com/ICPEP.SE.PUPManila",
    logo: icpepLogo,
    photo: icpepPhoto, photoAlt: "ICPEP.SE PUP Manila members in a group photo", focus: "50% 35%",
  },
  {
    name: "Cisco NetConnect PUP",
    role: "Enterprise Networking Co‑Lead", // non-breaking hyphen: phones broke it after "Co-"
    line: "Manila chapter. Paperwork, events, and everything in between.",
    color: "#7B5CFF",
    url: "https://www.linkedin.com/company/cncp-mnl/",
    logo: cncpLogo,
    photo: cncpPhoto, photoAlt: "Cisco NetConnect members on a visit to the WhiteCloak office", focus: "55% 100%",
  },
];

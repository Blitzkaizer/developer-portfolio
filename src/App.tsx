import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Layers, 
  Cpu, 
  Code2, 
  ExternalLink, 
  BadgeCheck, 
  Sparkles, 
  MapPin, 
  Bot, 
  MessageSquare, 
  Terminal, 
  Check, 
  Copy, 
  Github, 
  FolderGit2, 
  ArrowRight,
  Maximize2,
  Database,
  Smartphone,
  Globe,
  Shuffle
} from 'lucide-react';

// Import SVG Assets
import thangamMockup from './assets/thangam-stores.svg';
import gydenJobMockup from './assets/gyden-job-2.0.svg';
import gydenRealEstateMockup from './assets/gyden-real-estate.svg';
import autoNewsMockup from './assets/auto-news-video.svg';
import discordMockup from './assets/discord-chat-automation.svg';

// Static import/definition of projects from projects_summary.json content
interface CodeSnippet {
  description: string;
  language: string;
  code: string;
}

interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  stack: string[];
  features: string[];
  flowchart: string;
  code_snippet: CodeSnippet;
}

const projectsData: Project[] = [
  {
    "id": "auto-news-video",
    "title": "Autonomous News Video Generator & Publisher",
    "tagline": "Headless daily news aggregator, video compiler, and YouTube publisher.",
    "description": "A fully automated pipeline that fetches daily news from regional RSS feeds, downloads relevant open-license Wikipedia images, synthesizes voiceovers, draws structured news cards, compiles MP4 videos, and publishes them with dynamic chapters to YouTube.",
    "stack": ["Python", "MoviePy", "Edge-TTS", "Pillow", "Feedparser", "Google API Client", "PowerShell", "OAuth 2.0"],
    "features": [
      "Dynamic News Collector: Aggregates stories from RSS feeds, extracts headlines/sources, and cleans HTML tags.",
      "MediaWiki Media Retriever: Extracts key proper nouns from headlines and queries the Wikipedia API to retrieve relevant CC-licensed original photos.",
      "Asynchronous TTS Subtitle Synthesizer: Leverages edge-tts to stream audio voiceovers, tracking word-boundary timings to build accurate SRT files.",
      "Pillow Frame Graphic Renderer: Automatically wraps text, draws category badge capsules, story bullet points, and dynamic progress bar overlays.",
      "Resumable YouTube Publisher: Integrates OAuth2 clients, checks for duplicates, and posts videos with descriptions listing chapter timestamps.",
      "Headless Scheduler: Registers administrative task triggers in Windows Task Scheduler using pythonw.exe to run completely silently."
    ],
    "flowchart": "Google News RSS Feeds -> News Collector -> Wikipedia Image Downloader & TTS Synthesizer -> Video Compiler (MoviePy) -> Output MP4 -> YouTube Data API v3",
    "code_snippet": {
      "description": "Asynchronous voice synthesis and word boundary tracking to generate SRT subtitles",
      "language": "python",
      "code": "communicate = edge_tts.Communicate(\n    text=script, \n    voice=self.voice,\n    rate=self.rate,\n    pitch=self.pitch\n)\nsubmaker = edge_tts.SubMaker()\n\nwith open(audio_path, \"wb\") as fp:\n    async for chunk in communicate.stream():\n        if chunk[\"type\"] == \"audio\":\n            fp.write(chunk[\"data\"])\n        elif chunk[\"type\"] == \"WordBoundary\":\n            submaker.feed(chunk)\n\nwith open(srt_path, \"w\", encoding=\"utf-8\") as fp:\n    fp.write(submaker.get_srt())"
    }
  },
  {
    "id": "discord-chat-automation",
    "title": "AI Discord Comedy Skit Simulator",
    "tagline": "Dynamic AI comedy scriptwriter, 30fps UI renderer, and YouTube Shorts publisher.",
    "description": "An automation system utilizing Google Gemini API to write comedy scripts, rendering the dialogue frame-by-frame as a simulated Discord UI with keyboard sounds, snap-zooms, and reaction memes, and uploading both landscape and portrait Shorts to YouTube.",
    "stack": ["Python", "Google Generative AI SDK", "Pillow", "MoviePy", "Google API Client", "PowerShell", "VBScript"],
    "features": [
      "Gemini Comedy Writer: Prompts gemini-2.5-flash with character personas, tracks history to prevent repetition, and hooks viewers within 3 seconds.",
      "Discord UI Simulator: Programmatically renders the dark-theme Discord interface at 30 FPS, wrapping messages, highlighting mentions, and caching circular avatars.",
      "Sine-Wave Typing Dots: Animates the typing indicator's rising/falling dots by modifying Y-offsets using sine functions based on frame index.",
      "Comedic Snap-Zoom & Coordinator Shake: Automatically scales the viewport to 1.15x magnification and shakes coordinates for 10 frames on vine_boom, metal_pipe, or error_buzz triggers.",
      "Spliced Meme Integrations: Adjusts timeline offset variables and splices full MP4 reaction clips from asset repositories into the frame sequences.",
      "Multi-Aspect Ratio Compilation: Outputs 1920x1080 landscape episodes and 1080x1920 portrait Shorts, generating click-through graphic thumbnails."
    ],
    "flowchart": "Dialogue Prompt -> Gemini Scriptwriter -> Discord UI Renderer (Pillow) -> Video Compositor (MoviePy) + Memes & SFX -> Landscape & Shorts -> YouTube Uploader",
    "code_snippet": {
      "description": "Pillow-rendered Discord typing animation utilizing sine wave offsets",
      "language": "python",
      "code": "if is_typing and typist_name:\n    typing_text = f\"{typist_name} is typing\"\n    draw.text((input_x1 + 10, typing_y), typing_text, fill=self.text_gray, font=typing_font)\n    \n    text_w = typing_font.getbbox(typing_text)[2] - typing_font.getbbox(typing_text)[0]\n    dot_base_x = input_x1 + 10 + text_w + 12\n    dot_base_y = typing_y + (typing_font.getbbox(typing_text)[3] - typing_font.getbbox(typing_text)[1]) // 2 + 6\n    \n    for dot_idx in range(3):\n        delay = dot_idx * 0.4\n        offset_y = math.sin(frame_idx * 0.25 - delay) * 5\n        dot_x = dot_base_x + dot_idx * 12\n        draw.ellipse((dot_x - 3, dot_base_y + offset_y - 3, dot_x + 3, dot_base_y + offset_y + 3), fill=self.text_gray)"
    }
  },
  {
    "id": "thangam-stores",
    "title": "Thangam Quick-Commerce Platform",
    "tagline": "Hyper-local quick-commerce app with PostGIS proximity check, RAG chatbot, and Twilio queue.",
    "description": "A Chennai-based local e-commerce platform offering 10-15 minute deliveries. Integrates PostGIS spatial proximity bounds, passwordless session hydration, a RAG shopping helper, and transactional WhatsApp updates.",
    "stack": ["React", "Vite", "TypeScript", "Node.js", "Express.js", "PostgreSQL", "PostGIS", "Twilio API", "Gemini API"],
    "features": [
      "Hyper-local Spatial Polygons: Uses PostgreSQL with PostGIS geography objects to verify dark store service ranges in sub-millisecond runtimes.",
      "GiST Spatial Indexing: Implements a Generalized Search Tree index on geography coordinates to prevent costly full-table Haversine scans.",
      "Passwordless JWT Hydration: Performs OTP mobile authentication and hydrates user profile datasets locally on startup in under 100ms.",
      "South Indian RAG Chatbot: Vectorizes products, queries database via cosine similarity, and maps parameters to gemini-3.5-flash with a Tamil accent.",
      "Asynchronous WhatsApp Queue: Queues Twilio notifications out-of-band to prevent checkout network blocking, delivering deep links.",
      "Smart Billing Suggestions: Computes recurring essentials by evaluating overlap items across consecutive monthly cycles (Dependency Injection)."
    ],
    "flowchart": "Mobile Client GPS -> Express.js Address Service -> PostgreSQL + PostGIS (GiST Index) -> AI Chat Bot (pgvector + Gemini 3.5) -> WhatsApp Event Queue -> Twilio WhatsApp API",
    "code_snippet": {
      "description": "PostGIS table schema with geographical point type and GiST spatial indexing",
      "language": "sql",
      "code": "CREATE EXTENSION IF NOT EXISTS postgis;\n\nCREATE TABLE user_addresses (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    user_id VARCHAR(50) NOT NULL,\n    address_type VARCHAR(20) DEFAULT 'Home',\n    coordinates GEOGRAPHY(Point, 4326) NOT NULL, -- Longitude, Latitude\n    latitude NUMERIC(10, 8) NOT NULL,\n    longitude NUMERIC(11, 8) NOT NULL,\n    raw_address_text TEXT NOT NULL,\n    landmark VARCHAR(150),\n    city VARCHAR(100) NOT NULL,\n    state VARCHAR(100) NOT NULL,\n    pincode VARCHAR(10) NOT NULL\n);\n\nCREATE INDEX idx_user_addresses_coords ON user_addresses USING GIST(coordinates);"
    }
  },
  {
    "id": "gyden-job-2.0",
    "title": "Gyden Corporate Web Portal",
    "tagline": "Bilingual Next.js 14 corporate portal with interactive leadership modals.",
    "description": "A high-conversion corporate web portal built for Gyden Real Estate Group, serving English and Chinese markets, featuring an interactive team card grid, verified checkmarks, and automated headless CMS webhooks.",
    "stack": ["Next.js 14", "React 18", "Tailwind CSS", "Lucide React", "JavaScript", "HTML5/CSS3"],
    "features": [
      "Bilingual Dynamic Routing: Configures Next.js folder routes using [lng] parameters to dynamically handle English and Mandarin translation bundles.",
      "Bespoke Leadership Layouts: Custom cards for Founders, Management, and Core Agents adapt dynamically based on profile properties.",
      "Social Click Isolation: Implements event stop-propagation on card child anchors, preventing phone/email clicks from launching parent modals.",
      "Interactive Detail Modals: Integrates overlay states, mapping bio histories, areas of expertise tags, and verified checkmarks.",
      "Official verification badges: Adds checked BadgeCheck badges beside registered agents to prevent phantom listing scams.",
      "Headless CMS Webhooks: Hooks Sanity/Strapi schema modifications to Vercel build targets, deploying updates on publish."
    ],
    "flowchart": "Visitor Request -> Bilingual Router /app/[lng] -> Leadership Page -> TeamModal Profile Overlay -> (Direct Social Call: e.stopPropagation) -> Headless CMS Vercel Rebuild Webhooks",
    "code_snippet": {
      "description": "React event propagation stop handling and layout on dynamic team card",
      "language": "javascript",
      "code": "export default function TeamCard({ member, variant = \"core\", lng, onClick }) {\n  const { name, position, bio, expertise, contact, image } = member;\n  return (\n    <div onClick={onClick} className=\"relative rounded-xl border border-border bg-surface p-5 cursor-pointer hover:shadow-lg\">\n      <h3 className=\"text-lg font-bold flex items-center gap-1.5\">\n        {name[lng]}\n        <BadgeCheck className=\"h-5 w-5 text-blue-500\" />\n      </h3>\n      <p className=\"text-xs text-accent\">{position[lng]}</p>\n      {/* Social anchors utilize stopPropagation to isolate parent card click event */}\n      <div className=\"flex items-center gap-2 border-t pt-3.5 mt-4\">\n        {contact.phone && (\n          <a href={`tel:${contact.phone}`} onClick={(e) => e.stopPropagation()} className=\"p-1.5 hover:text-accent\">\n            <Phone className=\"h-3.5 w-3.5\" />\n          </a>\n        )}\n        {contact.email && (\n          <a href={`mailto:${contact.email}`} onClick={(e) => e.stopPropagation()} className=\"p-1.5 hover:text-accent\">\n            <Mail className=\"h-3.5 w-3.5\" />\n          </a>\n        )}\n      </div>\n    </div>\n  );\n}"
    }
  },
  {
    "id": "gyden-real-estate-group",
    "title": "Gyden Investment Advisory Hub",
    "tagline": "Interactive property investment platform featuring local RAG query search and a fail-safe AI consultant.",
    "description": "A high-performance full-stack investment portal. Parses raw datasets to profile local property statistics, implements client-side keyword and yield calculators, and deploys a fail-safe AI chatbot that falls back dynamically.",
    "stack": ["Vite", "React", "TypeScript", "Express.js", "Google GenAI SDK", "Tailwind CSS", "Lucide React", "Node.js"],
    "features": [
      "Server-Side Portfolio Profiling: Computes aggregate statistics (pricing scales, yield averages) on boot to inject into AI instructions.",
      "Client-Side Hybrid RAG: Filters listings locally using regex matching (yields, locations, budgets) before calling the Gemini API.",
      "Snappy Regex Limit Matcher: Matches digit qualifiers in chat strings to adjust result slices dynamically, overriding defaults.",
      "Fail-Safe Query Fallback: Intercepts API rate limits or credential exceptions, generating rules-based advisory responses.",
      "Embedded Card Portal Porting: Renders responsive PropertyCard widgets inside chat messages, linking buttons to site modals.",
      "DOM & Web API Optimizations: Overrides reload scrolling with History APIs, triggers observers for fades, and targets element scrollTo actions."
    ],
    "flowchart": "Server Parse properties_data.json -> Compile Portfolio Metrics -> User Chat Query -> Local Regex RAG Filter -> Gemini 2.5 API Chat -> Local Rule-Based Fallback Engine",
    "code_snippet": {
      "description": "Express server boot sequence reading and compiling real-time portfolio metrics for LLM instructions",
      "language": "typescript",
      "code": "let properties: any[] = [];\ntry {\n  const jsonPath = path.join(process.cwd(), \"src/data/properties_data.json\");\n  if (fs.existsSync(jsonPath)) {\n    properties = JSON.parse(fs.readFileSync(jsonPath, \"utf-8\"));\n  }\n} catch (e) {\n  console.error(\"Failed to load properties JSON:\", e);\n}\n\nlet propertyStatsSummary = \"\";\nif (properties.length > 0) {\n  const totalCount = properties.length;\n  let totalPrice = 0;\n  let yieldsCount = 0;\n  let totalYield = 0;\n\n  properties.forEach((p: any) => {\n    if (p.rawPrice) totalPrice += p.rawPrice;\n    if (p.yield && p.yield !== \"TBC\") {\n      const yVal = parseFloat(p.yield);\n      if (!isNaN(yVal)) { yieldsCount++; totalYield += yVal; }\n    }\n  });\n  const avgPrice = Math.round(totalPrice / properties.length);\n  const avgYield = (totalYield / yieldsCount).toFixed(2);\n\n  propertyStatsSummary = `\nPROPERTY PORTFOLIO METRICS:\n- Total Properties Registered: ${totalCount}\n- Pricing Scale: RM to (Average Value: RM ${avgPrice.toLocaleString()})\n- Portfolio Average Yield: ${avgYield}%\n`;\n}"
    }
  }
];

export default function App() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<'features' | 'flowchart' | 'code'>('features');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter projects by Web Apps and Scripts
  const webApps = projectsData.filter(p => ['thangam-stores', 'gyden-job-2.0', 'gyden-real-estate-group'].includes(p.id));
  const scripts = projectsData.filter(p => ['auto-news-video', 'discord-chat-automation'].includes(p.id));

  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Helper to map mockup assets
  const getMockupSrc = (id: string) => {
    switch (id) {
      case 'thangam-stores': return thangamMockup;
      case 'gyden-job-2.0': return gydenJobMockup;
      case 'gyden-real-estate-group': return gydenRealEstateMockup;
      case 'auto-news-video': return autoNewsMockup;
      case 'discord-chat-automation': return discordMockup;
      default: return '';
    }
  };

  // Flowchart visual element nodes rendering based on project ID
  const renderFlowchartNodes = (id: string) => {
    if (id === 'auto-news-video') {
      return (
        <div className="flowchart-nodes-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node highlight-gold"><Layers size={14} /> RSS Feeds Scraper</div>
            <div className="flow-node highlight-blue"><Sparkles size={14} /> Wiki Image Collector</div>
            <div className="flow-node highlight-blue"><Bot size={14} /> Asynchronous Edge-TTS</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><Terminal size={14} /> Pillow Graphics Engine (Frame Overlay)</div>
            <div className="flow-node"><Cpu size={14} /> MoviePy Core Video Compiler</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="flow-node highlight-gold"><ExternalLink size={14} /> YouTube API Publisher (Resumable Chunk Upload)</div>
          </div>
        </div>
      );
    } else if (id === 'discord-chat-automation') {
      return (
        <div className="flowchart-nodes-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node highlight-blue"><Bot size={14} /> Gemini 2.5 Comedy scriptwriter</div>
            <div className="flow-node highlight-gold"><Terminal size={14} /> Pillow 30fps Discord UI Frame drawer</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><Shuffle size={14} /> Typing Sine wave animator</div>
            <div className="flow-node"><Layers size={14} /> Reaction memes timelines mix</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><Cpu size={14} /> MoviePy Multi-aspect Ratio Compiler (16:9 / 9:16 Shorts)</div>
            <div className="flow-node highlight-gold"><ExternalLink size={14} /> Silent YouTube Uploader</div>
          </div>
        </div>
      );
    } else if (id === 'thangam-stores') {
      return (
        <div className="flowchart-nodes-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node highlight-gold"><MapPin size={14} /> Mobile GPS Coordinate</div>
            <div className="flow-node highlight-blue"><Database size={14} /> PostgreSQL + PostGIS (ST_DWithin proximity verify)</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><Layers size={14} /> pgvector Cosine similarity product search</div>
            <div className="flow-node highlight-blue"><Bot size={14} /> South Indian RAG chatbot (Gemini 3.5 flash)</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><Terminal size={14} /> Asynchronous WhatsApp Delivery queue worker</div>
            <div className="flow-node highlight-gold"><MessageSquare size={14} /> Twilio API WhatsApp updates</div>
          </div>
        </div>
      );
    } else if (id === 'gyden-job-2.0') {
      return (
        <div className="flowchart-nodes-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node highlight-blue"><Globe size={14} /> Client browser [lng] Request</div>
            <div className="flow-node highlight-gold"><Layers size={14} /> Next.js 14 Multilingual translation routing</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><Smartphone size={14} /> Custom dynamic leadership grid components</div>
            <div className="flow-node highlight-blue"><BadgeCheck size={14} /> e.stopPropagation isolated social call overlays</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><Layers size={14} /> Headless CMS changes listener</div>
            <div className="flow-node highlight-gold"><ExternalLink size={14} /> Vercel build target webhooks redeploy</div>
          </div>
        </div>
      );
    } else if (id === 'gyden-real-estate-group') {
      return (
        <div className="flowchart-nodes-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node highlight-gold"><Database size={14} /> Server reads properties_data.json on boot</div>
            <div className="flow-node highlight-blue"><Cpu size={14} /> Pre-compiled pricing &amp; yield metrics compiled</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node"><MessageSquare size={14} /> User advisory inquiry chat string</div>
            <div className="flow-node"><Terminal size={14} /> Regex matchers extract qualifiers limits</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--text-dim)' }}>↓↓↓</div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="flow-node highlight-blue"><Bot size={14} /> Gemini 2.5 API with custom stats prompt injection</div>
            <div className="flow-node highlight-gold"><Layers size={14} /> Fail-safe local advisory rule engine (API fallback)</div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', minHeight: '100vh' }}>
      {/* Visual background noise and radial glowing blobs */}
      <div className="grid-overlay" />
      <div className="glow-blob blob-gold" />
      <div className="glow-blob blob-blue" />
      <div className="glow-blob blob-purple" />

      {/* Navigation Header */}
      <nav style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(7, 7, 9, 0.75)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border)',
        padding: '1.25rem 0'
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, var(--gold) 0%, #fff 100%)',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontWeight: 800,
              color: '#000',
              fontSize: '1.1rem'
            }}>
              G
            </div>
            <span style={{ fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.03em' }}>
              PORTFOLIO<span className="text-gold">.</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <a href="#web-apps" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.3s' }} className="nav-link">Web Applications</a>
            <a href="#automation" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.3s' }} className="nav-link">Automation &amp; Tooling</a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
              <Github size={16} /> Monorepo
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="container" style={{ position: 'relative', zIndex: 10 }}>
        <motion.div 
          className="hero-wrapper"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="badge-tag pulse-glow-gold">
            <Sparkles size={14} /> Production-Grade Automated Pipelines &amp; Systems
          </div>

          <h1 className="hero-title text-gradient-tech">
            Architecting Headless Automation &amp; Spatial Web Applications
          </h1>

          <p className="hero-description">
            A developer portfolio mapping robust Python pipelines, asynchronous TTS compilation compilers, 
            PostGIS spatial proximity checking, local RAG caching engines, and verified bilingually routed corporate applications.
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href="#web-apps" className="btn btn-gold">
              Explore Bento Showcase <ArrowRight size={16} />
            </a>
            <a href="#automation" className="btn btn-outline">
              <Terminal size={16} /> Automation &amp; Tooling
            </a>
          </div>

          {/* Tech Stack Badges */}
          <div className="tech-badges-grid">
            <span className="tech-badge"><Code2 size={12} fill="currentColor" /> React / Next.js</span>
            <span className="tech-badge"><Terminal size={12} /> Python Automation</span>
            <span className="tech-badge"><Database size={12} /> PostGIS Spatial</span>
            <span className="tech-badge"><Cpu size={12} /> MoviePy Core</span>
            <span className="tech-badge"><Bot size={12} /> Gemini AI SDK</span>
            <span className="tech-badge"><Layers size={12} /> local RAG / pgvector</span>
            <span className="tech-badge"><MessageSquare size={12} /> Twilio API</span>
            <span className="tech-badge"><ExternalLink size={12} /> REST / OAuth 2.0</span>
          </div>
        </motion.div>
      </header>

      {/* Section 1: Bento Grid Web Applications */}
      <section id="web-apps" style={{ position: 'relative', zIndex: 10 }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '3.5rem' }}>
            <div className="badge-tag" style={{ background: 'rgba(99, 102, 241, 0.08)', borderColor: 'var(--border-blue)', color: '#818cf8', marginBottom: '1rem' }}>
              <Layers size={12} /> Bento Showcase
            </div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }} className="text-gradient-blue">
              Featured Web Applications
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Production deployments implementing PostgreSQL indexes, coordinate vector spacing, bilingual routes, and isolated modal events.
            </p>
          </div>

          <div className="bento-container">
            {/* Thangam Stores (Hyper-local) - Col Span 8 */}
            <motion.div 
              className="glass-card gold-hover bento-span-8"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <span className="badge-tag" style={{ marginBottom: '0.75rem' }}>Chennai, India</span>
                  <h3 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0.5rem 0' }}>{webApps[0].title}</h3>
                  <p style={{ color: 'var(--text-gold)', fontWeight: 500, fontSize: '0.95rem', marginBottom: '1rem' }}>{webApps[0].tagline}</p>
                </div>
                <button 
                  onClick={() => { setSelectedProject(webApps[0]); setActiveTab('features'); }} 
                  className="btn btn-outline" 
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  Technical Details <Maximize2 size={14} />
                </button>
              </div>

              <div className="bento-layout-inner" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', marginTop: '1.5rem', alignItems: 'center' }}>
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    {webApps[0].description}
                  </p>
                  
                  <ul className="feature-checklist" style={{ gridTemplateColumns: '1fr' }}>
                    {webApps[0].features.slice(0, 3).map((f, idx) => (
                      <li key={idx} className="feature-item">
                        <Check size={14} /> <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.5rem' }}>
                    {webApps[0].stack.map((s, idx) => (
                      <span key={idx} className="tech-badge" style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem' }}>{s}</span>
                    ))}
                  </div>
                </div>

                <div className="mockup-container" style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <img 
                    src={getMockupSrc(webApps[0].id)} 
                    alt="Thangam Stores Mockup" 
                    style={{ width: '100%', maxWidth: '240px', borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)' }} 
                  />
                </div>
              </div>
            </motion.div>

            {/* Gyden 2.0 Corporate Website - Col Span 4 */}
            <motion.div 
              className="glass-card blue-hover bento-span-4"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.15 }}
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="badge-tag" style={{ background: 'rgba(59, 130, 246, 0.08)', borderColor: 'var(--border-blue)', color: '#60a5fa' }}>Next.js 14</span>
                  <button 
                    onClick={() => { setSelectedProject(webApps[1]); setActiveTab('features'); }} 
                    className="btn btn-outline" 
                    style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                  >
                    Details
                  </button>
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '1rem 0 0.5rem 0' }}>{webApps[1].title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                  {webApps[1].tagline}
                </p>
                <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', background: '#0b0b0d', padding: '0.25rem', marginBottom: '1.5rem' }}>
                  <img src={getMockupSrc(webApps[1].id)} alt="Gyden 2.0 Mockup" style={{ width: '100%', display: 'block' }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
                  {webApps[1].stack.slice(0, 4).map((s, idx) => (
                    <span key={idx} className="tech-badge" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}>{s}</span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* GYDEN Real Estate Advisory Hub - Col Span 12 */}
            <motion.div 
              className="glass-card blue-hover bento-span-12"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="bento-layout-inner" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.5fr', gap: '2.5rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <span className="badge-tag" style={{ background: 'rgba(16, 185, 129, 0.08)', borderColor: 'rgba(16, 185, 129, 0.2)', color: '#34d399' }}>Gemini AI / RAG</span>
                    <h3 style={{ fontSize: '2rem', fontWeight: 800, margin: '0.75rem 0 0.5rem 0' }}>{webApps[2].title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
                      {webApps[2].description}
                    </p>
                  </div>

                  <ul className="feature-checklist">
                    {webApps[2].features.slice(0, 4).map((f, idx) => (
                      <li key={idx} className="feature-item">
                        <Check size={14} /> <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', alignItems: 'center' }}>
                    <button 
                      onClick={() => { setSelectedProject(webApps[2]); setActiveTab('code'); }} 
                      className="btn btn-gold"
                      style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
                    >
                      <Code2 size={16} /> View RAG Code
                    </button>
                    <button 
                      onClick={() => { setSelectedProject(webApps[2]); setActiveTab('features'); }} 
                      className="btn btn-outline"
                      style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem' }}
                    >
                      Verify Pipeline Details
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {webApps[2].stack.map((s, idx) => (
                      <span key={idx} className="tech-badge" style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem' }}>{s}</span>
                    ))}
                  </div>
                </div>

                <div style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 45px rgba(0,0,0,0.55)' }}>
                  <img src={getMockupSrc(webApps[2].id)} alt="Gyden Real Estate Platform Mockup" style={{ width: '100%', display: 'block' }} />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Automation & Tooling pipelines */}
      <section id="automation" style={{ background: 'rgba(10, 10, 13, 0.4)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', zIndex: 10 }}>
        <div className="container">
          <div style={{ maxWidth: '800px', marginBottom: '4rem' }}>
            <div className="badge-tag pulse-glow-gold" style={{ marginBottom: '1rem' }}>
              <Terminal size={12} /> Headless Scripts
            </div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }} className="text-gradient-gold">
              Automation &amp; Tooling pipelines
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Robust daily automation workflows compiling MP4 sequences, synchronizing audio subtitles, and driving automated platform publishing.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
            {scripts.map((script, index) => (
              <motion.div 
                key={script.id}
                className="glass-card"
                initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7 }}
                style={{ borderLeft: index % 2 === 0 ? '4px solid var(--gold)' : '4px solid var(--blue-accent)' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.3fr', gap: '3rem', alignItems: 'start' }} className="automation-inner-grid">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div>
                      <span className="badge-tag" style={{ marginBottom: '0.75rem' }}>Script {index + 1}</span>
                      <h3 style={{ fontSize: '2rem', fontWeight: 800, margin: '0.5rem 0' }}>{script.title}</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.5 }}>
                        {script.tagline}
                      </p>
                    </div>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                      {script.description}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {script.stack.map((s, idx) => (
                        <span key={idx} className="tech-badge" style={{ fontSize: '0.75rem' }}>{s}</span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                      <button 
                        onClick={() => setSelectedProject(script)} 
                        className="btn btn-outline"
                        style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem', flex: 1 }}
                      >
                        Interactive Schema
                      </button>
                      <button 
                        onClick={() => handleCopyCode(script.code_snippet.code, script.id)}
                        className="btn btn-outline"
                        style={{ padding: '0.6rem 1.2rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                      >
                        {copiedId === script.id ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                        {copiedId === script.id ? 'Copied' : 'Copy Code'}
                      </button>
                    </div>
                  </div>

                  {/* Flowchart diagram and Code Block combo */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* Visual Flow diagram representation */}
                    <div style={{ border: '1px solid var(--border)', borderRadius: '12px', background: '#0b0b0d', padding: '1rem', overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                        <Shuffle size={14} /> Pipeline Execution Flowchart
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '160px' }}>
                        <img src={getMockupSrc(script.id)} alt={`${script.title} Flow`} style={{ width: '100%', height: 'auto', maxHeight: '200px' }} />
                      </div>
                    </div>

                    {/* Integrated Code Viewer Card */}
                    <div className="code-viewer">
                      <div className="code-viewer-header">
                        <span className="code-viewer-title">
                          <Code2 size={12} className="text-gold" /> {script.code_snippet.description}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                          {script.code_snippet.language}
                        </span>
                      </div>
                      <pre className="code-pre">
                        <code style={{ fontFamily: 'var(--font-mono)' }}>
                          {script.code_snippet.code}
                        </code>
                      </pre>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer style={{ background: '#070709', borderTop: '1px solid var(--border)', padding: '5rem 0 3rem 0', zIndex: 10, position: 'relative' }}>
        <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '2rem' }}>
          <div style={{ maxWidth: '600px' }}>
            <h3 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>Need Production-Grade Automation?</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Whether it is setting up automated media pipelines, writing optimized PostGIS spatial schemas, 
              or implementing secure bilingually routed corporate systems, I build code that executes cleanly.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <a href="mailto:engineer@example.com" className="btn btn-gold">
              <MessageSquare size={16} /> Send Direct Email
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <FolderGit2 size={16} /> Explore GitHub Monorepo
            </a>
          </div>

          <line x1="0" y1="0" x2="100%" y2="0" stroke="var(--border)" strokeWidth="1" style={{ width: '100%', margin: '2rem 0 1rem 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-dim)' }}>
            <span>© 2026 Developer Portfolio. All Rights Reserved.</span>
            <span>OS: Windows | Stack: React + Vite + TS + Python</span>
          </div>
        </div>
      </footer>

      {/* Project Details Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.div 
              className="modal-content-card"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div style={{
                position: 'sticky',
                top: 0,
                background: '#111115',
                borderBottom: '1px solid var(--border)',
                padding: '1.5rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 2
              }}>
                <div>
                  <span className="badge-tag" style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }}>SPECIFICATION SHEET</span>
                  <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{selectedProject.title}</h3>
                </div>
                <button 
                  onClick={() => setSelectedProject(null)} 
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: 'none',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    cursor: 'pointer',
                    color: '#fff'
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '2rem' }}>
                <div className="tabs-header">
                  <button 
                    className={`tab-btn ${activeTab === 'features' ? 'active' : ''}`}
                    onClick={() => setActiveTab('features')}
                  >
                    Technical Features
                  </button>
                  <button 
                    className={`tab-btn ${activeTab === 'flowchart' ? 'active' : ''}`}
                    onClick={() => setActiveTab('flowchart')}
                  >
                    System Architecture
                  </button>
                  <button 
                    className={`tab-btn ${activeTab === 'code' ? 'active' : ''}`}
                    onClick={() => setActiveTab('code')}
                  >
                    Production Code
                  </button>
                </div>

                <div className="tab-viewport" style={{ minHeight: '300px', marginTop: '1.5rem' }}>
                  {/* Tab 1: Technical Features */}
                  {activeTab === 'features' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '2rem', fontSize: '1.05rem' }}>
                        {selectedProject.description}
                      </p>

                      <h4 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Cpu size={16} className="text-gold" /> Architectural Integrations &amp; Features
                      </h4>

                      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {selectedProject.features.map((feature, idx) => (
                          <li key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                            <div style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              background: 'rgba(212, 175, 55, 0.1)',
                              border: '1px solid var(--border-gold)',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              color: 'var(--gold)',
                              flexShrink: 0,
                              fontWeight: 700,
                              fontSize: '0.8rem'
                            }}>
                              {idx + 1}
                            </div>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <h4 style={{ fontSize: '1.1rem', color: '#fff', margin: '2rem 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Layers size={16} className="text-gold" /> Integrated Stack Modules
                      </h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {selectedProject.stack.map((item, idx) => (
                          <span key={idx} className="tech-badge" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>{item}</span>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Tab 2: System Architecture Flowchart */}
                  {activeTab === 'flowchart' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                      <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                        Diagrammatic view of sequential system calls, database scans, dynamic API prompts, and headless schedulers.
                      </p>

                      <div style={{ border: '1px solid var(--border)', borderRadius: '12px', background: '#0b0b0d', padding: '2rem' }}>
                        {renderFlowchartNodes(selectedProject.id)}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <img 
                          src={getMockupSrc(selectedProject.id)} 
                          alt={`${selectedProject.title} Schema`} 
                          style={{ width: '100%', maxWidth: '500px', borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }} 
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* Tab 3: Production Code Snippet */}
                  {activeTab === 'code' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                          {selectedProject.code_snippet.description}
                        </p>
                        <button 
                          className="btn btn-outline"
                          onClick={() => handleCopyCode(selectedProject.code_snippet.code, `${selectedProject.id}-modal`)}
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                        >
                          {copiedId === `${selectedProject.id}-modal` ? <Check size={12} className="text-green" /> : <Copy size={12} />}
                          {copiedId === `${selectedProject.id}-modal` ? 'Copied!' : 'Copy Code'}
                        </button>
                      </div>

                      <div className="code-viewer">
                        <div className="code-viewer-header">
                          <span className="code-viewer-title">
                            <Code2 size={12} className="text-gold" /> Snippet Preview
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                            {selectedProject.code_snippet.language}
                          </span>
                        </div>
                        <pre className="code-pre" style={{ maxHeight: '450px' }}>
                          <code style={{ fontFamily: 'var(--font-mono)' }}>
                            {selectedProject.code_snippet.code}
                          </code>
                        </pre>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div style={{
                borderTop: '1px solid var(--border)',
                padding: '1.25rem 2rem',
                display: 'flex',
                justifyContent: 'flex-end',
                background: '#0d0d12'
              }}>
                <button 
                  onClick={() => setSelectedProject(null)} 
                  className="btn btn-gold"
                  style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
                >
                  Close Specification
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

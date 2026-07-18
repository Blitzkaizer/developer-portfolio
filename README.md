# 🚀 Developer Portfolio Monorepo

Welcome to the corporate monorepo of developer projects. This portfolio represents a suite of production-grade automated services, spatial e-commerce backends, and AI-agent integrations built using modern software design methodologies (SOLID principles, Dependency Injection, and clean separations of concern).

---

## 📂 Monorepo Layout

The portfolio repository is organized as follows:

```text
developer-portfolio/
├── README.md                      # Master engineering reference (this file)
├── projects_summary.json          # Structured data consumed by the portfolio frontend
└── projects/                      # Core automation and simulator pipelines
    ├── auto-news-video/           # Automated daily news video compiler & uploader
    └── discord_chat_automation/   # AI Discord simulated chat compiler & Shorts uploader
```

*Note: In the development workspace, the other three projects (`Thangam Stores`, `Gyden job 2.0`, and `GYDEN-Real-Estate-Group`) reside in the root directory and are mapped here for consolidated review.*

---

## 💻 Running the Portfolio Website

The portfolio frontend is built as a single-page application using **Vite, React, and Tailwind CSS**. It reads from `projects_summary.json` to dynamically render rich project cards, code snippet viewers, and Mermaid workflow diagrams.

### Prerequisites
* **Node.js** (v18.x or higher)
* **npm** or **yarn**

### Local Setup
1. Clone this repository and navigate to the project directory:
   ```bash
   cd e:/developer-portfolio
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:5173` to view the interactive portfolio.

---

# 🛠️ Project Deep-Dives

Below is a detailed breakdown of the five projects featured in this portfolio, designed for technical client review.

---

## 1. Autonomous News Video Generator (`auto-news-video`)

### 📋 Technical Summary
* **Problem Solved**: Automates the daily production and publishing of news videos (Sports, Cinema, General, and Science) to bypass manual video editing, subtitle timing sync, scriptwriting, and uploads.
* **Architectural Overview**: Runs daily as a headless Windows Task Scheduler job. Fetches news summaries via RSS, scrapes Wikipedia for Creative Commons images matching headline keywords, streams voiceovers using `edge-tts` (while tracking word-boundary markers to construct SRT files), overlays caption frames via PIL (Pillow), compiles the video with crossfades and audio mixes using MoviePy, and uploads the final output to YouTube via chunked resumable sessions.
* **Tech Stack**: Python, MoviePy, Edge-TTS, Pillow, Feedparser, Google API Client, OAuth 2.0, PowerShell.
* **Key Files**: [main.py](file:///e:/auto-news-video/main.py), [collector.py](file:///e:/auto-news-video/src/collector.py), [downloader.py](file:///e:/auto-news-video/src/downloader.py), [editor.py](file:///e:/auto-news-video/src/editor.py), [narrator.py](file:///e:/auto-news-video/src/narrator.py), [uploader.py](file:///e:/auto-news-video/src/uploader.py), [config.json](file:///e:/auto-news-video/config.json).

### 🔄 Workflow Flowchart
```mermaid
graph TD
    A[Google News RSS Feeds] -->|feedparser| B[News Collector]
    B -->|Headline Keywords| C[Wikipedia Image Downloader]
    B -->|Headline & Summary Scripts| D[TTS Synthesizer (edge-tts / ElevenLabs)]
    D -->|Audio + SRT Subtitles| E[Video Compiler (MoviePy + Pillow)]
    C -->|Slide Backgrounds| E
    E -->|Overlay Highlight Cards & Subtitles| F[Final Video Render (assets/output.mp4)]
    F -->|Resumable Chunked Upload| G[YouTube Data API v3]
```

### 💻 Core Code Snippet
From `src/narrator.py` - streams audio synthesis chunks and hooks WordBoundary events to construct perfectly aligned SRT files:
```python
# Fallback / Default: edge-tts Flow
communicate = edge_tts.Communicate(
    text=script, 
    voice=self.voice,
    rate=self.rate,
    pitch=self.pitch
)

submaker = edge_tts.SubMaker()

with open(audio_path, "wb") as fp:
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            fp.write(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            submaker.feed(chunk)

# Write SRT subtitles
with open(srt_path, "w", encoding="utf-8") as fp:
    fp.write(submaker.get_srt())
```

---

## 2. AI Discord Comedy Skit Simulator (`discord_chat_automation`)

### 📋 Technical Summary
* **Problem Solved**: Automatically generates funny, high-retention simulated Discord dialogue videos (landscape and vertical Shorts) to capitalize on viral social media formats.
* **Architectural Overview**: Prompts Google Gemini (`gemini-2.5-flash`) to write high-hook dialogues with character roles (hacker, mod, Trump, Biden, etc.), caches history in `history.json` to prevent repetition, renders frame sequences as a Discord UI at 30 FPS using Pillow, animates typing indicators using sine-wave offsets, triggers camera shakes/zooms on loud sounds (`vine_boom`, `metal_pipe`), overlays keyboard click sound loops, splices reaction memes, and uploads them to YouTube.
* **Tech Stack**: Python, Google Generative AI SDK, PIL/Pillow, MoviePy, Google API Client, OAuth 2.0, PowerShell.
* **Key Files**: [main.py](file:///e:/discord_chat_automation/main.py), [generator.py](file:///e:/discord_chat_automation/src/generator.py), [renderer.py](file:///e:/discord_chat_automation/src/renderer.py), [editor.py](file:///e:/discord_chat_automation/src/editor.py), [uploader.py](file:///e:/discord_chat_automation/src/uploader.py).

### 🔄 Workflow Flowchart
```mermaid
graph TD
    A[Dialogue Prompt Topic] -->|Gemini API| B[Dialogue Script Generator]
    B -->|Dialogue Transcript JSON| C[Discord UI Renderer (Pillow)]
    C -->|Frame Sequences & SFX Timings| D[Compositor & Editor (MoviePy)]
    E[Assets: SFX & Reaction Clips] --> D
    D -->|Spliced Memes & Mixed Audios| F[Output Video: Landscape & Shorts]
    F -->|OAuth2 client_secret.json| G[YouTube Uploader]
```

### 💻 Core Code Snippet
From `src/renderer.py` - animates Discord typing indicator dots using sine-wave mathematical Y-offsets based on frame indexes:
```python
if is_typing and typist_name:
    typing_text = f"{typist_name} is typing"
    draw.text((input_x1 + 10, typing_y), typing_text, fill=self.text_gray, font=typing_font)
    
    text_w = typing_font.getbbox(typing_text)[2] - typing_font.getbbox(typing_text)[0]
    dot_base_x = input_x1 + 10 + text_w + 12
    dot_base_y = typing_y + (typing_font.getbbox(typing_text)[3] - typing_font.getbbox(typing_text)[1]) // 2 + 6
    
    for dot_idx in range(3):
        delay = dot_idx * 0.4
        offset_y = math.sin(frame_idx * 0.25 - delay) * 5
        dot_x = dot_base_x + dot_idx * 12
        draw.ellipse((dot_x - 3, dot_base_y + offset_y - 3, dot_x + 3, dot_base_y + offset_y + 3), fill=self.text_gray)
```

---

## 3. Thangam Stores: Quick-Commerce Platform

### 📋 Technical Summary
* **Problem Solved**: Implements a localized Tamil-themed quick-commerce mobile app for Mylapore, Chennai, verifying 10-15 minute delivery ranges, hydration, conversational search, and WhatsApp order alerts.
* **Architectural Overview**: Express.js/Node.js backend with PostgreSQL/PostGIS. Radial service coverages are checked in sub-millisecond latencies using coordinates indexed via GiST. Connects a RAG pipeline utilizing pgvector to match catalog search parameters and prompts Gemini to act as a South Indian shopping assistant. Queues WhatsApp message notifications asynchronously to avoid blocking the main thread.
* **Tech Stack**: React, Vite, TypeScript, Express.js, PostgreSQL, PostGIS, PGVector, Twilio API, Gemini API, Node.js.
* **Key Files**: [server.ts](file:///e:/Thangam%20Stores/server.ts), [HomeScreen.tsx](file:///e:/Thangam%20Stores/src/components/HomeScreen.tsx), [Chatbot.tsx](file:///e:/Thangam%20Stores/src/components/Chatbot.tsx), [recommendationService.ts](file:///e:/Thangam%20Stores/src/services/recommendationService.ts), [schema_geospatial.sql](file:///e:/Thangam%20Stores/src/services/schema_geospatial.sql).

### 🔄 Workflow Flowchart
```mermaid
graph TD
    A[Mobile Client GPS] -->|Reverse Geocoding| B[Express.js Address Service]
    B -->|ST_DWithin proximity check| C[PostgreSQL + PostGIS + GiST Index]
    D[Uncle AI Chat Query] -->|Embedding Model| E[pgvector Proximity Search]
    E -->|Top-K Context Injection| F[Gemini 3.5 LLM Shopping Assistant]
    G[Order Checkout Completed] -->|Asynchronous Event| H[WhatsApp Event Queue]
    H -->|Out-of-band Worker| I[Twilio WhatsApp API]
    I -->|Deep Link Notifications| J[User WhatsApp App]
```

### 💻 Core Code Snippet
From `src/services/schema_geospatial.sql` - PostGIS database initialization code setting up WGS84 geography columns and spatial indexing:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(50) NOT NULL,
    address_type VARCHAR(20) DEFAULT 'Home',
    
    -- PostGIS geospatial column storing WGS84 coordinates (longitude, latitude)
    -- Geography type uses meters as units and supports accurate distance searches
    coordinates GEOGRAPHY(Point, 4326) NOT NULL,
    
    latitude NUMERIC(10, 8) NOT NULL,
    longitude NUMERIC(11, 8) NOT NULL,
    raw_address_text TEXT NOT NULL,
    pincode VARCHAR(10) NOT NULL
);

-- Geospatial Spatial Indexing
-- GIST index speeds up coordinate-first radial proximity lookups
CREATE INDEX idx_user_addresses_coords ON user_addresses USING GIST(coordinates);
```

---

## 4. Gyden Corporate Web Portal (`Gyden job 2.0`)

### 📋 Technical Summary
* **Problem Solved**: Deploys a high-conversion, bilingual Next.js 14 corporate portal for Gyden Real Estate Group, J.B. Malaysia, organizing team credentials to mitigate phantom real estate listing scams.
* **Architectural Overview**: Supports English/Mandarin translations via folder-level dynamic routing (`/app/[lng]`). Features responsive card interfaces with detailed team modal overlays. Isolates clicks by stopping event propagation on social/email anchors, and maps Headless CMS schemas with webhooks to trigger automated Vercel rebuilds on publish.
* **Tech Stack**: Next.js 14, React 18, Tailwind CSS, Lucide React, JavaScript.
* **Key Files**: [TeamCard.js](file:///e:/Gyden%20job%202.0/website/components/TeamCard.js), [TeamModal.js](file:///e:/Gyden%20job%202.0/website/components/TeamModal.js), [team.js](file:///e:/Gyden%20job%202.0/website/data/team.js), [properties.js](file:///e:/Gyden%20job%202.0/website/data/properties.js), [gyden_project_changelog.md](file:///e:/Gyden%20job%202.0/gyden_project_changelog.md).

### 🔄 Workflow Flowchart
```mermaid
graph TD
    A[Visitor Request] -->|app/page.js Redirect| B[Bilingual Router /app/[lng]]
    B -->|en / zh Context| C[Navbar & Language Switcher]
    C -->|Interactive Cards| D[Team Page / Leadership Desk]
    D -->|Click Card| E[TeamModal Profile Overlay]
    D -->|Click Social Link| F[e.stopPropagation - Direct Action]
    G[Headless CMS Updates] -->|Vercel Webhooks| H[Automated Site Rebuild]
```

### 💻 Core Code Snippet
From `website/components/TeamCard.js` - stop-propagation handling isolates parent card clicks so contact anchors trigger natively without opening profile modals:
```jsx
export default function TeamCard({ member, variant = "core", lng, onClick }) {
  const { name, position, bio, expertise, contact, image } = member;
  // ... rendering layout variants
  return (
    <div onClick={onClick} className="relative rounded-xl border border-border bg-surface p-5 cursor-pointer">
      <h3 className="text-lg font-bold flex items-center gap-1.5">
        {name[lng]}
        <BadgeCheck className="h-5 w-5 text-blue-500 fill-blue-500/10" />
      </h3>
      {/* Contact anchors isolate parent click via stopPropagation */}
      <div className="flex items-center gap-2 border-t pt-3.5 mt-4">
        {contact.phone && (
          <a href={`tel:${contact.phone}`} onClick={(e) => e.stopPropagation()} className="rounded-full bg-muted p-1.5 hover:text-accent">
            <Phone className="h-3.5 w-3.5" />
          </a>
        )}
        {contact.email && (
          <a href={`mailto:${contact.email}`} onClick={(e) => e.stopPropagation()} className="rounded-full bg-muted p-1.5 hover:text-accent">
            <Mail className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}
```

---

## 5. Gyden Investment Advisory Hub (`GYDEN-Real-Estate-Group`)

### 📋 Technical Summary
* **Problem Solved**: Alleviates property research friction by deploying an interactive, full-stack investment portal. Features local RAG query search, property filters, financial yield calculators, and a fail-safe AI consultant.
* **Architectural Overview**: Computes aggregate metrics from 300 portfolios on Express server boot and injects them as system instructions for the LLM. Parses user inputs on the client using regex to locally filter yields, budgets, and counts before calling the API (hybrid RAG). If the API is rate-limited or key is missing, a rules-based fallback engine synthesizes responses. Intercepts chat elements to port interactive React cards directly inside conversation bubbles.
* **Tech Stack**: Vite, React, TypeScript, Express.js, Google GenAI SDK, Tailwind CSS, Lucide React.
* **Key Files**: [server.ts](file:///e:/GYDEN-Real-Estate-Group/server.ts), [AgentChat.tsx](file:///e:/GYDEN-Real-Estate-Group/src/components/AgentChat.tsx), [PropertiesList.tsx](file:///e:/GYDEN-Real-Estate-Group/src/components/PropertiesList.tsx), [Calculators.tsx](file:///e:/GYDEN-Real-Estate-Group/src/components/Calculators.tsx), [properties_data.json](file:///e:/GYDEN-Real-Estate-Group/src/data/properties_data.json).

### 🔄 Workflow Flowchart
```mermaid
graph TD
    A[Server Boot] -->|Parse data/properties_data.json| B[Compile Portfolio Statistics]
    C[User Chat Query] -->|Local Regex Parser| D[Client-Side Filter & Sort]
    D -->|Matched Properties Context| E[API Request /api/chat]
    B -->|System Instructions Injection| F[Google GenAI SDK (Gemini 2.5)]
    E --> F
    F -->|Advisory Response| G[Chat UI Pane]
    F -->|Rate Limited / Error| H[Local Rule-Based Fallback Engine]
    H -->|Fallback Response| G
    G -->|Render PropertyCard| I[Interactive Detail Modal]
```

### 💻 Core Code Snippet
From `server.ts` - Express backend parses and profiles the JSON database on startup to automatically feed current aggregate stats directly to the Google GenAI System Instructions:
```typescript
let properties: any[] = [];
try {
  const jsonPath = path.join(process.cwd(), "src/data/properties_data.json");
  if (fs.existsSync(jsonPath)) {
    properties = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
    console.log(`Loaded ${properties.length} properties.`);
  }
} catch (e) {
  console.error("Failed to load properties:", e);
}

// Profile database for system instruction statistics
let propertyStatsSummary = "";
if (properties.length > 0) {
  const totalCount = properties.length;
  let totalPrice = 0;
  let yieldsCount = 0;
  let totalYield = 0;

  properties.forEach((p: any) => {
    if (p.rawPrice) totalPrice += p.rawPrice;
    if (p.yield && p.yield !== "TBC") {
      const yVal = parseFloat(p.yield);
      if (!isNaN(yVal)) {
        yieldsCount++;
        totalYield += yVal;
      }
    }
  });

  const avgPrice = Math.round(totalPrice / properties.length);
  const avgYield = (totalYield / yieldsCount).toFixed(2);

  propertyStatsSummary = `
PROPERTY PORTFOLIO METRICS:
- Total Properties Registered: ${totalCount}
- Average Unit Value: RM ${avgPrice.toLocaleString()}
- Portfolio Average Yield: ${avgYield}%
`;
}
```

---

## 📈 Client-Facing Quality & Verification
All pipeline services and frontend applications are verified to run with zero compile-time dependencies issues. In-memory and database unit tests are utilized throughout core modules to ensure high stability and continuous integration readiness.

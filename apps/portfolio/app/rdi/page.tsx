import Image from "next/image";

const projects = {
  cooldrip: {
    name: "CoolDrip", image: "coffee", label: "Launch page",
    site: "www.cooldrip.io",
    summary: "I designed and built this launch page for my cold-drip coffee maker. As visitors scroll past the opening film, the email signup stays at the bottom of the screen.",
  },
  ofx: {
    name: "OFX", image: "paper", label: "Brand guide & print · Course project",
    site: null,
    summary: "For a USC class, I designed an identity for OFX, a money transfer company. I drew the cube from the letters O, F and X, then used it on a letterhead and an envelope.",
  },
  peeko: {
    name: "Peeko", image: "peeko-share", label: "Link preview & website",
    site: "usepeeko.app",
    summary: "I designed and built the site for Peeko, my app for developers. I paired the same headline and characters in the social link preview and on the landing page.",
  },
  digo: {
    name: "Digo", image: "digo-en", label: "Bilingual website",
    site: "usedigo.app",
    summary: "I designed and built the English and Chinese pages for my dictation app. Both versions keep the English headline and ink illustrations. The navigation, instructions, buttons and link previews change languages.",
  },
} as const;

const dimensions = {
  coffee: [2160, 1350], brewing: [1280, 800], brewer: [1280, 800],
  "coffee-phone": [780, 1688], paper: [1230, 690], guide: [936, 526],
  proof: [1840, 899], peeko: [1888, 1180], "peeko-phone": [878, 1900],
  "peeko-share": [1200, 630], "digo-en": [2880, 1800], "digo-zh": [2880, 1800],
  "digo-card-en": [1200, 630], "digo-card-zh": [1200, 630],
} as const;

type Art = keyof typeof dimensions;

function Artwork({ name, alt, cover = false }: { name: Art; alt: string; cover?: boolean }) {
  const [width, height] = dimensions[name];
  return (
    <Image src={`/rdi/${name}.webp`} width={width} height={height} alt={alt}
      loading={cover ? "eager" : "lazy"} />
  );
}

function Figure({ name, alt, children }: { name: Art; alt: string; children?: React.ReactNode }) {
  return (
    <figure>
      <a className="enlarge" href={`/rdi/${name}.webp`} target="_blank" rel="noreferrer"
        aria-label={`Open full-size image in a new tab. ${alt}`}>
        <Artwork name={name} alt={alt} />
      </a>
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}

function Project({ id, children }: { id: keyof typeof projects; children: React.ReactNode }) {
  const { name, label, site, summary } = projects[id];
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <header className="rail">
        <a href="#work">Selected work ↑</a>
        <span>{label}</span>
      </header>
      <div className="intro">
        <div className="name">
          <h2 id={`${id}-title`}>{name}</h2>
          {site && <a href={`https://${site}/`}>{site.replace(/^www\./, "")} ↗</a>}
        </div>
        <p>{summary}</p>
      </div>
      {children}
    </section>
  );
}

function PdfLink() {
  return <a href="/rdi/Ryan-Zhang-Selected-Work.pdf" download>Download PDF ↓</a>;
}

export default function SelectedWork() {
  return (
    <main>
      <section id="work" aria-labelledby="title">
        <header className="rail">
          <span>Graphic &amp; web design</span>
          <PdfLink />
        </header>
        <div className="masthead">
          <h1 id="title">Ryan Zhang</h1>
          <p>I build landing pages and design the graphics that lead people to them.</p>
        </div>
        <nav aria-label="Selected projects">
          {Object.entries(projects).map(([id, { name, label, image }]) => (
            <a className="card" key={id} href={`#${id}`}>
              <span className="crop"><Artwork name={image} alt="" cover /></span>
              <span className="caption"><strong>{name}</strong> {label}</span>
            </a>
          ))}
        </nav>
        <div className="meta">
          <a href="mailto:ryan@gridex.dev">ryan@gridex.dev</a>
          <span>Selected work &nbsp; 2024–2026</span>
        </div>
      </section>

      <Project id="cooldrip">
        <div className="screens">
          <div>
            <Figure name="coffee" alt="Ice-Free Ice Drip. An email field and Join button sit over a close-up of coffee." />
            <div className="details">
              <Figure name="brewing" alt="The page explains steeping and dripping side by side with coffee footage.">
                Brewing methods
              </Figure>
              <Figure name="brewer" alt="The brewer with the email and Join fields at the bottom of the screen.">
                Product details and signup
              </Figure>
            </div>
          </div>
          <Figure name="coffee-phone" alt="Mobile view after scrolling. The email signup stays at the bottom of the screen.">
            Mobile signup after scrolling
          </Figure>
        </div>
      </Project>

      <Project id="ofx">
        <div className="print">
          <Figure name="paper" alt="A letterhead and matching envelope with a blue stripe down the letter and a blue band across the envelope.">
            Letterhead and envelope · Mockup
          </Figure>
          <Figure name="guide" alt="A page from the brand guide showing how the letters O, F and X form a cube.">
            Brand guide · Page 8 of 36
          </Figure>
          <div className="note">
            <h3>At the trim line</h3>
            <p>In the CMYK test file, the blue band extends ⅛ inch past the top and side trim marks to prevent a white edge after cutting. The bottom stays white.</p>
          </div>
          <Figure name="proof" alt="Flat envelope layout with trim marks. The solid blue band extends beyond the top and side trim marks.">
            Envelope · Prepress test, 2026
          </Figure>
        </div>
        <div className="meta">
          <strong>Course project · USC Iovine and Young Academy · Fall&nbsp;2024</strong>
          <span>Self-initiated project, unaffiliated with OFX.</span>
        </div>
      </Project>

      <Project id="peeko">
        <div className="screens">
          <div>
            <Figure name="peeko" alt="Peeko characters with a Download for Mac button.">
              Desktop landing page
            </Figure>
            <div className="details">
              <Figure name="peeko-share" alt="Peeko link preview with the line “Every project gets a little team.”">
                Social link preview
              </Figure>
              <div className="note">
                <h3>From phone to Mac</h3>
                <p>On a Mac, the main button offers a download. On a phone, it reads “Copy the link for your Mac.”</p>
              </div>
            </div>
          </div>
          <Figure name="peeko-phone" alt="The mobile button reads “Copy the link for your Mac.”">
            Mobile landing page
          </Figure>
        </div>
      </Project>

      <Project id="digo">
        <div className="languages">
          <div>
            <Figure name="digo-en" alt="English navigation above the headline Keep reading. Just talk.">
              <a href="https://usedigo.app/">English page ↗</a><span>Download free</span>
            </Figure>
            <Figure name="digo-card-en" alt="A black ink cat appears beside the dictated words “delete it.”">
              English link preview
            </Figure>
          </div>
          <div>
            <Figure name="digo-zh" alt="Chinese navigation, the English headline and a Chinese download button.">
              <a href="https://usedigo.app/zh/">Chinese page ↗</a><span lang="zh-Hans">免费下载</span>
            </Figure>
            <Figure name="digo-card-zh" alt="A black ink cat appears beside Chinese dictation text.">
              Chinese link preview
            </Figure>
          </div>
        </div>
      </Project>
      <footer className="meta">
        <a href="mailto:ryan@gridex.dev">ryan@gridex.dev</a>
        <PdfLink />
        <a href="#work">Back to top ↑</a>
      </footer>
    </main>
  );
}

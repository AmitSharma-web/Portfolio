import { journey, projects, site, skillGroups } from "@/lib/data";

/**
 * The CV as a single A4 sheet. It is always printed in ink-on-paper colours,
 * whatever the site theme, so the PDF looks the same everywhere.
 * Used by /cv (full size + PDF) and by the CV section on the homepage (scaled down).
 */
export function CVDocument() {
  const featured = projects.slice(0, 6);
  const education = journey.find((j) => j.title.includes("Bachelor"));

  return (
    <article
      className="cv-sheet relative mx-auto box-border flex h-[297mm] w-[210mm] flex-col overflow-hidden bg-[#fbfaf6] px-[16mm] py-[14mm] text-[#17181c]"
      style={{ fontFamily: "var(--font-geist), system-ui, sans-serif" }}
    >
      {/* header */}
      <header className="flex items-end justify-between border-b-2 border-[#17181c] pb-5">
        <div>
          <h1 className="font-display text-[34pt] font-semibold leading-none tracking-[-0.03em]">
            {site.name}
          </h1>
          <p className="mt-2 text-[11pt]">
            <span className="font-serif italic text-[#1e5b4b]">&ldquo;{site.nickname}&rdquo;</span>
            <span className="mx-2 text-[#9a968d]">/</span>
            {site.role}
          </p>
        </div>
        <ul className="text-right font-mono text-[8pt] leading-[1.7] text-[#4a4842]">
          <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
          <li><a href={site.github}>github.com/AmitSharma-web</a></li>
          <li><a href={site.linkedin}>linkedin.com/in/amit-sharma-820a2b2b0</a></li>
          <li>{site.location}</li>
        </ul>
      </header>

      <div className="mt-6 grid flex-1 grid-cols-[1fr_2.1fr] gap-[10mm]">
        {/* left column */}
        <aside className="space-y-6 text-[8.5pt] leading-relaxed">
          <section>
            <h2 className="cv-h">Profile</h2>
            <p className="text-[#3a3934]">{site.intro}</p>
          </section>

          <section>
            <h2 className="cv-h">Skills</h2>
            <div className="space-y-3">
              {skillGroups.map((g) => (
                <div key={g.title}>
                  <div className="font-semibold">{g.title}</div>
                  <div className="text-[#4a4842]">{g.items.join(", ")}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="cv-h">Education</h2>
            <div className="font-semibold">{education?.title}</div>
            <div className="text-[#4a4842]">{education?.where}</div>
            <div className="font-mono text-[7.5pt] text-[#1e5b4b]">Graduated {education?.when}</div>
          </section>

          <section>
            <h2 className="cv-h">Practice</h2>
            <ul className="list-disc space-y-1 pl-4 text-[#3a3934]">
              <li>Daily DSA sprint: 112 problems in 7 days</li>
              <li>Daily JavaScript practice log on GitHub</li>
              <li>Local Flutter &amp; Dart games</li>
            </ul>
          </section>
        </aside>

        {/* right column */}
        <main className="space-y-6 text-[8.5pt] leading-relaxed">
          <section>
            <h2 className="cv-h">Experience</h2>
            <div className="flex items-baseline justify-between">
              <div className="text-[10pt] font-semibold">Independent Full-Stack Developer</div>
              <div className="font-mono text-[7.5pt] text-[#1e5b4b]">2026 to now</div>
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#3a3934]">
              <li>Building live projects end to end: data models, REST APIs, auth, admin tools and responsive UIs.</li>
              <li>Shipped a storefront with a private admin panel and WhatsApp enquiries for a fabric house.</li>
              <li>Added Redis cache-aside caching and httpOnly-cookie JWT auth to a MERN storefront.</li>
            </ul>
          </section>

          <section>
            <h2 className="cv-h">Selected projects</h2>
            <div className="space-y-3.5">
              {featured.map((p) => (
                <div key={p.slug}>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="text-[10pt] font-semibold">
                      {p.title}
                      <span className="ml-2 font-normal text-[#6c6860]">· {p.kind}</span>
                    </div>
                    <a href={p.live ?? p.code} className="shrink-0 font-mono text-[7pt] text-[#1e5b4b]">
                      {p.live ? p.live.replace(/^https?:\/\//, "").replace(/\/$/, "") : "GitHub"}
                    </a>
                  </div>
                  <p className="text-[#3a3934]">{p.summary}</p>
                  <div className="font-mono text-[7pt] uppercase tracking-wider text-[#6c6860]">
                    {p.stack.join(" · ")}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      <footer className="mt-4 flex justify-between border-t border-[#d8d4ca] pt-3 font-mono text-[7pt] uppercase tracking-wider text-[#9a968d]">
        <span>Amit Sharma · CV 2026</span>
        <span>{site.coords}</span>
      </footer>
    </article>
  );
}

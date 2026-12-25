import { SkeletonImage } from "@/components/micro/SkeletonImage";
import type { Project } from "@/lib/data";

/**
 * A project's visual: the real screenshot inside a browser frame when there
 * is one, otherwise a generated cover built from the project's palette.
 */
export function ProjectCover({ p, sizes = "50vw" }: { p: Project; sizes?: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[inherit] bg-[#111]">
      <div className="absolute inset-x-0 top-0 z-10 flex h-7 items-center gap-1.5 bg-black/55 px-3 backdrop-blur">
        <span className="h-2 w-2 rounded-full bg-white/30" />
        <span className="h-2 w-2 rounded-full bg-white/30" />
        <span className="h-2 w-2 rounded-full bg-white/30" />
        <span className="ml-3 truncate font-mono text-[10px] text-white/60">
          {p.live ? p.live.replace(/^https?:\/\//, "").replace(/\/$/, "") : `github.com/${p.slug}`}
        </span>
      </div>
      {p.image ? (
        <SkeletonImage
          src={p.image}
          alt={`${p.title} screenshot`}
          fill
          sizes={sizes}
          className="object-cover object-top pt-7"
          skeleton={<PageSkeleton />}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-end p-6 pt-10"
          style={{
            background: `radial-gradient(90% 80% at 15% 20%, ${p.palette[0]}, transparent 60%), radial-gradient(80% 90% at 100% 100%, ${p.palette[0]}55, transparent 60%), ${p.palette[1]}`,
          }}
        >
          <svg className="absolute inset-0 h-full w-full opacity-25 mix-blend-overlay" aria-hidden>
            <defs>
              <pattern id={`g-${p.slug}`} width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M24 0H0V24" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#g-${p.slug})`} />
          </svg>
          <span className="relative font-display text-4xl font-semibold leading-none tracking-tight text-white md:text-5xl">
            {p.title}
          </span>
        </div>
      )}
    </div>
  );
}

/** Stands in for a landing page: nav, headline, text, button. */
function PageSkeleton() {
  const bar = "rounded-full bg-white/10";
  return (
    <div className="flex h-full flex-col bg-[#17181c] p-5 pt-11">
      <div className="flex items-center justify-between">
        <span className={`h-3 w-16 ${bar}`} />
        <span className={`h-3 w-28 ${bar}`} />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5">
        <span className={`h-5 w-3/5 ${bar}`} />
        <span className={`h-5 w-2/5 ${bar}`} />
        <span className={`mt-1 h-2.5 w-1/2 ${bar}`} />
        <span className={`mt-2 h-7 w-24 ${bar}`} />
      </div>
    </div>
  );
}

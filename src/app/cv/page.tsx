import type { Metadata } from "next";
import Link from "next/link";
import { CVDocument } from "@/components/cv/CVDocument";
import { PrintButton } from "@/components/cv/PrintButton";
import { DownloadButton } from "@/components/micro/DownloadButton";
import { site } from "@/lib/data";

export const metadata: Metadata = {
  title: `CV: ${site.name}`,
  description: `Curriculum vitae of ${site.name}, ${site.role}.`,
};

export default function CVPage() {
  return (
    <div className="cv-page min-h-svh bg-surface py-10 print:bg-transparent">
      <div className="no-print mx-auto mb-6 flex w-[210mm] max-w-[calc(100vw-2rem)] items-center justify-between font-mono text-xs uppercase tracking-[0.15em]">
        <Link href="/#cv" className="text-muted transition-colors hover:text-fg">
          ← Back to portfolio
        </Link>
        <div className="flex gap-2">
          <PrintButton />
          <DownloadButton href={site.cvPdf} label="Download PDF" width={172} height={36} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="mx-auto w-fit shadow-[0_30px_60px_-20px_rgba(0,0,0,0.25)]">
          <CVDocument />
        </div>
      </div>
    </div>
  );
}

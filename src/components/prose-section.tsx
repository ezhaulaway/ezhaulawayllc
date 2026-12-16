import type React from "react";
import { SectionHeader } from "@/components/site-chrome";

/** Renders **bold** markers in copy as <strong>. */
function bold(text: string, k: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={k + i} className="font-semibold text-foreground">{part}</strong> : part));
}

/** Renders **bold**, internal [label](/path) links, and https links inside content strings. */
export function rich(text: string) {
  const parts = text.split(/\[([^\[\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    out.push(...bold(parts[i] ?? "", `t${i}-`));
    if (i + 2 < parts.length) {
      const href = parts[i + 2] ?? "";
      const external = href.startsWith("https://");
      out.push(
        <a
          key={`l${i}`}
          href={href}
          className="font-semibold text-primary hover:underline"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {parts[i + 1]}
        </a>,
      );
    }
  }
  return out;
}

export type ProsePhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
  sizes?: string;
};

export function ProseSection({
  eyebrow,
  title,
  blocks,
  plainHeadings = false,
  photos,
}: {
  eyebrow: string;
  title: string;
  blocks: Array<[string, string]>;
  plainHeadings?: boolean;
  photos?: ProsePhoto[];
}) {
  const heading = (text: string) =>
    plainHeadings ? (
      <p className="text-base font-bold text-foreground">{text}</p>
    ) : (
      <h3 className="text-lg font-bold">{text}</h3>
    );

  if (!photos?.length) {
    return (
      <section className="border-t border-border py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <SectionHeader eyebrow={eyebrow} title={title} />
          <div className="mt-10 space-y-8">
            {blocks.map(([blockHeading, text]) => (
              <div key={blockHeading}>
                {heading(blockHeading)}
                <p className="mt-2 leading-8 text-muted-foreground">{rich(text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-t border-border bg-muted py-12 sm:py-16">
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-5 lg:grid-cols-[0.78fr_1.22fr] lg:gap-10 lg:px-8">
        <div className="lg:sticky lg:top-24">
          <SectionHeader eyebrow={eyebrow} title={title} />
          <div className="mt-6 grid grid-cols-2 gap-3">
            {photos.map((photo) => (
              <img
                key={photo.src}
                src={photo.src}
                srcSet={photo.srcSet}
                sizes={photo.sizes ?? "(min-width: 1024px) 240px, 46vw"}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full rounded-lg border border-border object-cover"
              />
            ))}
          </div>
        </div>
        <div className="grid content-start gap-3 sm:grid-cols-2">
          {blocks.map(([blockHeading, text]) => (
            <article key={blockHeading} className="rounded-lg border border-border bg-card p-4 sm:p-5">
              {heading(blockHeading)}
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">{rich(text)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

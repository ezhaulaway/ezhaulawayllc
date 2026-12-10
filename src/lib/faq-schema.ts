import { priceText } from "@/lib/price-store";

/** Compare FAQ questions without case or extra space, so a repeated question is one entry. */
export function faqKey(question: string): string {
  return question.trim().replace(/\s+/g, " ").toLowerCase();
}

export function uniqueFaqs<T extends readonly [string, string]>(faqs: readonly T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const faq of faqs) {
    const key = faqKey(faq[0]);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(faq);
  }
  return unique;
}

/** FAQPage JSON-LD from the same question and answer text the page shows. */
export function faqPageJsonLd(faqs: ReadonlyArray<readonly [string, string]>, id: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": id,
    mainEntity: uniqueFaqs(faqs).map(([question, answer]) => ({
      "@type": "Question",
      name: priceText(question),
      acceptedAnswer: { "@type": "Answer", text: priceText(answer) },
    })),
  };
}

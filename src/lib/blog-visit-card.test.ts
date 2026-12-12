import { describe, expect, it } from "vitest";
import { SCHEDULED_POSTS } from "@/content/scheduled-posts";
import { cleanHtml } from "./blog-html";
import { removeVisitEzHaulawayCard } from "./blog-visit-card";

const VISIT_CARD =
  '<div data-blg-cta="after_tldr" data-blg-cta-layout="banner" style="margin:28px 0">' +
  '<div style="border-radius:26px"><div style="background:#ffffff"><div style="padding:34px 30px;text-align:center">' +
  '<div style="font-size:26px">Get a Shed Hauling Quote</div>' +
  '<div style="font-size:15px">EZ Haulaway prices junk removal by trailer load, and you can request a quote by texting a photo of your shed.</div>' +
  '<a href="https://ezhaulawayllc.com/" style="color:#ffffff">Visit EZ Haulaway<svg width="17" height="17"></svg></a>' +
  "</div></div></div></div>";

const OTHER_CARD =
  '<div data-blg-cta="after_tldr" style="margin:28px 0"><div>' +
  '<a href="https://ezhaulawayllc.com/">Get a junk removal quote<svg width="17" height="17"></svg></a>' +
  "</div></div>";

const VISIT_ONLY =
  '<div data-blg-cta="after_tldr"><div><a href="https://ezhaulawayllc.com/">Visit<svg width="17" height="17"></svg></a></div></div>';

describe("removeVisitEzHaulawayCard", () => {
  it("removes only the Visit EZ Haulaway card and leaves every other word", () => {
    const html =
      "<p>Keep this sentence about the shed.</p>\n" +
      VISIT_CARD +
      '\n<h2 id="tldr">TL;DR</h2>\n<p>And this sentence stays.</p>\n' +
      OTHER_CARD;
    const out = removeVisitEzHaulawayCard(html);
    expect(out).toBe(
      "<p>Keep this sentence about the shed.</p>\n\n" +
        '<h2 id="tldr">TL;DR</h2>\n<p>And this sentence stays.</p>\n' +
        OTHER_CARD,
    );
    expect(out).not.toContain("Visit EZ Haulaway");
    expect(out).not.toContain("Get a Shed Hauling Quote");
    expect(out).toContain("Get a junk removal quote");
    expect(out).toContain("Keep this sentence about the shed.");
    expect(out).toContain("And this sentence stays.");
  });

  it("leaves a button that only says Visit", () => {
    const html = `<p>Before.</p>${VISIT_ONLY}<p>After.</p>`;
    expect(removeVisitEzHaulawayCard(html)).toBe(html);
  });

  it("leaves the words Visit EZ Haulaway when they are not the card button", () => {
    const html = "<p>People sometimes say Visit EZ Haulaway in a sentence.</p>";
    expect(removeVisitEzHaulawayCard(html)).toBe(html);
  });

  it("removes the card when the href has no trailing slash", () => {
    const html = VISIT_CARD.replace("https://ezhaulawayllc.com/", "https://ezhaulawayllc.com");
    expect(removeVisitEzHaulawayCard(`<p>Stay.</p>${html}`)).toBe("<p>Stay.</p>");
  });

  it("still removes the card after the render-time HTML cleaner", () => {
    const html = `<p>Stay.</p>${VISIT_CARD}<p>Also stay.</p>`;
    const out = removeVisitEzHaulawayCard(cleanHtml(html));
    expect(out).toBe("<p>Stay.</p><p>Also stay.</p>");
  });

  it("is stable when run twice and does not change in-house posts", () => {
    const html = `<p>Stay.</p>${VISIT_CARD}`;
    const once = removeVisitEzHaulawayCard(html);
    expect(removeVisitEzHaulawayCard(once)).toBe(once);
    for (const post of SCHEDULED_POSTS) {
      expect(removeVisitEzHaulawayCard(post.content_html), post.slug).toBe(post.content_html);
    }
  });
});

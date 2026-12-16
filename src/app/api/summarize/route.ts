import { google } from "@ai-sdk/google";
import { metric } from "@vercel/functions";
import { generateText } from "ai";
import * as cheerio from "cheerio";

export const maxDuration = 60;

function cleanText(html: string) {
  const $ = cheerio.load(html);
  $("script, style, noscript, nav, footer, header, form, svg").remove();
  const root = $("main").length ? $("main") : $("body");
  return root
    .text()
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30000);
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  let outcome: "success" | "error" = "error";

  try {
    const { url } = (await request.json()) as { url?: string };
    if (!url) return Response.json({ error: "Please enter a URL." }, { status: 400 });

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return Response.json({ error: "Please enter a valid URL, including https://" }, { status: 400 });
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return Response.json({ error: "Only HTTP and HTTPS URLs are supported." }, { status: 400 });
    }

    const response = await fetch(parsed.toString(), {
      headers: { "User-Agent": "PageBrief/1.0 (simple content reader)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`The page returned ${response.status}.`);
    const html = await response.text();
    const content = cleanText(html);
    if (content.length < 80) throw new Error("We couldn't find enough readable text on that page.");

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return Response.json({
        error: "Add GOOGLE_GENERATIVE_AI_API_KEY to .env.local to enable summaries.",
      }, { status: 500 });
    }

    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      system: "You summarize webpages clearly and accurately. Never invent details. Return a concise 3-5 sentence summary followed by 3 short bullet takeaways. Use plain text, no markdown heading.",
      prompt: `Summarize this webpage for a busy reader.\n\nURL: ${parsed.toString()}\n\nPAGE TEXT:\n${content}`,
    });

    outcome = "success";
    return Response.json({ summary: text, url: parsed.toString(), content });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong while reading that page.";
    return Response.json({ error: message }, { status: 500 });
  } finally {
    metric("pagebrief.summarize.requests", 1, { outcome });
    metric("pagebrief.summarize.duration_ms", performance.now() - startedAt, { outcome });
  }
}

"use client";

import { FormEvent, useState } from "react";

function ArrowIcon() {
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function SparkIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2Zm7 14 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" fill="currentColor" /></svg>;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [scrapedContent, setScrapedContent] = useState("");
  const [showScrapedContent, setShowScrapedContent] = useState(false);
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedFormat, setCopiedFormat] = useState<"text" | "markdown" | null>(null);

  async function copySummary(format: "text" | "markdown") {
    const content = format === "markdown"
      ? `# Page summary\n\n${summary.split("\n").map((line) => /^[-•]\s*/.test(line.trim()) ? `- ${line.trim().replace(/^[-•]\s*/, "")}` : line.trim()).join("\n\n")}\n\n[View original page](${source})`
      : summary.replace(/^[-•]\s*/gm, "• ");
    try {
      await navigator.clipboard.writeText(content);
      setCopiedFormat(format);
      window.setTimeout(() => setCopiedFormat(null), 2400);
    } catch {
      setError("Clipboard access isn’t available in this browser. You can select and copy the summary instead.");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(""); setSummary(""); setScrapedContent(""); setShowScrapedContent(false); setSource(""); setCopiedFormat(null); setLoading(true);
    try {
      const response = await fetch("/api/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to summarize this page.");
      setSummary(data.summary); setScrapedContent(data.content); setSource(data.url);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to summarize this page."); }
    finally { setLoading(false); }
  }

  return (
    <main className="shell">
      <nav className="nav"><div className="brand"><span className="brand-mark"><SparkIcon /></span><span>pagebrief</span></div><span className="nav-note">AI-powered reading, simplified</span></nav>
      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-dot" /> A calmer way to browse</div>
        <h1>Turn any page into<br /><em>the essential.</em></h1>
        <p className="lede">Paste a link. Get the signal. Pagebrief reads the page so you can spend your time on what matters.</p>
        <form className="input-wrap" onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor="page-url">Webpage URL</label>
          <div className="url-field"><span className="link-icon" aria-hidden="true">↗</span><input id="page-url" aria-describedby="url-hint" type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/article" autoComplete="url" inputMode="url" /></div>
          <button type="submit" disabled={loading}>{loading ? <><span className="spinner" aria-hidden="true" /> Reading...</> : <>Summarize <ArrowIcon /></>}</button>
        </form>
        <div className="hint" id="url-hint"><span aria-hidden="true">✦</span> Works best with articles, essays, and documentation</div>
      </section>
      {error && <div className="notice error" role="alert"><span aria-hidden="true">!</span>{error}</div>}
      {summary && <section className="result-card" aria-labelledby="summary-heading">
        <div className="result-top">
          <div>
            <div className="result-label"><span className="spark-small"><SparkIcon /></span> PAGEBRIEF SUMMARY</div>
            <h2 id="summary-heading">Here&apos;s the short version.</h2>
          </div>
          <div className="result-actions">
            <span className="ready-pill"><span aria-hidden="true">●</span> Ready</span>
            <button className="copy-btn" type="button" onClick={() => copySummary("text")} aria-label="Copy summary as plain text" aria-live="polite">{copiedFormat === "text" ? "✓ Copied" : "Copy text"}</button>
            <button className="copy-btn" type="button" onClick={() => copySummary("markdown")} aria-label="Copy summary as Markdown" aria-live="polite">{copiedFormat === "markdown" ? "✓ Copied" : "Copy Markdown"}</button>
          </div>
        </div>
        <div className="rule" />
        <div className="summary-text">{summary.split("\n").map((line, i) => <p key={i} className={line.trim().startsWith("-") || line.trim().startsWith("•") ? "takeaway" : ""}>{line}</p>)}</div>
        {scrapedContent && <div className="extracted-content-wrap">
          <button className="extracted-content-toggle" type="button" aria-expanded={showScrapedContent} aria-controls="scraped-content-panel" onClick={() => setShowScrapedContent((isVisible) => !isVisible)}>
            {showScrapedContent ? "Hide extracted content" : "View extracted content"}
            <svg className={showScrapedContent ? "chevron-icon is-open" : "chevron-icon"} viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <section className="extracted-content-panel" id="scraped-content-panel" aria-labelledby="scraped-content-heading" hidden={!showScrapedContent}>
            <h3 id="scraped-content-heading">Extracted page content</h3>
            <p className="extracted-content-note">This is the cleaned text used to create your summary.</p>
            <pre>{scrapedContent}</pre>
          </section>
        </div>}
        <a className="source" href={source} target="_blank" rel="noreferrer">View original page <ArrowIcon /></a>
      </section>}
      <footer><span>Private by design</span><span className="footer-sep">/</span><span>Your link is only used for this summary</span></footer>
    </main>
  );
}

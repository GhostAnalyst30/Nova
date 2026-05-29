export interface RawSearchHit {
  title: string;
  url: string;
  snippet: string;
  sourceName: string;
}

export const SEARCH_QUERIES = [
  "convocatorias juventud Cartagena Colombia 2025 2026",
  "becas jóvenes Cartagena Bolívar",
  "hackathon eventos juventud Cartagena",
  "participación juvenil mesa Cartagena convocatoria",
  "empleo primer empleo jóvenes Cartagena",
  "Global Shapers Cartagena oportunidades jóvenes",
  "Jovesolides Colombia convocatoria jóvenes",
];

export const CURATED_FETCH_TARGETS: { url: string; sourceName: string }[] = [
  { url: "https://www.globalshapers.org/hubs/cartagena", sourceName: "Global Shapers Cartagena" },
  { url: "https://colombia.jovesolides.org/", sourceName: "Jovesolides Colombia" },
  { url: "https://www.innpulsa.gov.co/convocatorias", sourceName: "iNNpulsa Colombia" },
  { url: "https://www.gov.co/ficha/colombia-joven", sourceName: "Colombia Joven" },
  { url: "https://www.sena.edu.co/es-co/Paginas/convocatorias.aspx", sourceName: "SENA Convocatorias" },
];

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 14000);
}

async function fetchPageText(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; YouthOS/1.0; +https://youthos.app) bot educativo juventudes",
        Accept: "text/html,application/xhtml+xml",
      },
      next: { revalidate: 3600 },
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const html = await res.text();
    return stripHtml(html);
  } catch {
    return null;
  }
}

async function serperSearch(query: string): Promise<RawSearchHit[]> {
  const key = process.env.SERPER_API_KEY;
  if (!key) return [];

  try {
    const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: query,
        gl: "co",
        hl: "es",
        num: 10,
      }),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      organic?: Array<{ title: string; link: string; snippet: string }>;
    };
    return (data.organic || []).map((o) => ({
      title: o.title,
      url: o.link,
      snippet: o.snippet,
      sourceName: "Google / Serper",
    }));
  } catch {
    return [];
  }
}

/** Búsqueda gratuita vía DuckDuckGo HTML (sin API key) */
async function duckDuckGoSearch(query: string): Promise<RawSearchHit[]> {
  try {
    const res = await fetch(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`,
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; YouthOS/1.0)",
        },
        signal: AbortSignal.timeout(10000),
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const results: RawSearchHit[] = [];
    const linkRegex =
      /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([^<]+)<\/a>/gi;
    const snippetRegex =
      /<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi;
    const links = [...html.matchAll(linkRegex)];
    const snippets = [...html.matchAll(snippetRegex)];

    for (let i = 0; i < Math.min(links.length, 8); i++) {
      let url = links[i][1];
      const title = links[i][2].replace(/<[^>]+>/g, "").trim();
      if (url.includes("uddg=")) {
        const m = url.match(/uddg=([^&]+)/);
        if (m) url = decodeURIComponent(m[1]);
      }
      const snippet = snippets[i]
        ? snippets[i][1].replace(/<[^>]+>/g, "").trim()
        : "";
      if (url.startsWith("http") && title.length > 5) {
        results.push({
          title,
          url,
          snippet,
          sourceName: "DuckDuckGo",
        });
      }
    }
    return results;
  } catch {
    return [];
  }
}

export async function searchWebForOpportunities(): Promise<RawSearchHit[]> {
  const seen = new Set<string>();
  const all: RawSearchHit[] = [];

  const add = (hits: RawSearchHit[]) => {
    for (const h of hits) {
      try {
        const u = new URL(h.url);
        const key = u.hostname + u.pathname;
        if (seen.has(key)) continue;
        seen.add(key);
        all.push(h);
      } catch {
        // URL inválida
      }
    }
  };

  const queries = SEARCH_QUERIES.slice(0, process.env.SERPER_API_KEY ? 5 : 3);

  for (const q of queries) {
    const serper = await serperSearch(q);
    if (serper.length) add(serper);
    else add(await duckDuckGoSearch(q));
    await new Promise((r) => setTimeout(r, 300));
  }

  for (const target of CURATED_FETCH_TARGETS.slice(0, 3)) {
    const text = await fetchPageText(target.url);
    if (text && text.length > 200) {
      add([
        {
          title: `Contenido: ${target.sourceName}`,
          url: target.url,
          snippet: text.slice(0, 2500),
          sourceName: target.sourceName,
        },
      ]);
    }
  }

  return all;
}

export async function fetchCuratedPageSnippets(): Promise<RawSearchHit[]> {
  const results: RawSearchHit[] = [];
  for (const target of CURATED_FETCH_TARGETS) {
    const text = await fetchPageText(target.url);
    if (text) {
      results.push({
        title: target.sourceName,
        url: target.url,
        snippet: text.slice(0, 3000),
        sourceName: target.sourceName,
      });
    }
  }
  return results;
}

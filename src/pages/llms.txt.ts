// /llms.txt — the site as plain Markdown for language models (https://llmstxt.org).
// Built from the same profile, stack, roles and projects the homepage renders, so it never drifts.
// src/worker.ts also serves it for `/` when a request sends Accept: text/markdown.
import type { APIRoute } from "astro";

import { getExperiences, getProfile, getStack } from "../lib/beach/data";
import { getInkData } from "../lib/ink/data";

const lang = "en";

// role descriptions carry inline <strong>/<a>; keep the words, drop the tags
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL("https://donnes.dev")).origin;
  const profile = getProfile(lang);
  const stack = getStack(lang);
  const experiences = await getExperiences(lang);
  const { oss } = await getInkData(lang);

  const roles = experiences.map(({ data }) => {
    const start = data.startMonth
      ? `${data.startMonth} ${data.startYear}`
      : data.startYear;
    const years = `${start}–${data.endYear ?? "Present"}`;
    const bullets = data.description.map((d) => `- ${plain(d)}`).join("\n");
    return `### ${data.role} at ${data.company} (${years})\n\n${data.link}\n\n${bullets}`;
  });

  const projects = oss.map(
    (p) => `- **${p.name}** (${p.desc}): ${p.blurb} — ${p.href}`,
  );

  const tools = stack.map((g) => {
    const lines = [`- **${g.group}**: ${g.items.join(", ")}`];
    for (const c of g.capabilities ?? []) lines.push(`  - ${c}`);
    return lines.join("\n");
  });

  const body = `# ${profile.name}

> ${profile.role} based in ${profile.city}. ${profile.summary}

${profile.architecture}

${profile.tagline} The site at ${origin} is a minimalist 1-bit dithered ink-on-paper portfolio with interactive work cards, open-source previews, and synthesized sound. This file is the same content as plain text.

## Contact

- Email: ${profile.email}
${profile.socials.map((s) => `- ${s.label}: ${s.href}`).join("\n")}

## Work

${roles.join("\n\n")}

## Open Source Projects

${projects.join("\n")}

## Stack

${tools.join("\n")}

## Pages

- [Home](${origin}/): minimalist dithered portfolio with Work, OSS Projects, and Contact
- [Início (português)](${origin}/pt-br/): the same portfolio in Brazilian Portuguese
- [Beach edition (archive)](https://beach.donnes.dev/): the previous interactive Jurerê beach edition
- [v1 (archive)](https://v1.donnes.dev/): the 2024 edition

## Optional

- [Sitemap](${origin}/sitemap-index.xml)
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};

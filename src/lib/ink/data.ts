import { SITE } from "../../constants";
import { getExperiences } from "../beach/data";
import type {
  InkItem,
  InkLang,
  InkLink,
  InkPayload,
  InkStrings,
} from "./types";

type Localized = Record<InkLang, string>;
const l = (en: string, pt: string): Localized => ({ en, "pt-br": pt });

export const INK_STRINGS: Record<InkLang, InkStrings> = {
  en: {
    htmlLang: "en",
    title: `${SITE.TITLE} — ${SITE.ROLE}`,
    description: SITE.DESCRIPTION,
    place: "Florianópolis, Brazil",
    navLabel: "Work and projects",
    workHeading: "Work",
    ossHeading: "OSS Projects",
    showEarlier: "Show earlier work",
    hideEarlier: "Hide earlier work",
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    readMore: "Read more about",
    close: "Close",
  },
  "pt-br": {
    htmlLang: "pt-BR",
    title: `${SITE.TITLE} — ${SITE.ROLE}`,
    description: `Sou ${SITE.ROLE} e moro em Florianópolis, Brasil.`,
    place: "Florianópolis, Brasil",
    navLabel: "Trabalho e projetos",
    workHeading: "Trabalho",
    ossHeading: "Projetos OSS",
    showEarlier: "Mostrar trabalhos anteriores",
    hideEarlier: "Ocultar trabalhos anteriores",
    soundOn: "Ativar som",
    soundOff: "Desativar som",
    readMore: "Ler mais sobre",
    close: "Fechar",
  },
};

export const INK_ASSETS: Record<string, string> = {
  me: "/ink/me.jpg",
  levers: "/ink/logos/levers.png",
  casa: "/ink/logos/casa.png",
  codeleap: "/ink/logos/codeleap.png",
  lighthouse: "/ink/logos/lighthouse.png",
  moovin: "/ink/logos/moovin.png",
  monodrive: "/ink/logos/monodrive.png",
  switchyard: "/ink/logos/switchyard.png",
  tinycast: "/ink/logos/tinycast.png",
  shotMonodrive: "/ink/shots/monodrive.jpg",
  shotSwitchyard: "/ink/shots/switchyard.jpg",
  shotTinycast: "/ink/shots/tinycast.jpg",
};

export const INK_LINKS: InkLink[] = [
  { label: "Email", text: SITE.EMAIL, href: `mailto:${SITE.EMAIL}` },
  { label: "GitHub", text: "donnes", href: "https://github.com/donnes" },
  {
    label: "LinkedIn",
    text: "donaldsilveira",
    href: "https://linkedin.com/in/donaldsilveira",
  },
  {
    label: "X",
    text: "@donaldsilveira",
    href: "https://x.com/donaldsilveira",
  },
];

type CompanyMeta = {
  id: string;
  slug: string;
  displayName?: string;
  current?: boolean;
  earlier?: boolean;
  logo?: string;
  tileBg?: string;
  logoScale?: number;
  mono?: string;
  host: string;
  blurb: Localized;
};

const COMPANIES: CompanyMeta[] = [
  {
    id: "levers",
    slug: "1-levers",
    current: true,
    logo: "levers",
    tileBg: "#000",
    host: "uselevers.com",
    blurb: l(
      "Voice agents for sales and accounts receivable. I build agent setup, live call streaming and the call intelligence that tells teams who to call back and when.",
      "Agentes de voz para vendas e contas a receber. Construo a configuração dos agentes, o streaming ao vivo de chamadas e a inteligência que mostra para quem ligar de volta e quando.",
    ),
  },
  {
    id: "casa",
    slug: "2-casa-do-saber",
    logo: "casa",
    tileBg: "#000",
    host: "casadosaber.com.br",
    blurb: l(
      "Led a team of six through the platform rebuild: mobile, web and TV apps on one TypeScript codebase, and real video streaming.",
      "Liderei um time de seis pessoas na reconstrução da plataforma: apps mobile, web e TV em um codebase TypeScript, e streaming de vídeo de verdade.",
    ),
  },
  {
    id: "codeleap",
    slug: "3-codeleap",
    logo: "codeleap",
    tileBg: "#000",
    host: "codeleap.co.uk",
    blurb: l(
      "Automated video generation with Remotion for the automotive industry, and React Native apps for small businesses.",
      "Geração automatizada de vídeos com Remotion para o setor automotivo e aplicativos React Native para pequenos negócios.",
    ),
  },
  {
    id: "lighthouse",
    slug: "4-lighthouse",
    earlier: true,
    logo: "lighthouse",
    tileBg: "#000",
    host: "lighthouseit.com.br",
    blurb: l(
      "Led Panvel's new React Native e-commerce app. Users and revenue tripled within months of launch.",
      "Liderei o novo app de e-commerce em React Native da Panvel. Usuários e receita triplicaram em poucos meses após o lançamento.",
    ),
  },
  {
    id: "moovin",
    slug: "5-moovin",
    displayName: "Moovin",
    earlier: true,
    logo: "moovin",
    tileBg: "#000",
    host: "moovin.com.br",
    blurb: l(
      "Built a price monitor wired into the e-commerce platform, so stores could price against competitors.",
      "Construí um monitor de preços integrado à plataforma de e-commerce para ajudar lojas a competir melhor.",
    ),
  },
];

const OSS_DATA: {
  id: string;
  logo: string;
  shot: string;
  name: string;
  desc: Localized;
  href: string;
  host: string;
  blurb: Localized;
}[] = [
  {
    id: "monodrive",
    logo: "monodrive",
    shot: "shotMonodrive",
    name: "Monodrive",
    desc: l(
      "Rust + GPUI file manager",
      "Gerenciador de arquivos em Rust + GPUI",
    ),
    href: "https://github.com/donnes/monodrive",
    host: "github.com/donnes/monodrive",
    blurb: l(
      "A fast file manager for macOS, built with Rust and GPUI, for you and your agents.",
      "Um gerenciador de arquivos rápido para macOS, feito em Rust e GPUI, para você e seus agentes.",
    ),
  },
  {
    id: "switchyard",
    logo: "switchyard",
    shot: "shotSwitchyard",
    name: "Switchyard",
    desc: l("macOS link router", "Roteador de links para macOS"),
    href: "https://github.com/donnes/switchyard",
    host: "github.com/donnes/switchyard",
    blurb: l(
      "Every link opens in the right browser and profile.",
      "Cada link abre no navegador e no perfil certos.",
    ),
  },
  {
    id: "tinycast",
    logo: "tinycast",
    shot: "shotTinycast",
    name: "Tinycast for Omarchy",
    desc: l("Launcher for Omarchy", "Launcher para Omarchy"),
    href: "https://github.com/donnes/tinycast-omarchy",
    host: "github.com/donnes/tinycast-omarchy",
    blurb: l(
      "Apps, a natural-language calculator, Quick AI and the Omarchy menu in one launcher.",
      "Apps, calculadora em linguagem natural, Quick AI e o menu do Omarchy em um único launcher.",
    ),
  },
];

function formatYears(
  lang: InkLang,
  startMonth: string | undefined,
  startYear: string,
  endYear: string | undefined,
): string {
  const start = startMonth ? `${startMonth} ${startYear}` : startYear;
  const isPresent = !endYear || /^(present|atual)$/i.test(endYear);
  const end = isPresent ? (lang === "pt-br" ? "hoje" : "now") : endYear;
  return `${start} — ${end}`;
}

function addRelNoopener(html: string): string {
  return html.replace(
    /<a\b([^>]*\btarget=['"]_blank['"][^>]*)>/gi,
    (match, attrs: string) =>
      /\brel=/i.test(attrs) ? match : `<a${attrs} rel="noopener">`,
  );
}

export async function getInkData(lang: InkLang): Promise<{
  strings: InkStrings;
  links: InkLink[];
  work: InkItem[];
  others: InkItem[];
  oss: InkItem[];
  payload: InkPayload;
}> {
  const experiences = await getExperiences(lang);
  const bySlug = new Map(
    experiences.map((entry) => [
      entry.slug.replace(`${lang}/`, ""),
      entry.data,
    ]),
  );

  const work: InkItem[] = [];
  const others: InkItem[] = [];

  for (const meta of COMPANIES) {
    const exp = bySlug.get(meta.slug);
    if (!exp) continue;
    const item: InkItem = {
      id: meta.id,
      name: meta.displayName ?? exp.company,
      role: exp.role,
      years: formatYears(lang, exp.startMonth, exp.startYear, exp.endYear),
      href: exp.link,
      host: meta.host,
      blurb: meta.blurb[lang],
      details: exp.description.map(addRelNoopener),
      ...(meta.current ? { current: true } : {}),
      ...(meta.logo ? { logo: meta.logo } : {}),
      ...(meta.tileBg ? { tileBg: meta.tileBg } : {}),
      ...(meta.logoScale ? { logoScale: meta.logoScale } : {}),
      ...(meta.mono ? { mono: meta.mono } : {}),
    };
    if (meta.earlier) others.push(item);
    else work.push(item);
  }

  const ossYears = lang === "pt-br" ? "Código aberto" : "Open source";
  const oss: InkItem[] = OSS_DATA.map((p) => ({
    id: p.id,
    logo: p.logo,
    shot: p.shot,
    name: p.name,
    desc: p.desc[lang],
    years: ossYears,
    href: p.href,
    host: p.host,
    blurb: p.blurb[lang],
  }));

  const strings = INK_STRINGS[lang];
  const payload: InkPayload = {
    assets: INK_ASSETS,
    items: [...work, ...others, ...oss],
    strings: {
      showEarlier: strings.showEarlier,
      hideEarlier: strings.hideEarlier,
      soundOn: strings.soundOn,
      soundOff: strings.soundOff,
      readMore: strings.readMore,
    },
  };

  return { strings, links: INK_LINKS, work, others, oss, payload };
}

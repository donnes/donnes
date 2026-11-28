import { CITY } from "../../constants";

export const languages = {
  en: "English",
  "pt-br": "Português (Brasil)",
};

export type Language = keyof typeof languages;

export const defaultLang = "en";

export const translations = {
  en: {
    // Home
    "home.hero.description.1": `I'm an AI Product Engineer based in <strong itemprop="addressLocality">${CITY}</strong>.`,
    "home.hero.description.2":
      "What satisfies me most is building amazing products that make people and businesses prosper.",
    "home.experience.title": "Work Experience",
    "about.summary":
      "I'm a product engineer at Levers (YC S22), where I build voice agents that make real phone calls for businesses, in English and Arabic. I'm also responsible for turning the data from those calls into call intelligence, so teams can see who to call back and when. I've been a software engineer for 15+ years.",
    "about.architecture":
      "I work on system architecture, distributed systems, real-time pipelines, and scaling agent workloads.",

    // Colophon
    "colophon.tecnology.title": "Tech Stack",
    "colophon.tecnology.description": `To build this site I have opt to use a small set of tools, but that are powerful for building small websites, those tools include <a href="https://astro.build" target="_blank">Astro</a>, <a href="https://tailwindcss.com" target="_blank">Tailwind CSS</a>, <a href="https://ui.shadcn.com" target="_blank">Shadcn UI</a> and <span class="text-zinc-800 dark:text-zinc-400">TypeScript</span>.`,
    "colophon.typography.title": "Typography",
    "colophon.typography.description": `This site uses the Vercel <a href="https://vercel.com/font" target="_blank">Geist</a> typeface, which is a free and open-source typeface specifically designed for developers and designers.`,
    "colophon.inspiration.title": "Inspiration",
    "colophon.inspiration.description":
      "During the development of this site, I was inspired by many amazing developers and designers, so they deserve to be mentioned here.",

    // 404
    "404.title": "404 Not Found",
    "404.description": "The page you are looking for could not be found.",
    "404.back-home": "Back to home",

    // Common
    "common.back": "Back",
  },
  "pt-br": {
    // Home
    "home.hero.description.1": `Sou AI Product Engineer e atualmente moro em <strong itemprop="addressLocality">${CITY}</strong>.`,
    "home.hero.description.2":
      "O que mais me satisfaz é construir produtos incríveis que fazem pessoas e negócios prosperarem.",
    "home.experience.title": "Experiência",
    "about.summary":
      "Sou product engineer na Levers (YC S22), onde construo agentes de voz que fazem ligações reais para empresas, em inglês e árabe. Também sou responsável por transformar os dados dessas ligações em inteligência de chamadas, para que os times vejam para quem ligar de volta e quando. Sou engenheiro de software há mais de 15 anos.",
    "about.architecture":
      "Trabalho com arquitetura de sistemas, sistemas distribuídos, pipelines em tempo real e com a escala das cargas de trabalho dos agentes.",

    // Colophon
    "colophon.tecnology.title": "Tecnologia",
    "colophon.tecnology.description": `Ao construir esse site, eu optei por usar poucas ferramentas, mas que são poderosas para construir sites pequenos, essas ferramentas incluem <a href="https://astro.build" target="_blank">Astro</a>, <a href="https://tailwindcss.com" target="_blank">Tailwind CSS</a>, <a href="https://ui.shadcn.com" target="_blank">Shadcn UI</a> e <span class="text-zinc-800 dark:text-zinc-400">TypeScript</span>.`,
    "colophon.typography.title": "Tipografia",
    "colophon.typography.description": `Esse site usa a fonte Vercel <a href="https://vercel.com/font" target="_blank">Geist</a> que é uma fonte open source e projetada especificamente para desenvolvedores e designers.`,
    "colophon.inspiration.title": "Inspiração",
    "colophon.inspiration.description":
      "Durante a construção deste site, eu foi inspirado por muitos desenvolvedores e designers incríveis, que precisam ser mencionados aqui.",

    // 404
    "404.title": "404 Página não encontrada",
    "404.description": "A página que você está procurando não foi encontrada.",
    "404.back-home": "Voltar para início",

    // Common
    "common.back": "Voltar",
  },
} as const;

export type InkLang = "en" | "pt-br";

export type InkLink = {
  label: string;
  text: string;
  href: string;
};

export type InkItem = {
  id: string;
  name: string;
  href: string;
  host: string;
  years: string;
  blurb: string;
  role?: string;
  desc?: string;
  current?: boolean;
  logo?: string;
  tileBg?: string;
  logoScale?: number;
  mono?: string;
  shot?: string;
  details?: string[];
};

export type InkStrings = {
  htmlLang: string;
  title: string;
  description: string;
  place: string;
  navLabel: string;
  workHeading: string;
  ossHeading: string;
  showEarlier: string;
  hideEarlier: string;
  soundOn: string;
  soundOff: string;
  readMore: string;
  close: string;
};

export type InkPayload = {
  assets: Record<string, string>;
  items: InkItem[];
  strings: Pick<
    InkStrings,
    "showEarlier" | "hideEarlier" | "soundOn" | "soundOff" | "readMore"
  >;
};

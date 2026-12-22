import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export type Lang = 'en' | 'ua';

export interface BiText {
  en: string;
  ua: string;
}

export interface CVData {
  meta: {
    site_url: string;
    pdf_path: string;
    repo_url: string;
    github_username: string;
    updated: string;
  };
  profile: {
    name: BiText;
    title: BiText;
    subtitle: BiText;
    location: BiText;
    availability: BiText;
    email: string;
    linkedin: string;
    linkedin_label: string;
    github: string;
    github_label: string;
    youtube: string;
    youtube_label: string;
    summary: BiText;
  };
  impact: Array<{
    value: string;
    unit: BiText;
    label: BiText;
    detail: BiText;
  }>;
  skills: Array<{
    id: string;
    category: BiText;
    items: string[];
    tags: string[];
  }>;
  case_studies: Array<{
    id: string;
    number: string;
    context: BiText;
    title: BiText;
    metric: BiText;
    summary: BiText;
    architecture: string[];
    delivery: BiText;
    tags: string[];
  }>;
  experience: Array<{
    id: string;
    role: BiText;
    company: string | BiText;
    location: BiText;
    period: BiText;
    bullets: { en: string[]; ua: string[] };
    tech: string[];
    tags: string[];
  }>;
  education: Array<{
    degree: BiText;
    institution: BiText;
    year: string;
  }>;
  additional: {
    languages: BiText;
    writing: BiText;
    courses_summary: BiText;
  };
  courses_and_repos: Array<{
    id: string;
    kind: BiText;
    title: BiText;
    badge: BiText;
    description: BiText;
    links: Array<{
      label: BiText;
      url: string;
    }>;
    tags: string[];
  }>;
}

let cached: CVData | null = null;

export function loadCV(): CVData {
  if (cached) return cached;
  const raw = fs.readFileSync(path.join(process.cwd(), 'data/cv.yaml'), 'utf8');
  cached = yaml.load(raw) as CVData;
  return cached;
}

export function companyText(company: string | BiText, lang: Lang): string {
  return typeof company === 'string' ? company : company[lang];
}

/** Site-relative path of the CV page in a given language. */
export function langPath(lang: Lang): string {
  return lang === 'ua' ? '/ua/' : '/';
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Jun 2024" -> "2024-06", "2019" -> "2019", "Present" -> undefined. Throws on anything else. */
function isoDate(text: string): string | undefined {
  if (text === 'Present') return undefined;
  if (/^\d{4}$/.test(text)) return text;
  const m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(text);
  const month = m ? MONTHS.indexOf(m[1]!) + 1 : 0;
  if (!m || month === 0) throw new Error(`Unrecognised date in cv.yaml period: "${text}"`);
  return `${m[2]}-${String(month).padStart(2, '0')}`;
}

/** Splits an English period ("Jun 2024 — Present") into JSON Resume ISO 8601 dates. */
export function periodToIso(period: string): { startDate: string; endDate?: string } {
  const [start = '', end = ''] = period.split('—').map((part) => part.trim());
  const startDate = isoDate(start);
  if (!startDate) throw new Error(`Period without a start date in cv.yaml: "${period}"`);
  const endDate = isoDate(end);
  return endDate ? { startDate, endDate } : { startDate };
}

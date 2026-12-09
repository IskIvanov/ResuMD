/**
 * mapping.ts
 *
 * Turns what Resume.md says into a JSON Resume (jsonresume.org/schema). Every
 * JSON Resume field is optional, so what Resume.md leaves empty is left out.
 */

import type {
  Certification,
  Header,
  Job,
  Project,
  ResumeMd,
  School,
  SkillGroup,
} from "../resume-md/types.ts";
import { splitList } from "../utils/string.ts";

/** The theme resume.json names; the next step renders it to HTML. */
const THEME = "pro";

/** Matches a URL that already names its protocol, e.g. `https://`. */
const PROTOCOL = /^[a-z][a-z0-9+.-]*:\/\//i;

/** Separates a period's start from its end: a dash with spaces around it. */
const PERIOD_SEPARATOR = /\s+[-–—]\s+/;

/** Words that mean an entry is ongoing, so it has no end date. */
const ONGOING = new Set(["present", "now", "current", "today"]);

/** `MM/YYYY`, e.g. `01/2021`. */
const MONTH_YEAR = /^(\d{1,2})\/(\d{4})$/;

/** `Month YYYY`, e.g. `Jan 2021` or `January 2021`. */
const MONTH_NAME_YEAR = /^([a-z]+)\.?\s+(\d{4})$/i;

/** Month names by their first three letters, lower-cased, as `MM`. */
const MONTHS = new Map(
  [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ].map((month, index) => [month, String(index + 1).padStart(2, "0")]),
);

/** `YYYY`, e.g. `2016`. */
const YEAR = /^\d{4}$/;

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** A JSON object as resume.json holds it. */
type JsonObject = { [field: string]: unknown };

/**
 * Adds `https://` to a URL written without a protocol, so it's a valid URI.
 *
 * @param url - The URL as written, e.g. `example.com`.
 * @returns The URL with a protocol, or undefined for an empty one.
 */
function withProtocol(url: string): string | undefined {
  if (!url) return undefined;
  if (PROTOCOL.test(url)) return url;
  return `https://${url}`;
}

/**
 * Two-letter country codes by their English name, lower-cased, e.g.
 * `netherlands` → `NL`, built from the runtime's own country names.
 */
function countryCodesByName(): Map<string, string> {
  const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
  const codes = new Map<string, string>();
  for (const first of LETTERS) {
    for (const second of LETTERS) {
      const code = `${first}${second}`;
      const name = countryNames.of(code);
      if (name && name !== code) codes.set(name.toLowerCase(), code);
    }
  }
  return codes;
}

/**
 * Reads `City, Country` into a JSON Resume location: the city, plus the
 * country code when the last part names a country.
 *
 * @param location - The location as written, e.g. `Amsterdam, Netherlands`.
 * @returns The location, or undefined for an empty one.
 */
function mapLocation(location: string): JsonObject | undefined {
  if (!location) return undefined;
  const parts = location.split(",").map((part) => part.trim());
  const country = parts.at(-1) ?? "";
  const countryCode = countryCodesByName().get(country.toLowerCase());
  if (parts.length < 2 || !countryCode) return { city: location };
  return { city: parts.slice(0, -1).join(", "), countryCode };
}

/**
 * Drops the fields that hold nothing: undefined, empty strings and empty
 * arrays, so resume.json lists only what Resume.md says.
 */
function compact(fields: JsonObject): JsonObject {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => {
      if (value === undefined || value === "") return false;
      if (Array.isArray(value) && value.length === 0) return false;
      return true;
    }),
  );
}

/** A period's start and end, as ISO dates; no end for an ongoing one. */
interface IsoPeriod {
  startDate?: string;
  endDate?: string;
}

/**
 * Reads one side of a period as an ISO date.
 *
 * @param date - E.g. `01/2021`, `Jan 2021` or `2016`.
 * @returns `YYYY-MM` or `YYYY`, or undefined when it isn't a date.
 */
function toIsoDate(date: string): string | undefined {
  const monthYear = MONTH_YEAR.exec(date);
  if (monthYear) {
    const [, month = "", year = ""] = monthYear;
    return `${year}-${month.padStart(2, "0")}`;
  }
  const monthNameYear = MONTH_NAME_YEAR.exec(date);
  if (monthNameYear) {
    const [, monthName = "", year = ""] = monthNameYear;
    const month = MONTHS.get(monthName.slice(0, 3).toLowerCase());
    if (month) return `${year}-${month}`;
  }
  if (YEAR.test(date)) return date;
  return undefined;
}

/**
 * Reads a period such as `01/2021 – Present` as ISO start and end dates.
 *
 * @param period - The period as written.
 * @param path - Where the period is in Resume.md, e.g. `jobs[1].period`.
 * @returns Its start and, unless it's ongoing, its end.
 * @throws If either side isn't a date, naming the path and the format to use.
 */
function toIsoPeriod(period: string, path: string): IsoPeriod {
  const [start = "", end] = period.trim().split(PERIOD_SEPARATOR);
  const startDate = toIsoDate(start);
  if (end === undefined || ONGOING.has(end.toLowerCase())) {
    if (startDate) return { startDate };
  } else {
    const endDate = toIsoDate(end);
    if (startDate && endDate) return { startDate, endDate };
  }
  throw new Error(
    `${path}: "${period}" isn't a date range; write it like ` +
      "01/2020 – 06/2021",
  );
}

function mapJob(job: Job, index: number): JsonObject {
  return compact({
    name: job.company,
    position: job.role,
    location: job.location,
    ...toIsoPeriod(job.period, `jobs[${index}].period`),
    summary: job.intro,
    highlights: job.bullets,
    keywords: splitList(job.techStack),
    url: withProtocol(job.website),
  });
}

function mapSchool(school: School, index: number): JsonObject {
  return compact({
    institution: school.school,
    studyType: school.degree,
    area: school.area,
    score: school.grade,
    ...toIsoPeriod(school.period, `schools[${index}].period`),
    summary: school.intro,
    courses: school.bullets,
    url: withProtocol(school.website?.url ?? ""),
  });
}

function mapSkillGroup(skillGroup: SkillGroup): JsonObject {
  return compact({
    name: skillGroup.label,
    level: skillGroup.proficiency,
    keywords: skillGroup.skills,
  });
}

function mapProject(project: Project, index: number): JsonObject {
  let period: IsoPeriod = {};
  if (project.period) {
    period = toIsoPeriod(project.period, `projects[${index}].period`);
  }
  return compact({
    name: project.title,
    ...period,
    description: project.intro,
    keywords: splitList(project.techStack),
    url: withProtocol(project.links[0]?.url ?? ""),
  });
}

function mapCertification(
  certification: Certification,
  index: number,
): JsonObject {
  let date: string | undefined;
  if (certification.date) {
    date = toIsoDate(certification.date);
    if (!date) {
      throw new Error(
        `certifications[${index}].date: "${certification.date}" isn't a ` +
          "date; write it like 06/2021",
      );
    }
  }
  return compact({
    name: certification.title,
    issuer: certification.issuer,
    date,
    url: withProtocol(certification.link?.url ?? ""),
  });
}

function mapBasics(header: Header, summary: string): JsonObject {
  return compact({
    name: header.name,
    label: header.headline,
    email: header.email,
    phone: header.phone,
    url: withProtocol(header.websiteUrl ?? header.website),
    summary,
    location: mapLocation(header.location),
    profiles: header.profiles.map((profile) => ({
      network: profile.label,
      url: profile.url,
    })),
  });
}

/**
 * Maps a Resume.md to a JSON Resume.
 *
 * @param resumeMd - What parseResumeMd read.
 * @returns The resume.json content, as an object.
 *
 * @example
 * toJsonResume(parseResumeMd(markdown)).basics.name; // "Jane Doe"
 */
export function toJsonResume(resumeMd: ResumeMd): JsonObject {
  return compact({
    basics: mapBasics(resumeMd.header, resumeMd.summary),
    work: resumeMd.jobs.map(mapJob),
    education: resumeMd.schools.map(mapSchool),
        // TODO: links from the markdown file are currently broken
        
    skills: resumeMd.skillGroups.map(mapSkillGroup),
    projects: resumeMd.projects.map(mapProject),
    certificates: resumeMd.certifications.map(mapCertification),
    languages: resumeMd.languages.map((language) =>
      compact({ language: language.language, fluency: language.fluency }),
    ),
    interests: resumeMd.interests.map((interest) =>
      compact({ name: interest.name, keywords: interest.keywords }),
    ),
    references: resumeMd.references.map((reference) => ({ reference })),
    meta: { theme: THEME },
  });
}

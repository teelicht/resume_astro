export type ResumeLanguage = "en" | "de";

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  date: string;
  description: string;
  scope?: string[];
}

export interface EducationItem {
  title: string;
  institution: string;
  date: string;
  description?: string;
}

export interface LeadershipPillar {
  title: string;
  description: string;
}

export interface ResumeStrings {
  download: string;
  leadership: string;
  technology: string;
  languages: string;
  leadershipPillarsTitle: string;
  aboutTitle: string;
  workExperience: string;
  education: string;
  scope: string;
}

export interface ResumeFrontmatter {
  title: string;
  name: string;
  role: string;
  pdfLink: string;
  about: string;
  lang: ResumeLanguage;
  facts: {
    location: string;
    email: string;
    phone?: string;
    website?: string;
    birth: string;
    nationality: string;
  };
  socials: SocialLink[];
  competencies: { leadership: string[]; technology: string[] };
  languages: { language: string; level: string }[];
  leadershipPillars: LeadershipPillar[];
  experience: ExperienceItem[];
  education: EducationItem[];
  strings: ResumeStrings;
}

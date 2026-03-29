export interface Profile {
  fullName: string;
  jobTitle: string;
  introduction: string;
  profileImage: string;
}

export interface About {
  summary: string;
  highlights: string[];
}

export interface Skill {
  id: string;
  name: string;
  category: "support" | "administration" | "networking";
  order: number;
}

export interface Technology {
  id: string;
  name: string;
  category: string;
  order: number;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  responsibilities: string[];
  order: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  order: number;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url: string;
  order: number;
}

export interface ContactInfo {
  email: string;
  phone: string;
  linkedIn: string;
  github: string;
  cvUrl: string;
  location: string;
}

export interface SiteContent {
  profile: Profile;
  about: About;
  skills: Skill[];
  technologies: Technology[];
  experience: Experience[];
  achievements: Achievement[];
  certificates: Certificate[];
  contact: ContactInfo;
}

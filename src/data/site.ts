import { currentPosition } from './experience';

export const SITE = {
  title: 'Daniel Fridljand',
  description: 'AI engineer building production systems, with a research background in computational oncology, environmental epidemiology, and statistical genomics',
  url: 'https://danielfridljand.de',
  github: {
    owner: 'FridljDa',
    repo: 'FridljDa.github.io',
    branch: 'master',
  },
  // Visit counting: https://danielfridljand.goatcounter.com
  goatcounterCode: 'danielfridljand',
} as const;

export const BIOGRAPHY = {
  name: 'Daniel Fridljand',
  // Read on each request, so a new job takes over on its first day: see experience.ts.
  get role(): string {
    const position = currentPosition();
    return position.role ?? position.title;
  },
  get organization(): { name: string; url: string } {
    const { company, companyUrl } = currentPosition();
    return { name: company, url: companyUrl };
  },
  get bio(): string {
    return currentPosition().bio ?? SITE.description;
  },
  interests: [
    'Applied AI',
    'Machine Learning',
    'Software Development',
  ],
  // The résumé (CV_management) lists the same skills; keep the two in step.
  skills: [
    {
      label: 'Stack',
      details: 'Python (scikit-learn, PydanticAI), Rust, TypeScript/React, Java, SQL, R, C++',
    },
    {
      label: 'Systems and delivery',
      details: 'Temporal, Langfuse, Kubernetes, Jenkins, Grafana/Prometheus',
    },
  ],
  education: [
    {
      course: 'M.Sc. in Mathematics',
      institution: 'University of Heidelberg',
      year: 2023,
    },
    {
      course: 'Exchange Scholar in Applied Mathematics',
      institution: 'Yale University',
      year: 2023,
    },
    {
      course: 'B.Sc. in Mathematics',
      institution: 'University of Heidelberg',
      year: 2020,
    },
  ],
  social: [
    {
      name: 'Google Scholar',
      icon: 'graduation-cap',
      url: 'https://scholar.google.com/citations?user=SIoMbdMAAAAJ',
    },
    {
      name: 'GitHub',
      icon: 'github',
      url: 'https://github.com/FridljDa',
    },
    {
      name: 'LinkedIn',
      icon: 'linkedin',
      url: 'https://www.linkedin.com/in/daniel-fridljand-8707a2208/',
    },
  ],
  resumeUrl: '/uploads/resume.pdf',
} as const;


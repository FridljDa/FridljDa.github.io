/**
 * Every position, newest first. The site's other mentions of the current job
 * (BIOGRAPHY in site.ts, and through it the structured data, llms.txt and the
 * chat) come from here, by date: an entry with a later `dateStart` stays hidden
 * until that day and then takes over on its own.
 */
export interface ExperienceItem {
  title: string;
  /** The title in short, for the site's header and metadata. Defaults to `title`. */
  role?: string;
  /** What I do there and for whom, in two sentences, as Markdown: the site's introduction while this is the current job. */
  bio?: string;
  company: string;
  companyUrl: string;
  companyLogo: string;
  /** The logo is black only, so dark mode inverts it. */
  logoIsBlack?: boolean;
  location: string;
  dateStart: string;
  dateEnd?: string;
  /** One problem and one result per project, for people skimming. Left out if `description` is short already. */
  short?: string;
  /** The full record, for agents and for people who open "More detail". */
  description: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    title: 'AI Engineer',
    company: 'calliora',
    companyUrl: 'https://calliora.com/en/',
    companyLogo: 'calliora.svg',
    logoIsBlack: true,
    location: 'Munich, Germany',
    dateStart: '2027-02-01',
    bio: 'I work on AI for hospital economics, which connects each case from admission to billing. Before that, I took a customer-support system from discovery to live rollout as the sole AI engineer.',
    description: `* AI platform for hospital economics: it connects the context of each case from admission to billing.`,
  },
  {
    title: 'AI Engineer - Software Consultant',
    company: 'TNG Technology Consulting',
    companyUrl: 'https://www.tngtech.com/en/',
    companyLogo: 'tng_logo.svg',
    location: 'Munich, Germany',
    dateStart: '2025-12-01',
    dateEnd: '2027-01-31',
    role: 'AI Engineer',
    bio: 'I find where AI actually helps a company, prove it in about two months, and often take it to production. One example: I took a [customer-support system](/post/first-level-support-automation) from discovery to live rollout as the sole AI engineer.',
    short: `* **Scrap prediction:** A manufacturer wanted to predict its scrap rate. What is known when an order is booked turned out to [predict it as well as all the sensors](/post/scrap-conditional-independence), so the next data to collect is raw-material batches, not more sensors.
* **Cashier-fraud detection:** A retail client's anomaly scoring covered a sample of 7 stores. I scaled it to all of them, with no rules to configure per customer.
* **Sandboxed agent platform:** Lets non-technical colleagues run AI agents on sensitive local files. Three of us built it, and it cleared a 15-person red team.
* **Offer review and order intake:** An LLM service that writes its review comments straight into uploaded offers, and the design of a pipeline that turns emails into orders.
* **Customer support automation:** Support staff wrote replies by hand. I built [a system that drafts them](/post/first-level-support-automation) for staff approval, now live, with 811 tickets in its first three months.`,
    description: `* **Industrial Process Intelligence (from Aug 2026)**: Sole engineer on a scrap-rate prediction proof of concept for an industrial manufacturer. Benchmarked ~40 model and feature combinations under time-ordered cross-validation; [order attributes fixed at booking predicted scrap as well as the full sensor set](/post/scrap-conditional-independence), making raw-material batch tracking the top data request to the client, ahead of new sensors.
* **Retail Cashier-Fraud Detection (Jul – Aug 2026)**: Scaled unsupervised point-of-sale anomaly scoring from a 7-store sample to a retail client's full estate by moving aggregation into SQL Server (~29.8M receipts to ~203K cashier-day rows), ranking cashiers comparably to the incumbent rule system without per-customer rule configuration.
* **Sandboxed Agent Platform (from Jun 2026)**: One of three developers on a self-hosted platform (Tauri/React, Rust) that lets non-technical colleagues run agentic workflows on sensitive local files. It cleared a 15-person adversarial red team, unlocking expansion from a 10-user pilot to a full department.
* **Document Validation and Email-to-Order Parsing (Apr – Jun 2026)**: Co-developed an LLM offer-review service on Kubernetes that inserts review comments directly into uploaded .docx offers, and designed an email-to-order pipeline (FastAPI, Streamlit review) with multimodal attachment handling.
* **Customer Support Automation (Dec 2025 – Apr 2026, live in production)**: Sole AI engineer from discovery to live rollout at a SaaS company ([architecture](/post/first-level-support-automation)). Fixed code paths cover the >80% of tickets with a known intent and an agent takes the long tail, on [Temporal workflows that pause for staff sign-off](/post/temporal-human-in-the-loop), so nothing reaches a customer without approval: 811 tickets in its first three months at 86.6% [reviewer approval](/post/approval-rate-is-not-savings), with daily volume up ~5x after an internal CEO showcase. Migrated the persistence layer under live load, bringing reviewer requests back under 2 minutes.`,
  },
  {
    title: 'Platform Engineer - Software Consultant',
    company: 'TNG Technology Consulting',
    companyUrl: 'https://www.tngtech.com/en/',
    companyLogo: 'tng_logo.svg',
    location: 'Munich, Germany',
    dateStart: '2024-12-01',
    dateEnd: '2025-12-01',
    short: `* Cut a recurring CI step from 8 hours to 30 seconds, by deploying in 3 days a proxy that had been scoped as a multi-month migration.
* Helped modernize a supply-chain application from Java 8 to 17, and built the dashboards that showed management the progress.
* Became the team's reference point for AI tooling, which led to my move into AI engineering.`,
    description: `* Contributed to modernizing a supply-chain application from Java 8 to 17 and JBoss to WildFly, and migrated an internal virus-scanning service from SOAP to REST with Keycloak authentication.
* Deployed a JFrog Artifactory proxy in 3 days after it had been scoped as a multi-month migration, cutting a recurring CI step from 8 hours to 30 seconds and saving each developer ~1–2 hours a week.
* Built the CVE dashboards (OWASP scans in Jenkins, Prometheus, Grafana) that lead developers used to show modernization progress to management.
* Became the team's reference point for AI tooling: ran a coding-assistant workshop for 20 colleagues and wrote three editions of TNG's firm-wide AI Tool of the Week, which led to my move into AI engineering.`,
  },
  {
    title: 'Research Data Analyst - Computational Oncology',
    company: 'ETH Zürich',
    companyUrl: 'https://bsse.ethz.ch/',
    companyLogo: 'ETH_Logo.svg',
    location: 'Basel, Switzerland',
    dateStart: '2024-02-01',
    dateEnd: '2024-09-30',
    short: `* Extended a [Bayesian model of mutational signatures](/post/mutational-signature-with-hierarchical-dirichlet-process) [with the tumor's phylogenetic tree](/post/mapping-mutational-signatures-to-trees), and showed that signatures from bulk sequencing don't transfer to sparse single-cell data without informative priors.`,
    description: `* Extended a Bayesian non-parametric model ([Hierarchical Dirichlet Process](/post/mutational-signature-with-hierarchical-dirichlet-process)) [with phylogenetic tree structure](/post/mapping-mutational-signatures-to-trees) in R, so each subclone's signature distribution is drawn from its parent's.
* Applied it to whole-exome data from 187 cells across 10 melanoma tumors in the Tumor Profiler Study, identifying eight latent mutational signatures.
* Showed that reference signatures derived from bulk sequencing do not transfer to sparse single-cell data without informative priors.`,
  },
  {
    title: 'Research Data Analyst - Environmental Epidemiology',
    company: 'Stanford University School of Medicine',
    companyUrl: 'https://www.stanford.edu/',
    companyLogo: 'Stanford_Cardinal_logo.svg',
    location: 'Palo Alto, USA',
    dateStart: '2023-07-01',
    dateEnd: '2023-12-31',
    short: `* Co-first author, with [Pascal Geldsetzer](https://profiles.stanford.edu/pascal-geldsetzer), of a [*Nature Medicine* paper](https://www.nature.com/articles/s41591-024-03117-0) (2024): over half the Black–White age-adjusted mortality gap in the US from 2000 to 2011 was attributable to air pollution.
* Built the [open-source pipeline](https://github.com/FridljDa/pm25_inequality) behind it, which joins 63M+ death records with pollution and census data.`,
    description: `* Led the statistical analysis as co-first author, with [Pascal Geldsetzer](https://profiles.stanford.edu/pascal-geldsetzer), of a [*Nature Medicine* paper](https://www.nature.com/articles/s41591-024-03117-0) (2024): over half the Black–White age-adjusted mortality gap in the US from 2000 to 2011 was attributable to air pollution. Wrote the initial manuscript and led the revise-and-resubmit.
* Engineered a [reproducible pipeline](https://github.com/FridljDa/pm25_inequality) harmonizing 63M+ death records with satellite pollution estimates and census demographics across 3,000+ US counties and 27 years (1990–2016).
* Built and open-sourced an R Shiny application that lets readers explore the published estimates without writing code.`,
  },
  {
    title: 'Exchange Scholar',
    company: 'Yale University',
    companyUrl: 'https://www.yale.edu/',
    companyLogo: 'Yale_University_Shield_1.svg',
    location: 'New Haven, USA',
    dateStart: '2022-08-01',
    dateEnd: '2023-05-31',
    description: `* Selected as one of two university-wide representatives from Heidelberg for the year-long exchange, with a [DAAD](https://www.daad.de/en/) stipend.
* Grade: Honors (full marks).
* Coursework: Deep Learning ([project on detecting diabetic retinopathy](/post/diabetic-retinopathy-detection)), Geometric & Topological Methods in Machine Learning (both with [Prof. Smita Krishnaswamy](https://medicine.yale.edu/profile/smita-krishnaswamy/)), Differentiable Manifolds, Statistical Methods in Human Genetics.`,
  },
  {
    title: 'Research Data Analyst - Statistical Genomics (Master\'s Thesis)',
    company: 'European Molecular Biology Laboratory',
    companyUrl: 'https://www.embl.org/',
    companyLogo: 'European_Molecular_Biology_Laboratory_Logo.svg',
    location: 'Heidelberg, Germany',
    dateStart: '2021-10-01',
    dateEnd: '2022-05-31',
    short: `* In [Wolfgang Huber](https://www.huber.embl.de/group/people/wolfgang-huber.html)'s group, implemented and evaluated [IHW-Forest](/post/ihw-forest-master-thesis), [Nikolaos Ignatiadis](https://nignatiadis.github.io/)'s extension of hypothesis weighting from one covariate to many: on ~16 billion genetic association tests it made more discoveries than the original method wherever both ran.`,
    description: `* In [Wolfgang Huber](https://www.huber.embl.de/group/people/wolfgang-huber.html)'s group, implemented and evaluated [**IHW-Forest**](/post/ihw-forest-master-thesis), [Nikolaos Ignatiadis](https://nignatiadis.github.io/)'s extension of hypothesis weighting from one covariate to many using random forests: on ~16 billion genetic association tests it made more discoveries than the original method wherever both ran.
* Wrote the core splitting and weighting logic in C++ via Rcpp.
* Presented in seminars at Yale and UNC Chapel Hill and in a competitively selected talk at [DAGStat 2022](https://www.dagstat2022.uni-hamburg.de/); peer-reviewed for Bioinformatics Advances and Cell Biology.`,
  },
  {
    title: 'M.Sc. in Mathematics',
    company: 'University of Heidelberg',
    companyUrl: 'https://www.uni-heidelberg.de/en',
    companyLogo: 'Logo_University_of_Heidelberg.svg',
    location: 'Heidelberg, Germany',
    dateStart: '2020-10-01',
    dateEnd: '2023-05-31',
    description: `* Grade: 1.0 (full marks).
* Master's thesis: ['Better multiple Testing: Using multivariate co-data for hypothesis weighting'](/post/ihw-forest-master-thesis), conducted at EMBL.`,
  },
  {
    title: 'Exchange Student',
    company: 'Hebrew University of Jerusalem',
    companyUrl: 'https://en.huji.ac.il/en',
    companyLogo: 'Hebrew_University_Logo.svg',
    location: 'Jerusalem, Israel',
    dateStart: '2019-09-01',
    dateEnd: '2020-03-12',
    description: `* Graduate-level coursework in Functional Analysis, Algebraic Combinatorics, and Quantitative Models at the Einstein Institute of Mathematics.`,
  },
  {
    title: 'B.Sc. in Mathematics',
    company: 'University of Heidelberg',
    companyUrl: 'https://www.uni-heidelberg.de/en',
    companyLogo: 'Logo_University_of_Heidelberg.svg',
    location: 'Heidelberg, Germany',
    dateStart: '2017-10-01',
    dateEnd: '2020-09-30',
    description: `* Grade: 1.4 (German scale, 1.0 is best).
* Bachelor's thesis: ['Online estimation of the geometric median in a Hilbert space'](/post/geometric-median-bachelor-thesis), supervised by [Jan Johannes](https://www.janjohannes.de/).`,
  },
];

/** The positions that have started by `now`. One that ends later counts as ongoing. */
export function experienceAt(now: Date = new Date(), items: ExperienceItem[] = EXPERIENCE): ExperienceItem[] {
  return items
    .filter((item) => new Date(item.dateStart) <= now)
    .map((item) => (item.dateEnd && new Date(item.dateEnd) > now ? { ...item, dateEnd: undefined } : item));
}

/** The newest position that has started by `now`. */
export function currentPosition(now?: Date, items?: ExperienceItem[]): ExperienceItem {
  return experienceAt(now, items)[0];
}

/**
 * Site-wide facts. Everything here is confirmed by Shahzaneer (see README "Updating content").
 * Per-entry content (jobs, schools, projects, services, case studies) lives in src/content/.
 */

export const site = {
  url: 'https://shahzaneer.com',
  name: 'Shahzaneer Ahmed',
  role: 'Cloud, DevOps & Security Architect',
  tagline: 'I design, automate and secure cloud platforms, from Kubernetes and delivery pipelines to AI infrastructure and compliance.',
  shortBio:
    'Platform and cloud security engineer with 3+ years running production systems in regulated payments and AI. CKA, AWS Solutions Architect and Terraform certified.',
  belief:
    'I like infrastructure that is boring in the best way: repeatable, observable, recoverable, secure, and designed before it is scaled.',
  location: 'Lahore, Pakistan',
  timezone: 'PKT (UTC+5)',
  availability: 'Open to remote, hybrid and on-site work, and to freelance projects.',
  email: 'shahzaneer.dev@gmail.com',
  whatsapp: 'https://wa.me/923164606490',
  resumePdf: '/Shahzaneer-Ahmed-Resume.pdf',
  links: {
    linkedin: 'https://www.linkedin.com/in/shahzaneer',
    github: 'https://github.com/shahzaneer',
    medium: 'https://medium.com/@shahzaneer',
    leetcode: 'https://leetcode.com/shahzaneer',
    twitter: 'https://twitter.com/shahzaneerdev',
    instagram: 'https://www.instagram.com/shahzaneer',
  },
} as const;

export const stats = [
  { value: '35+', label: 'Kubernetes clusters built and hardened' },
  { value: '100+', label: 'CI/CD pipelines designed and run' },
  { value: '50%', label: 'cloud and GPU cost cut' },
  { value: '<3h', label: 'disaster-recovery RTO, 100+ apps' },
  { value: '70+', label: 'CVEs remediated' },
];

export const certifications = [
  {
    name: 'AWS Certified Solutions Architect – Associate',
    short: 'AWS SAA',
    issuer: 'Amazon Web Services',
    date: '2026-12',
  },
  {
    name: 'HashiCorp Certified: Terraform Associate',
    short: 'Terraform',
    issuer: 'HashiCorp',
    date: '2026-11',
  },
  {
    name: 'Certified Kubernetes Administrator',
    short: 'CKA',
    issuer: 'The Linux Foundation',
    date: '2026-08',
    credentialId: 'LF-06nqnwzwz3',
  },
];

export const studying = ['Microsoft Azure Administrator (AZ-104)'];

/** Course certificates. Never present these as vendor certifications. */
export const courses: { name: string; provider: string; date: string; note?: string }[] = [
  { name: 'AI Infrastructure: LLM-D, vLLM and GPUs', provider: 'KodeKloud', date: '2026-09' },
  { name: 'FinOps Practitioner', provider: 'KodeKloud', date: '2026-08' },
  { name: 'Amazon ECS', provider: 'KodeKloud', date: '2026-08' },
  { name: 'Claude Code 101 and Claude 101', provider: 'Anthropic', date: '2026-05' },
  { name: 'EFK Stack: Enterprise-Grade Logging and Monitoring', provider: 'KodeKloud', date: '2025-08' },
  { name: 'Advanced Bash Scripting', provider: 'KodeKloud', date: '2025-08' },
  { name: 'AWS AI Practitioner', provider: 'KodeKloud', date: '2025-07' },
  { name: 'Fundamentals of MLOps', provider: 'KodeKloud', date: '2025-06' },
  {
    name: 'Native Android development (Java)',
    provider: 'Al-Khawarizmi Institute of Computer Science, UET Lahore',
    date: '2021-02',
    note: 'Java, the Android SDK, layouts, databases, APIs, debugging and testing, through hands-on projects. Finished with a recommendation letter.',
  },
];

export const skills: Record<string, string[]> = {
  Kubernetes: ['Kubernetes (on-prem and EKS)', 'OpenShift', 'Helm', 'Kustomize', 'ArgoCD', 'Docker', 'RBAC', 'Network policies'],
  Cloud: ['AWS', 'GCP', 'Azure', 'On-prem RHEL', 'RunPod', 'Modal', 'Vast.ai'],
  'Delivery': ['GitHub Actions', 'TeamCity', 'SonarQube', 'Nexus', 'GitOps'],
  'Infrastructure as code': ['Terraform', 'Ansible', 'Python', 'Bash', 'Go'],
  Security: ['HashiCorp Vault', 'External Secrets Operator', 'Trivy', 'Semgrep', 'Supply-chain security', 'Falco', 'Cloudflare WAF', 'Cloud security audits', 'Penetration testing'],
  Compliance: ['PCI DSS', 'Audit evidence', 'Least privilege', 'Secrets and key management'],
  Observability: ['Prometheus', 'Grafana', 'Loki', 'ELK', 'Dynatrace', 'Nagios'],
  Reliability: ['Disaster recovery', 'DR drills', 'Runbooks', 'Incident response', 'Root-cause analysis'],
  'AI infrastructure': ['GPU inference platforms', 'AWS SageMaker', 'AWS Bedrock', 'MLflow', 'Airflow'],
};

export const aspirations = {
  goal: 'Become a platform- and stack-agnostic cloud solution architect.',
  focus: [
    'Regulated FinTech and payments',
    'AI and agentic AI platforms, GPU infrastructure',
    'Blockchain infrastructure',
    'Kubernetes and cloud-native modernisation',
    'Governance-aware infrastructure for AML/KYC, PCI DSS, GDPR and the EU AI Act',
  ],
};

/** His guiding line, from Iqbal. Shown quietly on the About page. */
export const guidingLine = {
  urdu: 'یقیں محکم، عمل پیہم، محبت فاتح عالم',
  english: 'Firm conviction, constant action, and love that wins the world.',
  source: 'Allama Iqbal',
};

export const interests = ['Community building', 'Writing and content creation', 'Cricket: left-arm wrist spin, left-handed bat'];

/** Shown if the Medium feed cannot be fetched at build time. */
export const writingFallback = [
  { title: 'Software Design Principles (series): YAGNI, Law of Demeter, Fail Fast and more', year: '2025' },
  { title: 'CAP Theorem: The Tradeoff Theorem', year: '2025' },
  { title: 'ACID vs BASE: The Database Choice Debate', year: '2025' },
  { title: 'Scaling Systems: Horizontal vs Vertical Scaling', year: '2025' },
  { title: 'How Scaling Strategy Affects Key Architecture Decisions', year: '2025' },
];

export const leetcodeFallback = { solved: 132, easy: 66, medium: 61, hard: 5, asOf: '2026-12-12' };

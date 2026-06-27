// Manually curated interview profiles for the Singapore tech companies PrepTrack
// targets. This is editorial data, not from any API, kept deliberately honest
// about how each company actually runs its loop.

export interface CompanyProfile {
  slug: string;
  name: string;
  rounds: string[];
  key_topics: string[];
  avg_timeline_days: number;
  difficulty: 'low' | 'medium' | 'high';
  tips: string;
}

export const COMPANY_PROFILES: Record<string, CompanyProfile> = {
  grab: {
    slug: 'grab',
    name: 'Grab',
    rounds: ['HR screen', 'Technical phone screen', 'System design', 'Onsite (3-4 rounds)', 'Hiring manager'],
    key_topics: ['system_design', 'distributed_systems', 'behavioral', 'algorithms'],
    avg_timeline_days: 21,
    difficulty: 'high',
    tips: "Focus heavily on system design for backend. STAR format for behavioral. Know Grab's products deeply, they expect candidates to have used the app and to reason about Southeast Asian scale.",
  },
  shopee: {
    slug: 'shopee',
    name: 'Shopee (Sea Group)',
    rounds: ['Recruiter screen', 'Online assessment', 'Technical interview (2 rounds)', 'Hiring manager'],
    key_topics: ['algorithms', 'data_structures', 'optimization', 'behavioral'],
    avg_timeline_days: 28,
    difficulty: 'high',
    tips: 'Tight technical rounds with a strong data structures focus. Expect LeetCode medium and hard with follow-ups about optimisation. Multiple interviewers may review at once, so narrate your thinking clearly.',
  },
  govtech: {
    slug: 'govtech',
    name: 'GovTech Singapore',
    rounds: ['Application review', 'Technical assessment (HackerRank)', 'Technical interview', 'Panel interview'],
    key_topics: ['algorithms', 'system_design', 'code_quality', 'behavioral'],
    avg_timeline_days: 35,
    difficulty: 'medium',
    tips: 'Collaborative rather than adversarial. Frame answers around how your work helps citizens. Code quality and documentation matter more here than raw speed, and pair programming is common.',
  },
  bytedance: {
    slug: 'bytedance',
    name: 'ByteDance Singapore',
    rounds: ['Recruiter screen', 'Technical (2-3 coding rounds)', 'System design', 'Hiring manager / cross-team'],
    key_topics: ['algorithms', 'system_design', 'data_structures', 'behavioral'],
    avg_timeline_days: 30,
    difficulty: 'high',
    tips: 'Rigorous and fast paced. LeetCode hard is common and interviewers will push to see how you handle pressure. System design appears at all levels, so know your fundamentals cold.',
  },
  dbs: {
    slug: 'dbs',
    name: 'DBS Bank',
    rounds: ['Recruiter screen', 'Technical interview', 'Domain / scenario round', 'Hiring manager'],
    key_topics: ['algorithms', 'system_design', 'reliability', 'behavioral'],
    avg_timeline_days: 28,
    difficulty: 'medium',
    tips: 'Combines banking domain awareness with engineering. They care about reliability and security, so expect scenarios involving financial transactions. Cultural fit around stability matters.',
  },
};

export const COMPANY_LIST = Object.values(COMPANY_PROFILES);

export function getCompanyProfile(slug: string): CompanyProfile | null {
  return COMPANY_PROFILES[slug.toLowerCase()] ?? null;
}

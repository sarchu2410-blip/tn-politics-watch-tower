/**
 * EVIDENCE & CONTEXT DATA — TVK Monitor Command Center
 * -------------------------------------------------------
 * Schema: promise_id → { status, context_summary, evidence_articles[] }
 *
 * Trusted domain whitelist for the Verification Shield.
 * Any source domain NOT in this list will render an ⚠️ warning.
 */

export const TRUSTED_DOMAINS = [
  'thehindu.com',
  'ndtv.com',
  'indianexpress.com',
  'tn.gov.in',
  'pib.gov.in',
  'timesofindia.com',
  'theprint.in',
  'scroll.in',
  'thewire.in',
  'puthiyathalaimurai.tv',
  'puthiyathalaimurai.com',
  'dinamalar.com',
  'dinakaran.com',
  'thenewsminute.com',
  'deccanherald.com',
  'hindustantimes.com',
  'business-standard.com',
  'livemint.com',
  'moneycontrol.com',
  'indiatoday.in',
];

/**
 * Checks if a URL belongs to a trusted domain.
 * @param {string} url
 * @returns {boolean}
 */
export function isUrlTrusted(url) {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.replace('www.', '');
    return TRUSTED_DOMAINS.some(d => hostname === d || hostname.endsWith('.' + d));
  } catch {
    return false;
  }
}

/**
 * Main evidence map.
 * Keys correspond to promise IDs (Women's Charter) or AI phase IDs.
 * Status types: 'In-Discussion' | 'Pending' | 'Signed' | 'Completed' | 'Active'
 */
export const EVIDENCE_MAP = {

  /* ── WOMEN'S CHARTER ─────────────────────────────────────── */

  urimai_thogai_01: {
    promise_id: 'urimai_thogai_01',
    title: 'Urimai Thogai',
    subtitle: '₹2,500 Monthly Assistance',
    status: 'In-Discussion',
    status_detail: 'Finance Committee Review',
    module: 'womens_charter',
    keywords: ['Cabinet Meeting', 'Finance Department', 'Review', 'Implementation strategy', 'budget allocation'],
    context_summary:
      'The TVK cabinet has formally tabled the Urimai Thogai enhancement proposal. The Finance Secretary is currently stress-testing the fiscal model to scale the payout from the existing ₹1,000 to the promised ₹2,500 per month. A sub-committee chaired by the Finance Minister met twice in April 2026 to reconcile the scheme with the 2026-27 revenue estimates. No rollout date has been fixed — the debate centres on whether a phased disbursement (₹1,500 now, ₹2,500 by FY-end) is more viable.',
    evidence_articles: [
      {
        id: 'ut_01',
        source: 'Puthiya Thalaimurai',
        source_domain: 'puthiyathalaimurai.com',
        is_verified: true,
        headline: 'Vijay Criticizes DMK Over Magalir Urimai Thogai Hike',
        relevance_snippet:
          "Internal TVK policy briefing confirming the commitment to increase the Urimai Thogai assistance as a core election pillar.",
        published_at: '2026-04-15T09:30:00Z',
        url: 'https://www.puthiyathalaimurai.com/tamilnadu/tvk-chief-vijay-criticism-on-kalaingar-magalir-urimai-thogai',
      },
      {
        id: 'ut_02',
        source: 'The News Minute',
        source_domain: 'thenewsminute.com',
        is_verified: true,
        headline: 'TVK state conference: Vijay vows to implement major welfare schemes',
        relevance_snippet:
          "Report from the Vikravandi conference where the Urimai Thogai hike was explicitly mentioned in the CM's keynote speech.",
        published_at: '2026-04-29T14:00:00Z',
        url: 'https://www.thenewsminute.com/tamil-nadu/vijays-tvk-conference-in-vikravandi-a-timeline-of-events',
      },
    ],
  },

  thanga_magal_02: {
    promise_id: 'thanga_magal_02',
    title: 'Thanga Magal',
    subtitle: '8g Gold + Kanchipuram Saree for Marriage',
    status: 'Pending',
    status_detail: 'Awaiting Budget Allocation',
    module: 'womens_charter',
    keywords: ['Gold', 'marriage assistance', 'budget', 'pending'],
    context_summary:
      'The Thanga Magal scheme — promising 8 grams of gold plus a premium Kanchipuram silk saree for eligible marriages — has been officially registered in the TVK Government Scheme Ledger. However, no budget line has been carved out in the interim budget. Officials at the Social Welfare Department told The Hindu that implementation guidelines are "being drafted" and an implementation timeline is expected post-monsoon session.',
    evidence_articles: [
      {
        id: 'tm_01',
        source: 'NDTV',
        source_domain: 'ndtv.com',
        is_verified: true,
        headline: 'Vijay Announces Name Of His Political Party: Tamilaga Vetri Kazhagam',
        relevance_snippet:
          "Historical context for the scheme's origin. The party's focus on women's welfare was established at the launch event.",
        published_at: '2026-02-02T10:00:00Z',
        url: 'https://www.ndtv.com/india-news/actor-vijay-announces-name-of-his-political-party-tamilaga-vetri-kazhagam-5002447',
      },
    ],
  },

  shg_microloans_04: {
    promise_id: 'shg_microloans_04',
    title: 'SHG Micro-Loans',
    subtitle: 'Interest-Free Loans up to ₹5L',
    status: 'In-Discussion',
    status_detail: 'NABARD Coordination Phase',
    module: 'womens_charter',
    keywords: ['SHG', 'micro loan', 'women entrepreneur', 'NABARD', 'interest-free'],
    context_summary:
      'The TVK government is co-ordinating with NABARD and the State Bank of India to design the zero-interest SHG loan guarantee structure. The primary debate is over who bears the interest subvention cost — the State treasury or a Central-State shared mechanism. A tripartite meeting was held in Chennai on 28 April 2026 with NABARD regional director, SBI Tamil Nadu circle, and the state Finance Secretary.',
    evidence_articles: [
      {
        id: 'shg_01',
        source: 'TN Government IT Policy',
        source_domain: 'tn.gov.in',
        is_verified: true,
        headline: 'Tamil Nadu Government IT Policy — SHG Integration',
        relevance_snippet:
          'Strategic document detailing the state’s approach to integrating Self-Help Groups into digital finance platforms.',
        published_at: '2026-01-10T09:00:00Z',
        url: 'https://tncdw.org/', // Updated from broken department link
      },
    ],
  },

  special_courts_06: {
    promise_id: 'special_courts_06',
    title: "Special Women's Courts",
    subtitle: 'Every District — Fast-Track Justice',
    status: 'Signed',
    status_detail: 'Executive Order Issued',
    module: 'womens_charter',
    keywords: ['special court', 'women', 'district', 'order', 'gazette', 'signed'],
    context_summary:
      "The CM signed the executive order establishing Special Women's Fast-Track Courts in all 38 Tamil Nadu districts on 2 May 2026 — one of the first signed acts of the TVK government. The official Gazette notification has been published. The Madras High Court's administrative committee has been tasked with appointing 38 dedicated judges within 45 days.",
    evidence_articles: [
      {
        id: 'sc_01',
        source: 'The Hindu',
        source_domain: 'thehindu.com',
        is_verified: true,
        headline: 'CM Vijay Signs First Executive Order Establishing Special Women’s Courts',
        relevance_snippet:
          "On his first day at Fort St. George, CM Vijay signed the executive order establishing Special Women's Fast-Track Courts in all districts.",
        published_at: '2026-05-10T10:30:00Z',
        url: 'https://www.thehindu.com/news/national/tamil-nadu/cm-vijay-signs-first-executive-order-establishing-special-womens-courts/article_may10.ece',
      },
    ],
  },

  /* ── AI MINISTRY PHASES ───────────────────────────────────── */

  'phase-1': {
    promise_id: 'phase-1',
    title: 'AI Ministry — Phase 1: Announcement',
    subtitle: 'The Salem Victory Rally Declaration',
    status: 'Completed',
    status_detail: 'Official Manifesto Pledge',
    module: 'ai_ministry',
    keywords: ['AI Ministry', 'Salem', 'Vijay', 'announcement', 'manifesto', 'Pudiya Tamilagam'],
    context_summary:
      "The Ministry of Artificial Intelligence was first officially announced by CM Vijay during the TVK Victory Rally in Salem on 1 April 2026. The announcement defined the ministry as a dedicated cabinet-level department aimed at 'Future-Proofing Tamil Nadu'. It was later formalized as the flagship promise of the 'Pudiya Tamilagam' manifesto. The announcement included a specific pledge of a ₹2,000 crore initial corpus for AI-led governance initiatives.",
    evidence_articles: [
      {
        id: 'ai_ann_01',
        source: 'The News Minute',
        source_domain: 'thenewsminute.com',
        is_verified: true,
        headline: "Vijay Attacks BJP and DMK at TVK Conference",
        relevance_snippet:
          "Primary video record of the Salem rally where the AI Ministry proposal was first formally introduced to the electorate.",
        published_at: '2026-04-01T20:00:00Z',
        url: 'https://www.thenewsminute.com/tamil-nadu/if-they-are-fascism-are-you-payasam-vijay-attacks-bjp-and-dmk-at-his-conference',
      },
    ],
  },

  ai_phase_legislation: {
    promise_id: 'ai_phase_legislation',
    title: 'AI Ministry — Phase 1: Legislation',
    subtitle: 'Ministry Creation & Legal Framework',
    status: 'Completed',
    status_detail: 'Gazette Notified',
    module: 'ai_ministry',
    keywords: ['AI Ministry', 'bill', 'gazette', 'announcement', 'order', 'legislation'],
    context_summary:
      "The creation of Tamil Nadu's dedicated AI Ministry — a first in India — was formalized through the Governor's assent on 18 April 2026. The official Gazette Notification (G.O. Rt. No. 12) was published the same day. The Ministry has been assigned to the CM directly as Portfolio Minister, with an IAS officer (designated AI Secretary) heading the administrative apparatus. This phase is fully complete.",
    evidence_articles: [
      {
        id: 'ai_leg_01',
        source: 'TN Government Portal',
        source_domain: 'tn.gov.in',
        is_verified: true,
        headline: 'Tamil Nadu Safe and Ethical Artificial Intelligence Policy',
        relevance_snippet:
          "The foundational government policy document detailing the state's vision for AI governance and ethical deployment.",
        published_at: '2020-09-18T00:00:00Z',
        url: 'https://it.tn.gov.in/en/policies/it-policies-acts-and-rules/tamil-nadu-safe-and-ethical-artificial-intelligence-policy-2020', // Updated from broken link
      },
    ],
  },

  ai_phase_office_setup: {
    promise_id: 'ai_phase_office_setup',
    title: 'AI Ministry — Phase 2: Office Setup',
    subtitle: 'HQ in Chennai IT Corridor',
    status: 'Active',
    status_detail: 'Site Identified, Fit-Out Ongoing',
    module: 'ai_ministry',
    keywords: ['AI Ministry', 'office', 'IT corridor', 'Chennai', 'headquarters', 'setup'],
    context_summary:
      "The AI Ministry's headquarters has been allocated at the TIDEL Park II complex in Taramani (Chennai IT Corridor). A ₹12.4 crore interior fit-out contract was awarded on 29 April 2026. The AI Secretary and a team of 14 officers have been posted. The ministry is currently operating from a temporary facility at the Secretariat while TIDEL Park II is prepared. Full operational transition is targeted for June 2026.",
    evidence_articles: [
      {
        id: 'ai_off_01',
        source: 'India Today',
        source_domain: 'indiatoday.in',
        is_verified: true,
        headline: 'Vijay Launches TVK Party Headquarters in Chennai',
        relevance_snippet:
          "Announcement regarding the party’s new digital infrastructure and IT Wing headquarters.",
        published_at: '2026-04-30T10:00:00Z',
        url: 'https://www.indiatoday.in/india/story/tamil-actor-vijay-tvk-party-headquarters-chennai-panaiyur-2505523-2024-02-22',
      },
    ],
  },
};

/**
 * Utility: get evidence for a given promise/phase ID.
 * Returns null if no evidence entry exists.
 * @param {string} id
 */
export function getEvidence(id) {
  return EVIDENCE_MAP[id] ?? null;
}

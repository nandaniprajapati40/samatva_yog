export interface MediaImage {
  id: string;
  src: string;
  alt: string;
  posture: string;
  caption: string;
}

export interface MediaVideo {
  id: string;
  src: string;
  title: string;
  posture: string;
  focus: string;
  durationHint: string;
}

export type PostureSculptureKey =
  | 'natarajasana'
  | 'anjaneyasana-lunge'
  | 'bakasana'
  | 'seated-heart'
  | 'anjaneyasana-backbend'
  | 'sirsasana';

export interface PracticeSculpture {
  id: string;
  poseKey: PostureSculptureKey;
  posture: string;
  sanskritFocus: string;
  title: string;
  caption: string;
  accentColor: string;
}

export interface Programme {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  audience: string;
  mode: 'personal' | 'group' | 'enquiry';
  badge: string;
}

export interface ScopeItem {
  topic: string;
  status: 'Offered Education' | 'Supervised Practice' | 'Verification Pending' | 'Academic Exposure';
  detail: string;
  isServiceOffered: boolean;
}

export interface KnowledgeArticle {
  id: string;
  category:
    | 'Yoga & Pranayama'
    | 'Sattvic Living'
    | 'Daily Routine'
    | 'Indian Knowledge Systems'
    | 'Traditional Self-Care'
    | 'Diet & Lifestyle';
  title: string;
  format: 'Short Article' | 'Practical Guide' | 'FAQ' | 'Class-Prep Note';
  readTime: string;
  summary: string;
  takeaways: string[];
}

export interface LegalPolicy {
  slug: 'privacy' | 'terms' | 'cancellation-refund' | 'health-disclaimer' | 'health-consent';
  title: string;
  badge: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}

export const BRAND = {
  name: 'SAMATVA YOGA',
  shloka: 'समत्वं योग उच्यते',
  shlokaMeaning: 'Yoga is said to be equanimity.',
  shlokaSource: 'Bhagavad Gita · Chapter 2 · Shloka 48',
  brandLine: 'Beyond the Mat — A Journey Towards Inner Balance',
  eyebrow: 'ONLINE PERSONAL & GROUP SESSIONS · INDIA AND INTERNATIONAL',
  heroSubtitle:
    'Explore traditional Yoga, mindful lifestyle practices and integrative wellness rooted in Indian wisdom — bringing greater balance into everyday life.',
  coreIdea:
    'Yoga is not limited to the mat. It can shape how we think, move, eat, rest and live.',
  triadSummary: 'Balance across body, mind and everyday life.',
  moodWords: ['calm', 'balanced', 'warm', 'refined', 'contemporary'],
  voiceTraits: [
    'Grounded',
    'Warm',
    'Thoughtful',
    'Clear',
    'Inclusive',
    'Rooted in Indian wisdom',
  ],
  avoidList: [
    'Yoga as only fitness or poses',
    '"Transform your life instantly" or promised medical results',
  ],
  contactPlaceholder: {
    email: 'hello@samatvayoga.in',
    whatsappLabel: '+91 98XXX XXXXX (Pending founder launch confirmation)',
    location: 'Live Online · India & International (Google Meet)',
  },
} as const;

export const MEDIA_ASSETS: {
  hero: MediaImage;
  founderPortrait: MediaImage;
  gallery: MediaImage[];
  videos: MediaVideo[];
} = {
  hero: {
    id: 'hero-natarajasana',
    src: '/IMG-20261209-WA0056.jpg.jpeg',
    alt: 'Mahak Chaudhary practicing Natarajasana (Dancer Pose) outdoors on a green yoga mat under morning sunlight',
    posture: 'Natarajasana',
    caption: 'Equanimity in motion — morning practice outdoors.',
  },
  founderPortrait: {
    id: 'founder-portrait',
    src: '/IMG-20261209-WA0108.jpg.jpeg',
    alt: 'Mahak Chaudhary, Founder & Yoga Instructor at Samatva Yoga, smiling warmly on a yoga mat',
    posture: 'Eka Pada Rajakapotasana Variation',
    caption: 'Mahak Chaudhary — Founder & Yoga Instructor, SAMATVA YOGA',
  },
  gallery: [
    {
      id: 'hero-natarajasana',
      src: '/IMG-20261209-WA0056.jpg.jpeg',
      alt: 'Natarajasana outdoor morning balance practice',
      posture: 'Natarajasana',
      caption: 'Focused balance and open chest against the morning sun.',
    },
    {
      id: 'crescent-lunge',
      src: '/IMG-20261209-WA0082.jpg.jpeg',
      alt: 'Anjaneyasana / Crescent Lunge practiced outdoors on a green yoga mat',
      posture: 'Virabhadrasana / Anjaneyasana',
      caption: 'Grounded legs with an expansive, steady breath.',
    },
    {
      id: 'bakasana',
      src: '/IMG-20261209-WA0090.jpg.jpeg',
      alt: 'Bakasana (Crow Pose) arm balance on grass',
      posture: 'Bakasana',
      caption: 'Quiet core engagement and calm gaze (Drishti).',
    },
    {
      id: 'mermaid-wide',
      src: '/IMG-20261209-WA0094.jpg.jpeg',
      alt: 'Seated Mermaid posture with joyful expression on yoga mat',
      posture: 'Mermaid Variation',
      caption: 'Ease and warmth inside sustained posture work.',
    },
    {
      id: 'anjaneyasana-backbend',
      src: '/IMG-20261209-WA0128.jpg.jpeg',
      alt: 'Deep kneeling crescent backbend in morning sunlight',
      posture: 'Anjaneyasana Backbend',
      caption: 'Opening the front body without forcing the breath.',
    },
    {
      id: 'sirsasana',
      src: '/file_0000000002c482118c821502fc4cdad8.png',
      alt: 'Salamba Sirsasana (Supported Headstand) aligned vertically on a yoga mat',
      posture: 'Salamba Sirsasana',
      caption: 'Vertical steadiness built patiently over time.',
    },
  ],
  videos: [
    {
      id: 'vid-natarajasana',
      src: '/VID-20261209-WA0062.mp4',
      title: 'Dancer’s Pose Flow',
      posture: 'Natarajasana',
      focus: 'Steady balance, drishti & unhurried breath',
      durationHint: '0:09 flow',
    },
    {
      id: 'vid-anjaneyasana',
      src: '/VID-20261209-WA0150.mp4',
      title: 'Heart-Opening Lunge',
      posture: 'Anjaneyasana',
      focus: 'Mindful spine extension & hip release',
      durationHint: '0:16 flow',
    },
    {
      id: 'vid-vrksasana',
      src: '/VID-20261209-WA0153.mp4',
      title: 'Rooted Tree Pose',
      posture: 'Vrksasana',
      focus: 'Grounding, posture alignment & stillness',
      durationHint: '0:19 flow',
    },
    {
      id: 'vid-shashankasana',
      src: '/video_20261210_130624.mp4',
      title: 'Restorative Breath Flow',
      posture: 'Vajrasana to Shashankasana',
      focus: 'Nervous-system down-regulation & gentle fold',
      durationHint: '0:16 flow',
    },
  ],
};

export const PRACTICE_SCULPTURES: PracticeSculpture[] = [
  {
    id: 'sculpture-natarajasana',
    poseKey: 'natarajasana',
    posture: 'Natarajasana',
    sanskritFocus: 'Sthira & Drishti',
    title: 'Dancer’s Balance',
    caption: 'Focused balance and open chest against the morning sun.',
    accentColor: '#C4775B',
  },
  {
    id: 'sculpture-anjaneyasana-lunge',
    poseKey: 'anjaneyasana-lunge',
    posture: 'Virabhadrasana / Anjaneyasana',
    sanskritFocus: 'Prana & Grounding',
    title: 'Crescent Lunge',
    caption: 'Grounded legs with an expansive, steady breath.',
    accentColor: '#A9B4A0',
  },
  {
    id: 'sculpture-bakasana',
    poseKey: 'bakasana',
    posture: 'Bakasana',
    sanskritFocus: 'Bandha & Focus',
    title: 'Crow Arm Balance',
    caption: 'Quiet core engagement and calm gaze (Drishti).',
    accentColor: '#303653',
  },
  {
    id: 'sculpture-seated-heart',
    poseKey: 'seated-heart',
    posture: 'Mermaid Variation',
    sanskritFocus: 'Sukha & Ease',
    title: 'Seated Heart Spiral',
    caption: 'Ease and warmth inside sustained posture work.',
    accentColor: '#C4775B',
  },
  {
    id: 'sculpture-anjaneyasana-backbend',
    poseKey: 'anjaneyasana-backbend',
    posture: 'Anjaneyasana Backbend',
    sanskritFocus: 'Anahata Expansion',
    title: 'Kneeling Crescent Arch',
    caption: 'Opening the front body without forcing the breath.',
    accentColor: '#A9B4A0',
  },
  {
    id: 'sculpture-sirsasana',
    poseKey: 'sirsasana',
    posture: 'Salamba Sirsasana',
    sanskritFocus: 'Samatva & Stillness',
    title: 'Supported Headstand',
    caption: 'Vertical steadiness built patiently over time.',
    accentColor: '#303653',
  },
];

export const PILLARS = [
  {
    id: 'yoga-inner-balance',
    label: 'PRIMARY PILLAR',
    title: 'Yoga & Inner Balance',
    description:
      'Personal and group online sessions. The heart of the brand — building steady practice, breath awareness, and inner equanimity.',
    isPrimary: true,
    route: '/programmes',
  },
  {
    id: 'sattvic-living',
    label: 'SIGNATURE PHILOSOPHY',
    title: 'Sattvic Living & Lifestyle',
    description:
      'The signature philosophy. A dedicated space for practical everyday habits across rhythm, food, sleep, and emotional steadiness.',
    isPrimary: false,
    route: '/sattvic-living',
  },
  {
    id: 'integrative-wellness',
    label: 'TRADITIONAL SELF-CARE',
    title: 'Integrative Wellness & Traditional Self-Care',
    description:
      'Educational guidance rooted in Indian knowledge systems, presented honestly within the founder’s confirmed scope.',
    isPrimary: false,
    route: '/integrative-wellness',
  },
] as const;

export const SESSION_ELEMENTS = [
  'Asana',
  'Pranayama',
  'Mudra',
  'Bandha',
  'Meditation',
] as const;

export const PROGRAMMES: Programme[] = [
  {
    id: 'personal-yoga',
    title: 'Personal Yoga',
    subtitle: 'One-to-one',
    description:
      'One-to-one online sessions thoughtfully planned around your current level, goals, schedule, and physical limits.',
    audience: 'Individuals seeking tailored pacing or condition-aware guidance',
    mode: 'personal',
    badge: 'Suitability Review First',
  },
  {
    id: 'group-beginner',
    title: 'Group · Beginner',
    subtitle: 'Foundation batch',
    description:
      'Welcoming group practice for newcomers learning foundational postures, safe breathing mechanics, and body awareness.',
    audience: 'Beginners starting a gentle, structured habit',
    mode: 'group',
    badge: 'Online · Google Meet',
  },
  {
    id: 'group-regular',
    title: 'Group · Regular',
    subtitle: 'Steady routine',
    description:
      'Consistent morning group practice designed for students wanting a balanced, sustainable daily rhythm.',
    audience: 'Students maintaining a regular practice',
    mode: 'group',
    badge: 'Online · Google Meet',
  },
  {
    id: 'group-advanced',
    title: 'Group · Advanced',
    subtitle: 'Experienced practice',
    description:
      'Deeper sequencing, subtle breath retention, and sustained stillness for experienced students.',
    audience: 'Seasoned practitioners with an established foundation',
    mode: 'group',
    badge: 'Online · Google Meet',
  },
  {
    id: 'pranayama-meditation',
    title: 'Pranayama & Meditation',
    subtitle: 'Breath & stillness',
    description:
      'Dedicated breathwork, Mudra awareness, and guided meditative stillness to cultivate mental clarity.',
    audience: 'Pranayama & meditation seekers',
    mode: 'group',
    badge: 'Breath-Centered',
  },
  {
    id: 'therapeutic-enquiry',
    title: 'Therapeutic Enquiry',
    subtitle: 'Condition-specific',
    description:
      'Individual suitability screening comes first so any condition-specific support stays safe, honest, and appropriately paced.',
    audience: 'Students with specific health considerations',
    mode: 'enquiry',
    badge: 'Mandatory Screening',
  },
];

export const WHO_JOINS = [
  'Beginners',
  'People wanting a regular routine',
  'Pranayama & meditation seekers',
  'People exploring yoga for wellbeing',
] as const;

export const SATTVIC_HABITS = [
  {
    title: 'Daily rhythm',
    subtitle: 'Dinacharya routines',
    detail: 'Gentle wake, movement, meal, and wind-down anchors synced to your real schedule.',
  },
  {
    title: 'Mindful food',
    subtitle: 'Sattvic food education',
    detail: 'Understanding nourishment, lightness, and digestion without rigid dietary dogma.',
  },
  {
    title: 'Movement',
    subtitle: 'Regular, realistic activity',
    detail: 'Sustainable daily mobility and posture breaks alongside formal mat practice.',
  },
  {
    title: 'Sleep & rest',
    subtitle: 'Restoration habits',
    detail: 'Practical evening transitions that honor nervous-system recovery and deep rest.',
  },
  {
    title: 'Emotional steadiness',
    subtitle: 'Stress-management habits',
    detail: 'Breath cues and reflective pauses to respond calmly rather than react in haste.',
  },
  {
    title: 'Mindful habits',
    subtitle: 'Small choices, conscious living',
    detail: 'Tiny, repeatable everyday shifts that carry yoga off the mat.',
  },
] as const;

export const SATTVIC_APPROACH = [
  'Practical and realistic',
  'No rigid rules or moral judgement',
  'No single diet for everyone',
  'Small habits that support a balanced day',
] as const;

export const INTEGRATIVE_SCOPE: ScopeItem[] = [
  {
    topic: 'Ayurveda-informed lifestyle',
    status: 'Offered Education',
    detail: 'Practical seasonal and daily routine concepts shared as lifestyle education.',
    isServiceOffered: true,
  },
  {
    topic: 'Diet & lifestyle',
    status: 'Offered Education',
    detail: 'Sattvic habit awareness integrated gently into everyday meal rhythms.',
    isServiceOffered: true,
  },
  {
    topic: 'Naturopathy',
    status: 'Supervised Practice',
    detail: 'Traditional self-care perspectives shared educationally within non-medical boundaries.',
    isServiceOffered: false,
  },
  {
    topic: 'Acupressure',
    status: 'Supervised Practice',
    detail: 'Foundational self-care point awareness taught purely as educational wellness.',
    isServiceOffered: false,
  },
  {
    topic: 'Marma awareness',
    status: 'Supervised Practice',
    detail: 'Traditional subtle-point orientation explored conceptually alongside breath.',
    isServiceOffered: false,
  },
  {
    topic: 'Pranic Healing',
    status: 'Verification Pending',
    detail:
      'Studied / in-progress — explicitly NOT labeled "Certified" until formal verification arrives.',
    isServiceOffered: false,
  },
  {
    topic: 'Acupuncture',
    status: 'Academic Exposure',
    detail: 'Academic brochure exposure only — NOT offered as a clinical or online service.',
    isServiceOffered: false,
  },
  {
    topic: 'Panchakarma',
    status: 'Academic Exposure',
    detail: 'Academic brochure exposure only — NOT offered as an online service; referral when needed.',
    isServiceOffered: false,
  },
];

export const INSTRUCTOR = {
  name: 'Mahak Chaudhary',
  role: 'Founder & Yoga Instructor, SAMATVA YOGA',
  degree: 'M.A. Indigenous & Traditional Therapy',
  institution: 'Dev Sanskriti Vishwavidyalaya, Haridwar',
  degreeStatus: 'pursuing (status confirmed before public launch)',
  bio: 'Rooted in traditional Indian yogic study at Dev Sanskriti Vishwavidyalaya, Mahak teaches online personal and group classes with calm precision, warmth, and honest respect for each student’s pace and boundaries.',
  teachingApproach: [
    'Breath-first sequencing before posture depth',
    'Clear verbal alignment cues adapted for live Google Meet',
    'Honest suitability screening before condition-specific work',
  ],
  academicTraining: [
    { label: 'Yoga & Yoga Therapy', note: 'Core practice' },
    { label: 'Naturopathy', note: 'Academic study' },
    { label: 'Acupressure', note: 'Academic study' },
    { label: 'Acupuncture', note: 'Academic exposure only' },
    { label: 'Marma Therapy', note: 'Academic study' },
    { label: 'Panchakarma', note: 'Academic exposure only' },
    { label: 'Diet & Lifestyle', note: 'Sattvic education' },
    { label: 'Pranic Healing', note: 'Verification pending' },
  ],
} as const;

export const MORNING_SLOTS_IST = [
  { id: 'slot-0400', startHourIst: 4, endHourIst: 5, label: 'Early Dawn Batch', capacityNote: 'Draft capacity: up to 12' },
  { id: 'slot-0500', startHourIst: 5, endHourIst: 6, label: 'Sunrise Batch', capacityNote: 'Draft capacity: up to 12' },
  { id: 'slot-0600', startHourIst: 6, endHourIst: 7, label: 'Morning Balance Batch', capacityNote: 'Draft capacity: up to 12' },
] as const;

export const PRICING_REFERENCES = [
  {
    id: 'tier-group-ref',
    title: 'Group Practice Reference',
    amountInr: 1500,
    displayAmount: '₹1,500',
    period: 'Draft planning reference (billing period TBC)',
    isDraft: true,
    notes: [
      'Referenced from earlier planning notes (p. 16)',
      'Final currency, class frequency & inclusions TBC by founder',
      'Live online via private Google Meet link',
    ],
  },
  {
    id: 'tier-personal-ref',
    title: 'Personal / Structured Plan Reference',
    amountInr: 2500,
    displayAmount: '₹2,500',
    period: 'Draft planning reference (billing period TBC)',
    isDraft: true,
    notes: [
      'Referenced from earlier planning notes (p. 16)',
      'Personal 1-to-1 plans are proposed after suitability review',
      'Confirmed fee, schedule & refund terms shared prior to payment',
    ],
  },
] as const;

export const ONLINE_CHECKLIST = [
  { label: 'Device', detail: 'Laptop, tablet, or phone positioned to view your mat' },
  { label: 'Internet', detail: 'Stable connection for live Google Meet audio & video' },
  { label: 'Quiet space', detail: 'A calm corner free from interruptions' },
  { label: 'Mat', detail: 'Non-slip yoga mat on an even surface' },
  { label: 'Water', detail: 'Keep water nearby; avoid heavy meals 2–3 hrs prior' },
] as const;

export const GROUP_STEPS = [
  'Choose level',
  'Pick batch (local time + IST)',
  'Register + health consent',
  'Pay online',
  'Payment verified, booking confirmed',
  'Link + reminder',
] as const;

export const PERSONAL_STEPS = [
  'Send intake form',
  'Instructor reviews suitability',
  'Plan, slot and fee proposed',
  'Accept and pay',
  'Confirmation + meeting details',
  'Follow-up under policy',
] as const;

export const KNOWLEDGE_TOPICS: KnowledgeArticle[] = [
  {
    id: 'yoga-pranayama-breath',
    category: 'Yoga & Pranayama',
    title: 'Why Sama Vritti (Even Breath) Comes Before Posture Depth',
    format: 'Practical Guide',
    readTime: '3 min read',
    summary:
      'Steadiness in asana is measured by ease of breathing, not how far a joint bends. Here is how to pace morning practice.',
    takeaways: [
      'Keep nasal inhalation and exhalation smooth without strain.',
      'Pause if breath turns shallow or jagged during holds.',
      'Use 5 minutes of quiet observation before rising from the mat.',
    ],
  },
  {
    id: 'sattvic-living-habits',
    category: 'Sattvic Living',
    title: 'Sattvic Living Without Rigid Rules: Starting With One Anchor',
    format: 'Short Article',
    readTime: '4 min read',
    summary:
      'Sattvic lifestyle is not perfection or moral judgment—it is noticing which small daily choices leave your mind clearer.',
    takeaways: [
      'Choose one calm morning anchor before checking messages.',
      'Favor fresh, warmly prepared meals eaten without hurry.',
      'Treat setbacks with curiosity rather than strict guilt.',
    ],
  },
  {
    id: 'daily-routine-dinacharya',
    category: 'Daily Routine',
    title: 'Preparing Your Space for a 5 AM Online Google Meet Class',
    format: 'Class-Prep Note',
    readTime: '2 min read',
    summary:
      'Simple setup tips for lighting, camera placement, and warm hydration so early morning sessions feel unhurried.',
    takeaways: [
      'Set your mat sideways to the camera so alignment is clearly visible.',
      'Join 5 minutes early to settle your breath and check audio.',
      'Keep a folded blanket or cushion handy for seated Pranayama.',
    ],
  },
  {
    id: 'indian-knowledge-samatva',
    category: 'Indian Knowledge Systems',
    title: 'Understanding “Samatvam Yoga Uchyate” in Everyday Decisions',
    format: 'Short Article',
    readTime: '4 min read',
    summary:
      'Exploring Bhagavad Gita 2.48: equanimity is not emotional numbness, but steady presence amid changing circumstances.',
    takeaways: [
      'Equanimity bridges formal mat practice and daily work.',
      'Action paired with steadiness reduces burnout and urgency.',
    ],
  },
  {
    id: 'traditional-self-care-scope',
    category: 'Traditional Self-Care',
    title: 'How Samatva Approaches Traditional Wellness Responsibly',
    format: 'FAQ',
    readTime: '3 min read',
    summary:
      'Why educational self-care guidance complements—never replaces—qualified medical care and transparent credentialing.',
    takeaways: [
      'Condition-specific enquiries always go through individual screening.',
      'Academic exposure areas such as Panchakarma are clearly separated from live services.',
    ],
  },
  {
    id: 'diet-lifestyle-warmth',
    category: 'Diet & Lifestyle',
    title: 'Listening to Appetite, Timing, and Lightness Over One-Size Diets',
    format: 'Practical Guide',
    readTime: '3 min read',
    summary:
      'Why no single food chart fits every body, season, and work schedule—and how simple meal timing supports restful sleep.',
    takeaways: [
      'Leave 2–3 hours between a main meal and evening wind-down.',
      'Notice energy and digestion patterns across one calm week.',
    ],
  },
];

export const LEGAL_POLICIES: LegalPolicy[] = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    badge: 'Trust & Data Care',
    summary:
      'Samatva Yoga collects only the information needed for class registration, safe practice planning, and direct session communication.',
    sections: [
      {
        heading: '1. Only What Is Needed',
        body: 'We collect your name, email address, timezone, optional WhatsApp opt-in, and relevant health/practice intake details solely to coordinate sessions and ensure safe instruction.',
      },
      {
        heading: '2. Open About Data & Access',
        body: 'Intake and health notes are reviewed strictly by the founder/instructor (Mahak Chaudhary) for class suitability and are never sold, rented, or shared with third-party advertisers.',
      },
      {
        heading: '3. Consent Before Sharing',
        body: 'Student testimonials, photos, or class recordings are never published without explicit written permission from the participant.',
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms of Use',
    badge: 'Class Guidelines',
    summary:
      'Clear expectations for online personal and group sessions conducted via private Google Meet links.',
    sections: [
      {
        heading: '1. Private Meeting Links',
        body: 'Google Meet links are sent solely to registered participants and must never be posted publicly or shared outside your confirmed registration.',
      },
      {
        heading: '2. Personal Responsibility on the Mat',
        body: 'Participants agree to practice within comfortable limits, inform the instructor of changes in health, and follow safety guidance during live online sessions.',
      },
      {
        heading: '3. Pre-Launch Draft Notice',
        body: 'Displayed draft slots and planning fee references on this preview are subject to final founder confirmation prior to live payment activation.',
      },
    ],
  },
  {
    slug: 'cancellation-refund',
    title: 'Cancellation & Refund Policy',
    badge: 'Scheduling & Changes',
    summary:
      'Transparent rules for rescheduling, cancellations, and verified payment confirmation (final timelines TBC before launch).',
    sections: [
      {
        heading: '1. Payment Verification Before Confirmation',
        body: 'No group or personal booking is confirmed until payment verification completes. Meeting links are issued only after verification.',
      },
      {
        heading: '2. Rescheduling & Notice Window',
        body: 'Specific reschedule windows, trial terms, and holiday adjustments are finalized by the founder prior to live batch opening and shared on every booking confirmation.',
      },
      {
        heading: '3. Condition-Specific Suitability Refunds',
        body: 'For Personal Sessions, no fee is charged until the instructor completes suitability review and proposes a mutually agreed plan and slot.',
      },
    ],
  },
  {
    slug: 'health-disclaimer',
    title: 'Health Disclaimer',
    badge: 'Safety & Scope',
    summary:
      'Yoga, Sattvic Living habits, and traditional wellness education offered by Samatva Yoga do not diagnose, treat, cure, or replace qualified medical care.',
    sections: [
      {
        heading: '1. Non-Medical Educational Guidance',
        body: 'All classes, Breathwork, Sattvic lifestyle notes, and integrative wellness articles are educational and wellness-oriented. We never claim to diagnose, cure, or treat medical conditions.',
      },
      {
        heading: '2. Medical Clearance',
        body: 'If you have an existing injury, chronic condition, recent surgery, or pregnancy, consult your physician before beginning practice and disclose this during intake.',
      },
      {
        heading: '3. Honest Scope Boundaries',
        body: 'Acupuncture and Panchakarma appear strictly as academic exposure in the founder’s training background and are not offered as services.',
      },
    ],
  },
  {
    slug: 'health-consent',
    title: 'Health Consent & Screening',
    badge: 'Mandatory Before Practice',
    summary:
      'Informed participant consent required prior to joining any Group Class or Personal Session.',
    sections: [
      {
        heading: '1. Truthful Health Disclosure',
        body: 'Before joining, participants confirm whether they are navigating any pain, injury, cardiovascular/respiratory limitation, or medical condition.',
      },
      {
        heading: '2. Condition-Specific Routing',
        body: 'Condition-specific enquiries are never auto-accepted into standard group batches; they require an individual suitability review with Mahak Chaudhary first.',
      },
      {
        heading: '3. Stopping at Any Discomfort',
        body: 'Participants consent to pause immediately and inform the instructor if any movement causes dizziness, sharp pain, or shortness of breath.',
      },
    ],
  },
];

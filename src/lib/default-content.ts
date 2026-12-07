import type { SiteContent } from './content-schema';

export const defaultContent: SiteContent = {
  site: {
    name: 'Henzel & Whitaker',
    descriptor: 'Attorneys & Legal Consultants',
    tagline: 'Independent thinking. Commercial perspective.',
    location: 'Nigeria · International outlook',
    email: '',
    phone: '',
    address: '',
    linkedIn: '',
    instagram: '',
    x: '',
    seoTitle: 'Henzel & Whitaker | Clarity for complex decisions',
    seoDescription:
      'An independent legal practice with a Nigerian foundation and an international outlook. Commercially minded counsel for business, property, disputes and technology.',
    footerText:
      'Commercially minded legal counsel, grounded in professional integrity and a clear understanding of business.',
    legalNotice:
      'Website enquiries do not create a solicitor-client relationship. Please do not send confidential or time-sensitive information. This website is a concept pending confirmation of the firm’s registration, professional authorisations, team and contact details.',
  },
  hero: {
    eyebrow: 'A considered approach to the law',
    title: 'Clarity for\ncomplex decisions.',
    description:
      'Commercially minded legal counsel for businesses, institutions and individuals navigating the decisions that matter.',
    image: '/images/architecture.jpg',
    imageAlt: 'A considered perspective on contemporary glass architecture',
    note: 'Thoughtful counsel. Purposeful outcomes.',
  },
  about: {
    eyebrow: 'The firm',
    title: 'Legal insight.\nCommercial understanding.',
    paragraphs: [
      'Henzel & Whitaker is being built as an independent, commercially focused legal practice with a Nigerian foundation and an international outlook.',
      'We bring rigorous legal analysis and practical judgement to the commercial realities behind each instruction. Our ambition is to build enduring relationships through careful work, clear advice and professional integrity.',
      'From building businesses and structuring transactions to protecting assets, resolving disputes and responding to technological change, our work begins with understanding what matters to you.',
    ],
    image: '/images/office.jpg',
    imageAlt: 'Natural light in a contemporary professional workspace',
    imageCaption: 'A wider perspective. A clear way forward.',
  },
  principles: [
    {
      title: 'Judgement',
      description: 'Advice grounded in context and consequence.',
    },
    {
      title: 'Precision',
      description: 'Careful thinking. Disciplined execution.',
    },
    {
      title: 'Partnership',
      description: 'Trust, responsiveness and shared purpose.',
    },
  ],
  practiceIntro: {
    eyebrow: 'Our expertise',
    title: 'Connected thinking.\nFocused expertise.',
    description:
      'Complementary areas of practice, brought together around your objectives. Our proposed practice groups draw on appropriately qualified practitioners and specialist support where required.',
  },
  practices: [
    {
      id: 'corporate-commercial',
      category: 'Corporate & Commercial',
      title: 'Business, capital & enterprise',
      description:
        'Legal support for businesses, investors and organisations across their commercial lifecycle, from formation and governance to complex transactions.',
      services: [
        'Mergers & Acquisitions',
        'Tax',
        'Energy',
        'Maritime',
        'Commercial Contracts',
        'Governance',
      ],
    },
    {
      id: 'dispute-resolution',
      category: 'Dispute Resolution',
      title: 'Resolving what matters',
      description:
        'Strategic representation and dispute management focused on understanding risk, protecting interests and pursuing proportionate outcomes.',
      services: [
        'Commercial Litigation',
        'Arbitration',
        'Mediation',
        'Debt Recovery',
        'Employment Disputes',
      ],
    },
    {
      id: 'real-estate-property',
      category: 'Real Estate & Property',
      title: 'Confidence in every transaction',
      description:
        'Practical legal advice for property owners, developers, investors, landlords, tenants and businesses undertaking real estate projects.',
      services: [
        'Acquisitions & Disposals',
        'Title Due Diligence',
        'Development',
        'Joint Ventures',
        'Tenancy',
        'Construction',
      ],
    },
    {
      id: 'technology-grc',
      category: 'Technology, GRC & Innovation',
      title: 'Law for a changing world',
      description:
        'Helping organisations navigate legal, regulatory and governance issues arising from technology, data and digital transformation.',
      services: [
        'Data Protection',
        'Cybersecurity Governance',
        'AI Governance',
        'Technology Contracts',
        'GRC',
        'Fintech',
      ],
    },
  ],
  peopleIntro: {
    eyebrow: 'Our people',
    title: 'Good counsel\nstarts with people.',
    description:
      'We are developing a collaborative team of experienced practitioners and emerging legal talent. Meet the people behind the practice as our team and specialist capabilities are confirmed.',
  },
  people: [],
  culture: {
    eyebrow: 'People & culture',
    title: 'High standards.\nShared purpose.',
    description:
      'The quality of a law firm is shaped by how its people think, collaborate, learn and take responsibility. We are building an environment where excellent work and professional development reinforce one another.',
    values: [
      {
        title: 'Intellectual curiosity',
        description:
          'Clear thinking, continuous learning and the confidence to ask better questions.',
      },
      {
        title: 'Professional integrity',
        description:
          'Honesty, discretion, independence and respect for our professional obligations.',
      },
      {
        title: 'Collaborative excellence',
        description:
          'The right minds for each matter. Knowledge shared across practice groups.',
      },
      {
        title: 'Developing future talent',
        description:
          'Meaningful opportunities for associates, trainees and interns through supervision and practical learning.',
      },
      {
        title: 'Commercial perspective',
        description:
          'An understanding of the wider objectives and risks behind the legal question.',
      },
    ],
  },
  quote: {
    text: 'The measure of good counsel is the clarity and confidence it brings to the decision ahead.',
    attribution: 'Our approach to client service',
  },
  insightsIntro: {
    eyebrow: 'Perspectives',
    title: 'A perspective\nworth considering.',
    description:
      'The questions shaping business, regulation and the world ahead. Explore the themes behind our thinking.',
  },
  insights: [
    {
      slug: 'foundations-for-growth',
      category: 'Corporate & Commercial',
      title: 'Building sound foundations for business growth',
      excerpt:
        'Why governance, contracts and clear decision-making matter as businesses scale.',
      body: '',
      date: '',
      published: false,
    },
    {
      slug: 'ai-and-governance',
      category: 'Technology & GRC',
      title: 'AI adoption and the questions businesses should ask',
      excerpt:
        'Accountability, risk ownership and responsible deployment in a changing landscape.',
      body: '',
      date: '',
      published: false,
    },
    {
      slug: 'property-due-diligence',
      category: 'Real Estate',
      title: 'Property due diligence: beyond the documents',
      excerpt:
        'Understanding title, approvals, transaction structure and the risks that can follow.',
      body: '',
      date: '',
      published: false,
    },
  ],
  newsletter: {
    eyebrow: 'The H&W briefing',
    title: 'Stay informed.\nThink ahead.',
    description:
      'Occasional legal and business insights, firm news and selected updates. A considered perspective, delivered to your inbox.',
  },
  contact: {
    eyebrow: 'Start a conversation',
    title: 'What matters to you\nmatters to us.',
    description:
      'For legal services, professional collaborations, careers or media enquiries, tell us how we can help.',
    formNotice:
      'Please share only a brief overview. Do not include confidential or time-sensitive information. Submitting an enquiry does not create a solicitor-client relationship.',
  },
};

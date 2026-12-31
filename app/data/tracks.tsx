import type { ReactNode } from 'react';

export interface Track {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  color: string;
  bgColor: string;
  tags: string[];
  specialists: string[];
  outcomes: string[];
  tools: string[];
  icon: ReactNode;
}

export const tracks: Track[] = [
  {
    id: 'software',
    title: 'Software Development & Engineering',
    shortTitle: 'Software Engineering',
    description:
      'Master full-stack web development, mobile apps, system design, and competitive programming.',
    color: 'var(--google-blue)',
    bgColor: '#4285F4',
    tags: ['Full-stack web', 'Mobile apps', 'System architecture', 'DSA'],
    specialists: [
      'Frontend Web Development Specialist',
      'Backend Systems Specialist',
      'Mobile Development Specialist',
      'Data Structures & Algorithms Specialist',
    ],
    outcomes: [
      'Ship a responsive web app from design to deployment',
      'Build and consume REST APIs with real data',
      'Work confidently in a Git-based team workflow',
      'Solve algorithm problems under time pressure',
    ],
    tools: ['JavaScript', 'React', 'Node.js', 'Flutter', 'Git', 'PostgreSQL'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    id: 'cloud',
    title: 'Infrastructure & Security',
    shortTitle: 'Cloud & Security',
    description:
      'Build secure, scalable cloud infrastructure and explore blockchain technology on GCP & AWS.',
    color: 'var(--google-red)',
    bgColor: '#EA4335',
    tags: ['GCP & AWS', 'DevOps & CI/CD', 'Cybersecurity', 'Blockchain & dApps'],
    specialists: [
      'Cloud Computing Specialist',
      'Cybersecurity Specialist',
      'Web3 & Blockchain Specialist',
    ],
    outcomes: [
      'Deploy and monitor an app on a cloud provider',
      'Set up a CI/CD pipeline that tests and ships automatically',
      'Identify and fix common web security vulnerabilities',
      'Understand how smart contracts are written and audited',
    ],
    tools: ['Google Cloud', 'AWS', 'Docker', 'GitHub Actions', 'Linux', 'Solidity'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    id: 'data',
    title: 'Data & AI',
    shortTitle: 'Data & AI',
    description:
      'Explore machine learning, data science, and AI technologies to solve real-world problems.',
    color: 'var(--google-yellow)',
    bgColor: '#FBBC05',
    tags: ['Machine Learning', 'Data Science', 'Python', 'TensorFlow'],
    specialists: [
      'Machine Learning Engineer',
      'Data Analyst Specialist',
      'AI Research Specialist',
    ],
    outcomes: [
      'Clean and explore a messy real-world dataset',
      'Train, evaluate and tune a machine learning model',
      'Communicate findings with clear visualisations',
      'Build on top of modern AI APIs and models',
    ],
    tools: ['Python', 'pandas', 'TensorFlow', 'scikit-learn', 'Colab', 'BigQuery'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" /><path d="M12 8v4l3 3" />
      </svg>
    ),
  },
  {
    id: 'design',
    title: 'Design & Management',
    shortTitle: 'Design & Product',
    description:
      'Craft beautiful user experiences and lead projects using agile methodologies.',
    color: 'var(--google-green)',
    bgColor: '#34A853',
    tags: ['UI/UX Design', 'Figma', 'Product Management', 'Agile'],
    specialists: [
      'UI/UX Design Specialist',
      'Product Manager',
      'Project Lead Specialist',
    ],
    outcomes: [
      'Run a user research round and turn it into insights',
      'Design and prototype a full product flow in Figma',
      'Write a product brief engineers can build from',
      'Plan and run a sprint with a small team',
    ],
    tools: ['Figma', 'FigJam', 'Notion', 'Trello', 'Google Analytics'],
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
];

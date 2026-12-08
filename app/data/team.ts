export interface TeamMember {
  name: string;
  role: string;
  color: string;
  glowColor: string;
  category: string;
  image?: string;
  socials: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
}

export const teamMembers: TeamMember[] = [
  {
    name: 'Oluwatimilehin Alarape',
    role: 'GDG Campus Lead',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'leads',
    image: '/GDG LASU CORE TEAM Pictures/Oluwatimilehin Alarape- GDG Campus Lead.jpeg',
    socials: { linkedin: '#' }
  },
  {
    name: 'Oluwasegun Ojo',
    role: 'GDG Co-Lead (Ojo)',
    color: 'var(--google-green)',
    glowColor: 'rgba(52, 168, 83, 0.22)',
    category: 'leads',
    image: '/GDG LASU CORE TEAM Pictures/Oluwasegun Ojo - GDG LASU Co Lead Ojo.jpg',
    socials: { linkedin: '#' }
  },
  {
    name: 'Abdulmuiz Najeemdeen',
    role: 'GDG Co-Lead (Epe)',
    color: 'var(--google-red)',
    glowColor: 'rgba(234, 67, 53, 0.22)',
    category: 'leads',
    image: '/GDG LASU CORE TEAM Pictures/Abdulmuiz Najeemdeen GDG-LASU CoLead Epe Campus.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/abdulmuiz-najeemdeen-b88368329',
      twitter: 'https://x.com/Monarch_HQ'
    }
  },
  {
    name: 'Akinwale Olamitunji',
    role: 'Campus Co-Lead (Ikeja)',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'leads',
    image: '/GDG LASU CORE TEAM Pictures/Akinwale Olamitunji Programs Team.jpg',
    socials: {
      linkedin: 'https://ng.linkedin.com/in/olamitunji-akinwale-95b75938b'
    }
  },
  {
    name: 'Ajasa Shamsudeen',
    role: 'Technical Team Lead',
    color: 'var(--google-yellow)',
    glowColor: 'rgba(251, 188, 5, 0.22)',
    category: 'technical',
    image: '/GDG LASU CORE TEAM Pictures/Ajasa Shamsudeen - Technical team_.jpg',
    socials: { linkedin: '#' }
  },
  {
    name: 'Hasbiyallah Oyebo',
    role: 'Technical Team Co-Lead',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'technical',
    image: '/GDG LASU CORE TEAM Pictures/Hasbiyallah Oyebo - Technical Team.jpg',
    socials: {
      linkedin: 'https://ng.linkedin.com/in/hasbiyallahoyebo',
      twitter: 'https://x.com/hasbiy_o'
    }
  },
  {
    name: 'Sossa Moses',
    role: 'Technical Team',
    color: 'var(--google-green)',
    glowColor: 'rgba(52, 168, 83, 0.22)',
    category: 'technical',
    image: '/GDG LASU CORE TEAM Pictures/Sossa Moses GDG LASU Technical Team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/sossa-moses-059157345',
      twitter: 'https://x.com/sossa_da_dev'
    }
  },
  {
    name: 'Amisu Abdulsemiu Omotoyosi',
    role: 'Technical Team',
    color: 'var(--google-yellow)',
    glowColor: 'rgba(251, 188, 5, 0.22)',
    category: 'technical',
    image: '/GDG LASU CORE TEAM Pictures/Amisu Abdulsemiu Omotoyosi- Technical team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/amisuabdul',
      twitter: 'https://x.com/amisuabdul'
    }
  },
  {
    name: 'Oladosu Abayomi',
    role: 'Technical Team',
    color: 'var(--google-red)',
    glowColor: 'rgba(234, 67, 53, 0.22)',
    category: 'technical',
    image: '/GDG LASU CORE TEAM Pictures/Oladosu Abayomi - GDG Technical Team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/oladosuabayomi',
      twitter: 'https://x.com/abayomi_oladosu'
    }
  },
  {
    name: 'Bibiresanmi David',
    role: 'Technical Team',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'technical',
    image: '/GDG LASU CORE TEAM Pictures/Bibiresanmi David.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/david-bibiresanmi-b7a6a4249',
      twitter: 'https://x.com/bibiresanmi_'
    }
  },
  {
    name: 'Amuro Ayomiposi Daniel',
    role: 'Design Team Lead',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'design',
    image: '/GDG LASU CORE TEAM Pictures/Amuro Ayomiposi Daniel - GDG LASU CORE DESIGN TEAM.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/ayomiposi-amuro-315776368',
      twitter: 'https://x.com/Artista08_'
    }
  },
  {
    name: 'Olujide Adediran Issachar',
    role: 'Design Team Co-Lead',
    color: 'var(--google-green)',
    glowColor: 'rgba(52, 168, 83, 0.22)',
    category: 'design',
    image: '/GDG LASU CORE TEAM Pictures/OLUJIDE ADEDIRAN ISSACHAR.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/adediran-olujide',
      twitter: 'https://x.com/adediran_olujide'
    }
  },
  {
    name: 'Abimbola Daniel',
    role: 'Design Team',
    color: 'var(--google-green)',
    glowColor: 'rgba(52, 168, 83, 0.22)',
    category: 'design',
    image: '/GDG LASU CORE TEAM Pictures/Abimbola Daniel-GDG LASU Design Team.jpg',
    socials: { linkedin: '#' }
  },
  {
    name: 'Joseph Bassey',
    role: 'Design Team',
    color: 'var(--google-yellow)',
    glowColor: 'rgba(251, 188, 5, 0.22)',
    category: 'design',
    image: '/GDG LASU CORE TEAM Pictures/Joseph Bassey - Design Team.jpg',
    socials: { linkedin: '#' }
  },
  {
    name: 'Onadokun Oluwafemi',
    role: 'Programs Team Lead',
    color: 'var(--google-yellow)',
    glowColor: 'rgba(251, 188, 5, 0.22)',
    category: 'programs',
    image: '/GDG LASU CORE TEAM Pictures/Onadokun Oluwafemi - Programs Team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/oluwafemionadokun',
      twitter: 'https://x.com/Oluwafemi166'
    }
  },
  {
    name: 'Aliu Raheemah Oyindamola',
    role: 'Programs Team Co-Lead',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'programs',
    socials: {
      linkedin: 'https://www.linkedin.com/in/raheemah-aliu-63183a355',
      twitter: 'https://x.com/Rae_codes'
    }
  },
  {
    name: 'Abubakar Kolapo Bello',
    role: 'Programs Team',
    color: 'var(--google-red)',
    glowColor: 'rgba(234, 67, 53, 0.22)',
    category: 'programs',
    image: '/GDG LASU CORE TEAM Pictures/Abubakar kolapo bello - Programs team.jpg',
    socials: { linkedin: '#' }
  },
  {
    name: 'Adedeji Esther Ebunoluwa',
    role: 'Programs Team',
    color: 'var(--google-green)',
    glowColor: 'rgba(52, 168, 83, 0.22)',
    category: 'programs',
    image: '/GDG LASU CORE TEAM Pictures/Adedeji Esther Ebunoluwa - Programs Team_.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/esther-adedeji-15a470213',
      twitter: 'https://x.com/Estelle_OO7'
    }
  },
  {
    name: 'Obadimeji Oluwakorede',
    role: 'Community Management Lead',
    color: 'var(--google-green)',
    glowColor: 'rgba(52, 168, 83, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/Obadimeji Oluwakorede outreach and membership_.webp',
    socials: {
      linkedin: 'https://www.linkedin.com/in/obadimeji',
      twitter: 'https://x.com/creative_Korede'
    }
  },
  {
    name: 'Faisal Odunuga',
    role: 'Community Management Co-Lead',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/Faisal Odunuga - Membership & Outreach Team.jpeg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/faisal-odunuga',
      twitter: 'https://x.com/faisalodunuga'
    }
  },
  {
    name: 'Adeboye Adetayo',
    role: 'Community Management Team',
    color: 'var(--google-red)',
    glowColor: 'rgba(234, 67, 53, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/ADEBOYE ADETAYO - Membership and outreach Team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/adeboyeadetayo',
      twitter: 'https://x.com/AdeboyeAdetayo'
    }
  },
  {
    name: 'Oduale Samson',
    role: 'Content Team Lead',
    color: 'var(--google-red)',
    glowColor: 'rgba(234, 67, 53, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/Oduale Samson Content creation team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/oduale-solomon-188015304',
      twitter: 'https://x.com/OdualeS22142'
    }
  },
  {
    name: 'Alase Al-Ameer Olatunbosun',
    role: 'Content Team',
    color: 'var(--google-yellow)',
    glowColor: 'rgba(251, 188, 5, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/Alase Al-Ameer olatunbosun - content team member.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/olatunbosunweb3',
      twitter: 'https://x.com/Defibns'
    }
  },
  {
    name: 'Idoko Abdulmalik Chinonso',
    role: 'Mentorship Team Lead',
    color: 'var(--google-yellow)',
    glowColor: 'rgba(251, 188, 5, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/Idoko Abdulmalik Chinonso Mentorship Team GDG LASU.jpeg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/nonsodev',
      twitter: 'https://x.com/nonsodev'
    }
  },
  {
    name: 'Omilabu Wuraola',
    role: 'Mentorship Team',
    color: 'var(--google-red)',
    glowColor: 'rgba(234, 67, 53, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/Omilabu Wuraola - Mentorship Team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/omilabu-wuraola',
      twitter: 'https://x.com/wur38094'
    }
  },
  {
    name: 'Aiyevbekpen Divine Otasowie',
    role: 'Mentorship Team',
    color: 'var(--google-green)',
    glowColor: 'rgba(52, 168, 83, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/AIYEVBEKPEN DIVINE OTASOWIE Mentorship Team.jpg',
    socials: {
      linkedin: 'https://www.linkedin.com/in/aiyevbekpen-divine-4a892828b',
      twitter: 'https://x.com/bobby546'
    }
  },
  {
    name: 'Adamson Favour Ikeoluwa',
    role: 'Mentorship Team',
    color: 'var(--google-blue)',
    glowColor: 'rgba(66, 133, 244, 0.22)',
    category: 'outreach',
    image: '/GDG LASU CORE TEAM Pictures/ADAMSON FAVOUR IKEOLUWA - Mentorship Team GDG LASU.jpg',
    socials: { linkedin: '#' }
  }
];

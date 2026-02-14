import { createContext, useContext, useState, ReactNode } from 'react';

interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
}

interface Skill {
  id: string;
  name: string;
  category: string;
}

interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link: string;
}

export interface ResumeData {
  personal: PersonalInfo;
  skills: Skill[];
  experience: Experience[];
  projects: Project[];
  template: 'classic' | 'modern' | 'minimal';
}

interface ResumeContextType {
  resumeData: ResumeData;
  updatePersonal: (data: Partial<PersonalInfo>) => void;
  addSkill: (skill: Skill) => void;
  removeSkill: (id: string) => void;
  addExperience: (exp: Experience) => void;
  removeExperience: (id: string) => void;
  updateExperience: (id: string, exp: Partial<Experience>) => void;
  addProject: (project: Project) => void;
  removeProject: (id: string) => void;
  setTemplate: (template: 'classic' | 'modern' | 'minimal') => void;
  loadResumeFromText: (text: string) => void;
}

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

const initialResumeData: ResumeData = {
  personal: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    summary: '',
  },
  skills: [],
  experience: [],
  projects: [],
  template: 'classic',
};

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);

  const updatePersonal = (data: Partial<PersonalInfo>) => {
    setResumeData(prev => ({
      ...prev,
      personal: { ...prev.personal, ...data },
    }));
  };

  const addSkill = (skill: Skill) => {
    setResumeData(prev => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));
  };

  const removeSkill = (id: string) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s.id !== id),
    }));
  };

  const addExperience = (exp: Experience) => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, exp],
    }));
  };

  const removeExperience = (id: string) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter(e => e.id !== id),
    }));
  };

  const updateExperience = (id: string, exp: Partial<Experience>) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(e =>
        e.id === id ? { ...e, ...exp } : e
      ),
    }));
  };

  const addProject = (project: Project) => {
    setResumeData(prev => ({
      ...prev,
      projects: [...prev.projects, project],
    }));
  };

  const removeProject = (id: string) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id),
    }));
  };

  const setTemplate = (template: 'classic' | 'modern' | 'minimal') => {
    setResumeData(prev => ({ ...prev, template }));
  };

  const loadResumeFromText = (text: string) => {
    const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
    const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);

    if (emailMatch) {
      updatePersonal({ email: emailMatch[0] });
    }
    if (phoneMatch) {
      updatePersonal({ phone: phoneMatch[0] });
    }
  };

  return (
    <ResumeContext.Provider
      value={{
        resumeData,
        updatePersonal,
        addSkill,
        removeSkill,
        addExperience,
        removeExperience,
        updateExperience,
        addProject,
        removeProject,
        setTemplate,
        loadResumeFromText,
      }}
    >
      {children}
    </ResumeContext.Provider>
  );
}

export function useResume() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within ResumeProvider');
  }
  return context;
}

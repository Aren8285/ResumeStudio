import React from 'react';
import { MapPin, Phone, Mail, Link as LinkIcon, Globe } from 'lucide-react';

interface ResumeData {
  personal: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
  };
  skills: { id: string; name: string; category: string }[];
  experience: {
    id: string;
    title: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    bullets: string[];
  }[];
  projects: {
    id: string;
    name: string;
    description: string;
    technologies: string[];
    link?: string;
  }[];
  template: string;
  accentColor?: string;
}

export default function TemplatePreview({ data, template }: { data: ResumeData, template: string }) {
  const { personal, skills, experience, projects, accentColor } = data;

  // --- HELPER: Page Break CSS ---
  // This class ensures sections don't get cut awkwardly in the PDF
  const breakAvoid = "break-inside-avoid mb-6"; 

  // --- TEMPLATE 1: PROFESSIONAL (Blue Header) ---
  if (template === 'professional') {
    return (
      <div className="w-full h-full bg-white p-12 text-sm font-sans text-gray-800 leading-normal">
        <div className="flex justify-between items-start mb-10 border-b border-blue-600 pb-6">
          <div>
            <h1 className="text-4xl font-bold text-blue-700 uppercase tracking-tight">{personal.fullName}</h1>
            <p className="text-xl font-medium text-gray-600 mt-1">{experience[0]?.title || 'Professional Title'}</p>
          </div>
          <div className="text-right text-xs text-gray-600 font-medium space-y-1">
            <p className="flex items-center justify-end gap-2"><Mail size={12}/> {personal.email}</p>
            <p className="flex items-center justify-end gap-2"><Phone size={12}/> {personal.phone}</p>
            <p className="flex items-center justify-end gap-2"><MapPin size={12}/> {personal.location}</p>
          </div>
        </div>

        <div className={breakAvoid}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-blue-700 mb-3 border-b border-gray-200 pb-1">Professional Profile</h2>
          <p className="text-gray-700 leading-relaxed text-justify">{personal.summary}</p>
        </div>

        <div className={breakAvoid}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-blue-700 mb-4 border-b border-gray-200 pb-1">Experience</h2>
          <div className="space-y-5">
            {experience.map(exp => (
              <div key={exp.id} className="break-inside-avoid">
                <div className="flex justify-between font-bold text-gray-800">
                  <span className="text-lg">{exp.company}</span>
                  <span className="text-blue-700 text-xs">{exp.startDate} – {exp.endDate}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mb-2 italic">
                  <span>{exp.title}</span>
                  <span>{exp.location}</span>
                </div>
                <ul className="list-disc ml-4 space-y-1 text-gray-700 marker:text-blue-500">
                  {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {projects.length > 0 && (
          <div className={breakAvoid}>
            <h2 className="text-sm font-bold uppercase tracking-widest text-blue-700 mb-4 border-b border-gray-200 pb-1">Key Projects</h2>
            <div className="space-y-4">
              {projects.map(p => (
                <div key={p.id} className="break-inside-avoid">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-800">{p.name}</span>
                    {p.link && <span className="text-xs text-blue-600 underline">({p.link})</span>}
                  </div>
                  <p className="text-xs text-gray-600 mb-1">{p.description}</p>
                  <p className="text-[10px] uppercase font-bold text-gray-400">Tech: {p.technologies.join(', ')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={breakAvoid}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-blue-700 mb-4 border-b border-gray-200 pb-1">Expertise</h2>
          <div className="flex flex-wrap gap-2">
            {skills.map(skill => (
              <span key={skill.id} className="px-3 py-1 bg-blue-50 text-blue-800 text-xs font-bold rounded-sm border border-blue-100">
                {skill.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- TEMPLATE 2: PERSONAL (Colored Background) ---
  if (template === 'personal') {
    const bgColor = accentColor || '#fce7f3'; 
    return (
      <div className="w-full h-full min-h-[1100px] p-12 font-sans text-gray-900" style={{ backgroundColor: bgColor }}>
        <div className="border-b-2 border-black/10 pb-8 mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-6xl font-serif leading-none mb-2">{personal.fullName}</h1>
            <p className="text-lg font-light tracking-wide opacity-70">{experience[0]?.title}</p>
          </div>
          <div className="text-right text-xs font-bold uppercase tracking-widest opacity-60 space-y-1">
            <p>{personal.email}</p>
            <p>{personal.phone}</p>
            <p>{personal.location}</p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-4 border-r border-black/10 pr-6 space-y-8">
            <div className={breakAvoid}>
              <h3 className="font-bold uppercase text-xs tracking-widest mb-3 border-b border-black/20 pb-1">Profile</h3>
              <p className="text-sm leading-relaxed opacity-80">{personal.summary}</p>
            </div>
            
            <div className={breakAvoid}>
              <h3 className="font-bold uppercase text-xs tracking-widest mb-3 border-b border-black/20 pb-1">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map(s => (
                  <span key={s.id} className="text-xs font-bold border border-black/30 px-2 py-1 rounded-full">{s.name}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="col-span-8 pl-2 space-y-8">
            <div className={breakAvoid}>
              <h3 className="font-bold uppercase text-xs tracking-widest mb-6 border-b border-black/20 pb-1">Work History</h3>
              <div className="space-y-8">
                {experience.map(exp => (
                  <div key={exp.id} className="break-inside-avoid relative pl-4 border-l-2 border-black/20">
                    <h4 className="font-bold text-lg">{exp.title}</h4>
                    <p className="text-xs font-bold opacity-60 uppercase mb-2">{exp.company} | {exp.startDate} - {exp.endDate}</p>
                    <ul className="list-disc ml-4 text-sm opacity-80 space-y-1">
                      {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {projects.length > 0 && (
              <div className={breakAvoid}>
                <h3 className="font-bold uppercase text-xs tracking-widest mb-6 border-b border-black/20 pb-1">Projects</h3>
                <div className="space-y-6">
                  {projects.map(p => (
                    <div key={p.id} className="break-inside-avoid">
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold">{p.name}</span>
                        {p.link && <span className="text-xs opacity-50">({p.link})</span>}
                      </div>
                      <p className="text-sm opacity-75 mt-1">{p.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- TEMPLATE 3: MODERN ---
  if (template === 'modern') {
    return (
      <div className="w-full h-full bg-white text-gray-900 font-sans">
        <div className="bg-gray-900 text-white p-10">
          <h1 className="text-5xl font-black uppercase tracking-tighter mb-2">{personal.fullName}</h1>
          <div className="flex gap-6 text-xs text-gray-400 font-mono">
             <span>{personal.email}</span><span>/</span>
             <span>{personal.phone}</span><span>/</span>
             <span>{personal.location}</span>
          </div>
        </div>

        <div className="p-10">
          <div className={`${breakAvoid} border-l-4 border-gray-900 pl-6 py-2 bg-gray-50`}>
            <p className="text-lg text-gray-700 italic">{personal.summary}</p>
          </div>

          <div className="grid grid-cols-12 gap-10 mt-10">
            <div className="col-span-8">
              <h3 className="text-xl font-black uppercase border-b-4 border-gray-900 pb-2 mb-6">Experience</h3>
              <div className="space-y-8">
                {experience.map(exp => (
                  <div key={exp.id} className="break-inside-avoid">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xl font-bold">{exp.title}</h4>
                      <span className="bg-black text-white text-xs font-bold px-2 py-1">{exp.startDate} - {exp.endDate}</span>
                    </div>
                    <p className="text-sm font-bold text-gray-500 mb-3 uppercase tracking-wide">{exp.company} // {exp.location}</p>
                    <ul className="list-square ml-5 text-sm text-gray-700 space-y-2">
                      {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                ))}
              </div>

              {projects.length > 0 && (
                <div className="mt-10 break-inside-avoid">
                  <h3 className="text-xl font-black uppercase border-b-4 border-gray-900 pb-2 mb-6">Projects</h3>
                  {projects.map(p => (
                    <div key={p.id} className="mb-6 break-inside-avoid">
                      <div className="font-bold text-lg">{p.name} <span className="text-sm font-normal text-blue-600">{p.link}</span></div>
                      <p className="text-sm text-gray-600 mt-1">{p.description}</p>
                      <p className="text-xs font-mono text-gray-400 mt-1">[{p.technologies.join(', ')}]</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="col-span-4">
              <h3 className="text-lg font-black uppercase border-b-4 border-gray-900 pb-2 mb-6">Skills</h3>
              <div className="flex flex-col gap-2">
                {skills.map(s => (
                  <div key={s.id} className="bg-gray-100 p-2 text-sm font-bold border-l-4 border-gray-400">
                    {s.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- TEMPLATE 4: MINIMALISTIC ---
  if (template === 'minimalistic') {
    return (
      <div className="w-full h-full bg-white p-16 font-sans text-gray-800 flex flex-col items-center">
        <div className="text-center mb-12 w-full border-b border-gray-100 pb-8">
          <h1 className="text-3xl font-light tracking-[0.3em] uppercase mb-4">{personal.fullName}</h1>
          <div className="text-xs text-gray-400 flex gap-6 justify-center uppercase tracking-widest">
            <span>{personal.email}</span>
            <span>{personal.phone}</span>
            <span>{personal.location}</span>
          </div>
        </div>

        <div className="w-full max-w-3xl space-y-12">
           <p className="text-center text-gray-500 italic leading-relaxed text-sm max-w-xl mx-auto">{personal.summary}</p>
           
           <div className={breakAvoid}>
             <h3 className="text-xs font-bold text-center uppercase tracking-widest text-gray-300 mb-8">Experience</h3>
             <div className="space-y-8">
                {experience.map(exp => (
                  <div key={exp.id} className="grid grid-cols-12 gap-6 break-inside-avoid">
                    <div className="col-span-3 text-right pt-1">
                       <p className="text-xs font-bold text-gray-900">{exp.startDate}</p>
                       <p className="text-[10px] text-gray-400 uppercase">{exp.endDate}</p>
                    </div>
                    <div className="col-span-9 border-l border-gray-200 pl-8">
                       <h4 className="font-medium text-sm text-gray-900">{exp.title}</h4>
                       <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">{exp.company}</p>
                       <p className="text-sm text-gray-600 font-light leading-relaxed">{exp.bullets[0]}</p>
                    </div>
                  </div>
                ))}
             </div>
           </div>

           {projects.length > 0 && (
             <div className={breakAvoid}>
               <h3 className="text-xs font-bold text-center uppercase tracking-widest text-gray-300 mb-8">Projects</h3>
               <div className="grid grid-cols-2 gap-8">
                 {projects.map(p => (
                   <div key={p.id} className="text-center break-inside-avoid">
                     <h4 className="font-bold text-sm">{p.name}</h4>
                     <p className="text-xs text-gray-500 mt-1 mb-2">{p.description}</p>
                     <p className="text-[10px] text-gray-400 uppercase">{p.technologies.join(' • ')}</p>
                   </div>
                 ))}
               </div>
             </div>
           )}

           <div className={`${breakAvoid} text-center pt-8 border-t border-gray-100`}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-300 mb-4">Skills</h3>
              <p className="text-sm text-gray-600 font-light leading-loose">
                {skills.map(s => s.name).join('  /  ')}
              </p>
           </div>
        </div>
      </div>
    );
  }

  // --- DEFAULT: CLASSIC ---
  return (
    <div className="w-full h-full bg-white p-12 font-serif text-gray-900">
      <div className="border-b-2 border-gray-900 pb-4 mb-6">
        <h1 className="text-4xl font-bold mb-2 uppercase text-center">{personal.fullName}</h1>
        <div className="flex justify-center gap-4 text-sm italic">
          <span>{personal.location}</span> &bull; <span>{personal.email}</span> &bull; <span>{personal.phone}</span>
        </div>
      </div>

      <div className="space-y-6">
        <section className={breakAvoid}>
          <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-300 mb-3 pb-1">Profile</h2>
          <p className="text-sm leading-relaxed">{personal.summary}</p>
        </section>

        <section>
          <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-300 mb-4 pb-1">Experience</h2>
          {experience.map(exp => (
            <div key={exp.id} className="mb-5 break-inside-avoid">
              <div className="flex justify-between font-bold text-sm">
                <span>{exp.company}</span>
                <span>{exp.startDate} - {exp.endDate}</span>
              </div>
              <div className="flex justify-between text-sm italic mb-2 text-gray-700">
                <span>{exp.title}</span>
                <span>{exp.location}</span>
              </div>
              <ul className="list-disc ml-5 text-sm space-y-1">
                {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </section>

        {projects.length > 0 && (
          <section className={breakAvoid}>
            <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-300 mb-4 pb-1">Projects</h2>
            {projects.map(p => (
              <div key={p.id} className="mb-4 break-inside-avoid">
                 <div className="flex items-baseline gap-2">
                   <h3 className="font-bold text-sm">{p.name}</h3>
                   {p.link && <span className="text-xs text-gray-500 italic">({p.link})</span>}
                 </div>
                 <p className="text-sm text-gray-700 mb-1">{p.description}</p>
                 <p className="text-xs text-gray-500">Tools: {p.technologies.join(', ')}</p>
              </div>
            ))}
          </section>
        )}

        <section className={breakAvoid}>
          <h2 className="text-sm font-bold uppercase tracking-widest border-b border-gray-300 mb-3 pb-1">Skills</h2>
          <div className="text-sm">
            {skills.map(s => s.name).join(', ')}
          </div>
        </section>
      </div>
    </div>
  );
}
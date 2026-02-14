import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Download,
  Plus,
  X,
  Sparkles,
  Loader2,
  AlertCircle,
  MapPin,
  Link as LinkIcon,
  Palette,
  FileText
} from 'lucide-react';
import { useResume } from '../context/ResumeContext';
import TemplatePreview from './TemplatePreview';
import html2pdf from 'html2pdf.js';

/* =========================================================
   CONSTANTS & TYPES
   ========================================================= */

type Step = 'personal' | 'skills' | 'experience' | 'projects' | 'template';

const SKILL_CATEGORIES = [
  'Core Skills', 'Technical Skills', 'Tools & Technologies', 
  'Domain Knowledge', 'Communication', 'Management & Leadership', 
  'Analytical & Problem Solving', 'Creative Skills', 'Languages', 
  'Soft Skills', 'Other'
];

const TEMPLATES = [
  { id: 'classic', label: 'Classic', desc: 'ATS-Friendly & Clean' },
  { id: 'minimalistic', label: 'Minimalistic', desc: 'Simple & Elegant' },
  { id: 'modern', label: 'Modern', desc: 'Bold & Stylized' },
  { id: 'professional', label: 'Professional', desc: 'Corporate (Blue Accent)' },
  { id: 'personal', label: 'Personal', desc: 'Creative (Custom Color)' }
] as const;

export default function ResumeCreator() {

  /* -------------------------------------------------------
     STATE
     ------------------------------------------------------- */
  const [currentStep, setCurrentStep] = useState<Step>('personal');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [accentColor, setAccentColor] = useState('#fce7f3'); // Default pink
  
  // Pagination State for Preview
  const [previewPage, setPreviewPage] = useState(1);

  const {
    resumeData, updatePersonal, addSkill, removeSkill, 
    addExperience, removeExperience, addProject, removeProject, 
    setTemplate, setResumeData 
  } = useResume();

  /* -------------------------------------------------------
     INPUT STATES
     ------------------------------------------------------- */
  const [skillInput, setSkillInput] = useState({ name: '', category: 'Technical Skills', customCategory: '' });
  const [expInput, setExpInput] = useState({
    title: '', company: '', location: '', startDate: '', endDate: '', bullet: ''
  });
  const [projInput, setProjInput] = useState({ name: '', description: '', tech: '', link: '' });

  const steps: Step[] = ['personal', 'skills', 'experience', 'projects', 'template'];
  const stepIndex = steps.indexOf(currentStep);

  /* =========================================================
     HELPERS
     ========================================================= */

  useEffect(() => {
    // Load Puter AI if needed
    if (!document.querySelector('script[src="https://js.puter.com/v2/"]')) {
      const script = document.createElement('script');
      script.src = 'https://js.puter.com/v2/';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const validate = (fields: Record<string, string>) => {
    const newErrors: Record<string, string> = {};
    const today = new Date().toISOString().slice(0, 7);

    Object.keys(fields).forEach(key => {
      if (key !== 'endDate' && key !== 'link' && !fields[key]?.trim()) {
        newErrors[key] = 'Required';
      }
      if (key === 'startDate' && fields[key] && fields[key] > today) {
        newErrors[key] = 'Cannot be in future';
      }
      if (key === 'endDate' && fields[key]) {
        if (fields[key] > today) newErrors[key] = 'Cannot be in future';
        if (fields['startDate'] && fields[key] < fields['startDate']) newErrors[key] = 'End date cannot be before start';
      }
    });

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const ErrorLabel = ({ name }: { name: string }) =>
    formErrors[name] ? <span className="text-[10px] text-red-500 font-bold ml-2 uppercase">{formErrors[name]}</span> : null;

  /* =========================================================
     HANDLERS
     ========================================================= */

  const handlePageChange = (direction: 'next' | 'prev') => {
    if (direction === 'next') setPreviewPage(prev => prev + 1);
    else if (previewPage > 1) setPreviewPage(prev => prev - 1);
  };

  const handleDownloadPDF = () => {
    // We use the HIDDEN, full-scale "export stage" element, NOT the scaled preview
    const element = document.getElementById('resume-export-stage');
    if (!element) return;

    const opt = {
      margin: 0, // No margin, let CSS handle it
      filename: `${resumeData.personal.fullName.replace(/\s+/g, '_')}_Resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true }, 
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] } // Respects CSS page breaks
    };

    html2pdf().set(opt).from(element).save();
  };

  const handleEnhanceWithAI = async () => {
    setIsEnhancing(true);
    const prompt = `Review this resume JSON. Fix grammar, make summary professional, use strong action verbs for experience. Return ONLY valid JSON matching the structure. Input: ${JSON.stringify(resumeData)}`;
    
    try {
      const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
      const text = await response.text();
      const cleanJson = text.replace(/```json|```/g, '').trim();
      const enhancedData = JSON.parse(cleanJson);
      
      if (setResumeData) setResumeData(enhancedData);
      else if (enhancedData.personal) updatePersonal(enhancedData.personal);
      
      alert('Resume enhanced successfully!');
    } catch (e) {
      alert('AI service busy. Please try again.');
    } finally {
      setIsEnhancing(false);
    }
  };

  /* =========================================================
     ADD/REMOVE LOGIC
     ========================================================= */

  const addNewExperience = () => {
    if (validate({ title: expInput.title, company: expInput.company, location: expInput.location, startDate: expInput.startDate })) {
      addExperience({
        id: Date.now().toString(),
        ...expInput,
        endDate: expInput.endDate || 'Present',
        bullets: expInput.bullet ? [expInput.bullet] : []
      });
      setExpInput({ title: '', company: '', location: '', startDate: '', endDate: '', bullet: '' });
      setFormErrors({});
    }
  };

  const addNewProject = () => {
    if (validate({ name: projInput.name })) {
      addProject({
        id: Date.now().toString(),
        ...projInput,
        technologies: projInput.tech.split(',').map(t => t.trim()).filter(Boolean)
      });
      setProjInput({ name: '', description: '', tech: '', link: '' });
      setFormErrors({});
    }
  };

  const addNewSkill = () => {
    const category = skillInput.category === 'Other' ? skillInput.customCategory : skillInput.category;
    if (validate({ name: skillInput.name, category })) {
      addSkill({ id: Date.now().toString(), name: skillInput.name, category });
      setSkillInput({ ...skillInput, name: '', customCategory: '' });
      setFormErrors({});
    }
  };

  /* =========================================================
     RENDER
     ========================================================= */

  return (
    <div className="flex gap-6 h-full relative font-sans text-sm">
      
      {/* --- LEFT EDITOR COLUMN --- */}
      <div className="flex-1 flex flex-col z-10 h-full overflow-hidden">
        <div className="bg-white border border-[#E5E5E5] rounded-sm p-6 mb-4 h-full flex flex-col">
          
          {/* Progress Tabs */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto shrink-0 pb-2">
            {steps.map((step, idx) => (
              <button
                key={step}
                onClick={() => setCurrentStep(step)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border transition-all whitespace-nowrap ${
                  currentStep === step ? 'bg-black text-white border-black' : 'bg-white border-[#E5E5E5] text-gray-500 hover:bg-gray-50'
                }`}
              >
                {step}
              </button>
            ))}
          </div>

          {/* Scrollable Form Area */}
          <div className="flex-1 overflow-y-auto pr-2 space-y-6">
            
            {/* 1. PERSONAL */}
            {currentStep === 'personal' && (
              <div className="space-y-4 animate-in fade-in">
                <h2 className="text-xl font-bold">Personal Details</h2>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">Full Name <ErrorLabel name="fullName"/></label>
                    <input className="w-full p-2 border border-gray-300 rounded-sm" value={resumeData.personal.fullName} onChange={e => updatePersonal({fullName: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Email" className="p-2 border border-gray-300 rounded-sm" value={resumeData.personal.email} onChange={e => updatePersonal({email: e.target.value})} />
                    <input placeholder="Phone" className="p-2 border border-gray-300 rounded-sm" value={resumeData.personal.phone} onChange={e => updatePersonal({phone: e.target.value})} />
                  </div>
                  <input placeholder="Location (City, Country)" className="w-full p-2 border border-gray-300 rounded-sm" value={resumeData.personal.location} onChange={e => updatePersonal({location: e.target.value})} />
                  <textarea placeholder="Professional Summary" rows={4} className="w-full p-2 border border-gray-300 rounded-sm" value={resumeData.personal.summary} onChange={e => updatePersonal({summary: e.target.value})} />
                </div>
              </div>
            )}

            {/* 2. SKILLS */}
            {currentStep === 'skills' && (
              <div className="space-y-4 animate-in fade-in">
                <h2 className="text-xl font-bold">Skills</h2>
                <div className="bg-gray-50 p-4 border rounded-sm space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Skill Name (e.g. React)" className="p-2 border" value={skillInput.name} onChange={e => setSkillInput({...skillInput, name: e.target.value})} />
                    <select className="p-2 border bg-white" value={skillInput.category} onChange={e => setSkillInput({...skillInput, category: e.target.value})}>
                      {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  {skillInput.category === 'Other' && (
                    <input placeholder="Custom Category Name" className="w-full p-2 border" value={skillInput.customCategory} onChange={e => setSkillInput({...skillInput, customCategory: e.target.value})} />
                  )}
                  <button onClick={addNewSkill} className="w-full py-2 bg-black text-white font-bold text-xs uppercase tracking-widest hover:bg-gray-800">Add Skill</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resumeData.skills.map(s => (
                    <span key={s.id} className="px-2 py-1 bg-white border text-xs flex items-center gap-2 rounded-sm">
                      {s.name} <button onClick={() => removeSkill(s.id)}><X size={12} className="text-red-500"/></button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 3. EXPERIENCE */}
            {currentStep === 'experience' && (
              <div className="space-y-4 animate-in fade-in">
                <h2 className="text-xl font-bold">Experience</h2>
                <div className="bg-gray-50 p-4 border rounded-sm flex flex-col gap-3">
                  <input placeholder="Job Title" className="p-2 border" value={expInput.title} onChange={e => setExpInput({...expInput, title: e.target.value})} />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Company" className="p-2 border" value={expInput.company} onChange={e => setExpInput({...expInput, company: e.target.value})} />
                    <input placeholder="Location" className="p-2 border" value={expInput.location} onChange={e => setExpInput({...expInput, location: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-500">Start <ErrorLabel name="startDate"/></label>
                      <input type="month" className="w-full p-2 border bg-white" value={expInput.startDate} onChange={e => setExpInput({...expInput, startDate: e.target.value})} />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-gray-500">End</label>
                      <input type="month" className="w-full p-2 border bg-white" value={expInput.endDate} onChange={e => setExpInput({...expInput, endDate: e.target.value})} />
                    </div>
                  </div>
                  <input placeholder="Key Achievement (Bullet point)" className="w-full p-2 border" value={expInput.bullet} onChange={e => setExpInput({...expInput, bullet: e.target.value})} />
                  <button onClick={addNewExperience} className="w-full py-2 bg-black text-white font-bold text-xs uppercase tracking-widest hover:bg-gray-800">Add Experience</button>
                </div>
                <div className="space-y-2">
                  {resumeData.experience.map(exp => (
                    <div key={exp.id} className="p-3 border bg-white rounded-sm flex justify-between items-start group">
                      <div>
                        <p className="font-bold">{exp.title}</p>
                        <p className="text-xs text-gray-500">{exp.company} | {exp.startDate} - {exp.endDate}</p>
                      </div>
                      <button onClick={() => removeExperience(exp.id)} className="text-red-500 opacity-0 group-hover:opacity-100"><X size={16}/></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. PROJECTS */}
            {currentStep === 'projects' && (
              <div className="space-y-4 animate-in fade-in">
                <h2 className="text-xl font-bold">Projects</h2>
                <div className="bg-gray-50 p-4 border rounded-sm space-y-3">
                  <input placeholder="Project Name" className="w-full p-2 border" value={projInput.name} onChange={e => setProjInput({...projInput, name: e.target.value})} />
                  <div className="relative">
                    <LinkIcon size={14} className="absolute left-3 top-3 text-gray-400" />
                    <input placeholder="Link (Optional)" className="w-full pl-9 p-2 border" value={projInput.link} onChange={e => setProjInput({...projInput, link: e.target.value})} />
                  </div>
                  <textarea placeholder="Description" rows={2} className="w-full p-2 border resize-none" value={projInput.description} onChange={e => setProjInput({...projInput, description: e.target.value})} />
                  <input placeholder="Tech Stack (comma separated)" className="w-full p-2 border" value={projInput.tech} onChange={e => setProjInput({...projInput, tech: e.target.value})} />
                  <button onClick={addNewProject} className="w-full py-2 bg-black text-white font-bold text-xs uppercase tracking-widest hover:bg-gray-800">Add Project</button>
                </div>
                <div className="space-y-2">
                  {resumeData.projects.map(p => (
                    <div key={p.id} className="p-3 border bg-white rounded-sm flex justify-between items-center group">
                      <span className="font-medium">{p.name}</span>
                      <button onClick={() => removeProject(p.id)} className="text-red-500 opacity-0 group-hover:opacity-100"><X size={16}/></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. TEMPLATE */}
            {currentStep === 'template' && (
              <div className="space-y-6 animate-in fade-in pb-10">
                <h2 className="text-xl font-bold">Finalize & Export</h2>
                
                {/* AI Button */}
                <div className="bg-purple-50 border border-purple-200 p-4 rounded-sm flex items-center justify-between">
                  <div>
                    <h3 className="text-purple-900 font-bold flex items-center gap-2"><Sparkles size={16}/> AI Enhancement</h3>
                    <p className="text-xs text-purple-700">Improve grammar and professional tone.</p>
                  </div>
                  <button onClick={handleEnhanceWithAI} disabled={isEnhancing} className="px-4 py-2 bg-purple-600 text-white rounded-sm text-xs font-bold hover:bg-purple-700 disabled:opacity-50">
                    {isEnhancing ? <Loader2 className="animate-spin" size={14}/> : 'Enhance Now'}
                  </button>
                </div>

                {/* Template Grid */}
                <div className="grid grid-cols-1 gap-2">
                  <p className="text-xs font-bold uppercase text-gray-400">Select Style</p>
                  <div className="grid grid-cols-2 gap-3">
                    {TEMPLATES.map(t => (
                      <button key={t.id} onClick={() => setTemplate(t.id)} className={`p-3 text-left border rounded-sm transition-all ${resumeData.template === t.id ? 'border-black bg-gray-50 ring-1 ring-black' : 'border-gray-200 hover:border-gray-400'}`}>
                        <p className="font-bold text-sm">{t.label}</p>
                        <p className="text-[10px] text-gray-500">{t.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Picker (Personal Only) */}
                {resumeData.template === 'personal' && (
                  <div className="p-4 bg-gray-50 border rounded-sm flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Palette size={18} className="text-gray-600"/>
                      <div>
                        <p className="font-bold text-sm">Theme Color</p>
                        <p className="text-xs text-gray-500">Customize the background hue.</p>
                      </div>
                    </div>
                    <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="w-10 h-10 border rounded-sm cursor-pointer" />
                  </div>
                )}

                <button onClick={handleDownloadPDF} className="w-full py-4 bg-black text-white font-bold text-sm uppercase tracking-widest rounded-sm hover:bg-gray-800 transition-all flex items-center justify-center gap-2">
                  <Download size={18}/> Download PDF
                </button>
              </div>
            )}
          </div>

          {/* Navigation Footer */}
          <div className="pt-4 border-t mt-auto flex justify-between">
            <button onClick={() => { if(stepIndex > 0) setCurrentStep(steps[stepIndex - 1]); }} disabled={stepIndex === 0} className="px-4 py-2 border rounded-sm disabled:opacity-30 hover:bg-gray-50 flex items-center gap-2">
              <ChevronLeft size={16}/> Back
            </button>
            {currentStep !== 'template' && (
              <button onClick={() => { if(stepIndex < steps.length - 1) setCurrentStep(steps[stepIndex + 1]); }} className="px-4 py-2 bg-black text-white rounded-sm hover:bg-gray-800 flex items-center gap-2">
                Next <ChevronRight size={16}/>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* --- RIGHT PREVIEW COLUMN --- */}
      <div className="w-[500px] hidden xl:block bg-gray-100 p-8 h-full flex flex-col justify-center items-center relative">
        <div className="absolute top-4 left-4 text-xs font-bold uppercase text-gray-400">Live Preview</div>
        
        {/* Pagination Controls */}
        <div className="absolute top-4 right-4 flex items-center gap-2 bg-white p-1 rounded-md shadow-sm border border-gray-200 z-50">
          <button onClick={() => handlePageChange('prev')} disabled={previewPage === 1} className="p-1 hover:bg-gray-100 disabled:opacity-30 rounded"><ChevronLeft size={16}/></button>
          <span className="text-xs font-mono font-bold w-12 text-center">Pg {previewPage}</span>
          <button onClick={() => handlePageChange('next')} className="p-1 hover:bg-gray-100 rounded"><ChevronRight size={16}/></button>
        </div>

        {/* Scaled Preview Window (A4 Aspect Ratio) */}
        <div className="relative shadow-2xl border border-gray-200 bg-white overflow-hidden rounded-sm" style={{ width: '400px', height: '565px' }}>
          {/* We scale content down to fit 400px width. A4 is ~794px width at 96dpi. 
             Scale = 400 / 794 ≈ 0.5 
             We simulate pages by translating Y based on page index.
             One A4 page height ≈ 1123px.
          */}
          <div 
            className="origin-top-left transition-transform duration-300 ease-in-out" 
            style={{ 
              width: '794px', // Standard A4 Width in px (96dpi)
              minHeight: '1123px', // Standard A4 Height
              transform: `scale(0.503) translateY(-${(previewPage - 1) * 1123}px)` 
            }}
          >
            <TemplatePreview data={{...resumeData, accentColor}} template={resumeData.template} />
          </div>
        </div>
      </div>

      {/* --- HIDDEN EXPORT STAGE (Strict A4 Size for PDF) --- */}
      <div className="absolute top-0 left-0 -z-50 opacity-0 pointer-events-none" style={{ width: '210mm', minHeight: '297mm' }}>
        <div id="resume-export-stage">
           <TemplatePreview data={{...resumeData, accentColor}} template={resumeData.template} />
        </div>
      </div>

    </div>
  );
}
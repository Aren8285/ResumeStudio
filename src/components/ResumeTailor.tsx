import { useState, useEffect, useRef } from 'react';
import { Upload, FileText, Download, Edit2, Check, Sparkles, AlertCircle, RefreshCw, Wand2 } from 'lucide-react';
import { parseFile } from '../utils/fileParser';
import { useResume } from '../context/ResumeContext';
import html2pdf from 'html2pdf.js';

// Define window interface for Puter
declare global {
  interface Window {
    puter?: {
      ai: {
        chat: (prompt: string) => Promise<{ message: { content: string } }>;
      };
    };
  }
}

export default function ResumeTailor() {
  const [resumeText, setResumeText] = useState('');
  const [role, setRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tailoredOutput, setTailoredOutput] = useState('');
  const [matchedKeywords, setMatchedKeywords] = useState<string[]>([]);
  const [missingKeywords, setMissingKeywords] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { loadResumeFromText } = useResume();
  const outputRef = useRef<HTMLTextAreaElement>(null);

  // 1. Load the Puter.js script dynamically
  useEffect(() => {
    if (!document.querySelector('script[src="https://js.puter.com/v2/"]')) {
      const script = document.createElement('script');
      script.src = "https://js.puter.com/v2/";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const text = await parseFile(file);
        setResumeText(text);
        loadResumeFromText(text);
      } catch (error) {
        console.error('Error parsing file:', error);
      }
    }
  };

  const extractKeywords = (text: string) => {
    if (!text) return [];
    const stopWords = new Set(['with','and','from','that','this','will','have','for','the','are','experience','skills','work','seeking','responsible','knowledge']);
    const words = text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !stopWords.has(w));
    const freq: Record<string, number> = {};
    words.forEach(w => freq[w] = (freq[w] || 0) + 1);
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).map(([w]) => w).slice(0, 12);
  };

  // --- KEYLESS AI ENGINE 1: Puter.js (Primary) ---
  const generateWithPuter = async (prompt: string) => {
    try {
      if (!window.puter) {
        throw new Error("Puter.js not loaded yet");
      }
      const response = await window.puter.ai.chat(prompt);
      return response?.message?.content || null;
    } catch (error) {
      console.warn("Puter AI failed, trying fallback:", error);
      return null;
    }
  };

  // --- KEYLESS AI ENGINE 2: Pollinations Legacy (Fallback) ---
  const generateWithPollinations = async (prompt: string) => {
    try {
      const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`, {
        method: 'GET',
      });
      if (!response.ok) throw new Error('Pollinations Error');
      return await response.text();
    } catch (error) {
      console.error("Pollinations failed:", error);
      return null;
    }
  };

  const handleTailor = async () => {
    if (!resumeText || !role.trim()) return;
    setIsLoading(true);

    // Keyword Analysis
    const jobText = `${role} ${jobDescription}`;
    const jobKeywords = extractKeywords(jobText);
    const resumeKeywords = extractKeywords(resumeText);
    setMatchedKeywords(jobKeywords.filter(k => resumeKeywords.includes(k)));
    setMissingKeywords(jobKeywords.filter(k => !resumeKeywords.includes(k)));

    const prompt = `
      Act as an expert resume writer. Rewrite the following resume to target the role of "${role}".
      
      Guidelines:
      1. Rewrite the "Professional Summary" to be impactful and role-specific.
      2. Rewrite the "Skills" section to prioritize keywords: ${missingKeywords.slice(0, 5).join(', ')}.
      3. Improve the experience bullet points to show results.
      4. Return ONLY the resume text. No "Here is your resume" or markdown blocks.
      
      Resume:
      ${resumeText}
      
      Job Description:
      ${jobDescription || 'Not provided'}
    `;

    // Try Puter first, then Pollinations
    let result = await generateWithPuter(prompt);

    if (!result) {
      result = await generateWithPollinations(prompt);
    }

    if (result) {
      setTailoredOutput(result.trim());
    } else {
      alert("AI services are currently busy. Please try again in a moment.");
    }
    
    setIsLoading(false);
  };

  const handleExport = () => {
    const content = outputRef.current ? outputRef.current.value : tailoredOutput;
    const element = document.createElement('div');
    element.innerHTML = `<pre style="font-family: sans-serif; white-space: pre-wrap; font-size: 12px;">${content}</pre>`;
    document.body.appendChild(element);

    html2pdf()
      .set({ margin: 0.5, filename: `tailored-resume.pdf`, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } })
      .from(element).save().then(() => document.body.removeChild(element));
  };

  return (
    <div className="h-full">
      <div className="bg-white border border-[#E5E5E5] rounded-sm p-6 mb-4">
        <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <Wand2 className="text-purple-600" size={20} />
          AI Resume Tailor
        </h2>
        <p className="text-sm text-gray-600">Smartly rewrite your resume to match job descriptions.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Input Column */}
        <div className="space-y-4">
          <div className="bg-white border border-[#E5E5E5] rounded-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2"><FileText size={18} /> Your Resume</h3>
              <label className="px-3 py-1.5 border border-[#E5E5E5] rounded-sm hover:bg-[#F5F5F5] cursor-pointer text-sm flex items-center gap-2">
                <Upload size={14} /> Upload
                <input type="file" onChange={handleFileUpload} accept=".txt,.doc,.docx,.pdf" className="hidden" />
              </label>
            </div>
            <textarea value={resumeText} onChange={(e) => setResumeText(e.target.value)} placeholder="Paste your resume text here..." className="w-full h-64 px-3 py-2 border border-[#E5E5E5] rounded-sm focus:outline-none focus:border-black resize-none text-sm" />
          </div>

          <div className="bg-white border border-[#E5E5E5] rounded-sm p-6">
            <h3 className="font-semibold mb-3">Target Role *</h3>
            <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Senior Product Designer" className="w-full mb-4 px-3 py-2 border border-[#E5E5E5] rounded-sm focus:outline-none focus:border-black text-sm" />
            <h3 className="font-semibold mb-2">Job Description</h3>
            <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the job description here..." className="w-full h-40 px-3 py-2 border border-[#E5E5E5] rounded-sm focus:outline-none focus:border-black resize-none text-sm" />
          </div>
        </div>

        {/* Output Column */}
        <div className="flex flex-col h-full">
          <div className="bg-white border border-[#E5E5E5] rounded-sm p-4 mb-4">
            <button onClick={handleTailor} disabled={!resumeText || !role || isLoading} className="w-full px-6 py-2.5 bg-black text-white rounded-sm hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2 font-medium">
              {isLoading ? 'Rewriting with AI...' : <><Sparkles size={16} /> Auto-Tailor Resume</>}
            </button>
          </div>

          <div className="bg-white border border-[#E5E5E5] rounded-sm p-6 flex-grow flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Tailored Output</h3>
              {tailoredOutput && (
                <div className="flex gap-2">
                  <button onClick={() => { setTailoredOutput(resumeText); setIsEditing(false); }} className="px-3 py-1.5 border border-[#E5E5E5] rounded-sm hover:bg-[#F5F5F5] flex items-center gap-2 text-sm text-gray-600" title="Reset"><RefreshCw size={14} /></button>
                  <button onClick={() => setIsEditing(!isEditing)} className={`px-3 py-1.5 border rounded-sm text-sm flex items-center gap-2 ${isEditing ? 'bg-black text-white border-black' : 'border-[#E5E5E5] hover:bg-[#F5F5F5]'}`}>{isEditing ? <Check size={14} /> : <Edit2 size={14} />} {isEditing ? 'Done' : 'Edit'}</button>
                  <button onClick={handleExport} className="px-3 py-1.5 border border-[#E5E5E5] rounded-sm hover:bg-[#F5F5F5] flex items-center gap-2 text-sm"><Download size={14} /> Export</button>
                </div>
              )}
            </div>

            {tailoredOutput && missingKeywords.length > 0 && (
              <div className="mb-4 p-3 bg-orange-50 border border-orange-100 rounded-sm">
                <div className="flex items-center gap-2 mb-2 text-orange-800"><AlertCircle size={16} /><h4 className="text-sm font-semibold">Optimization Found</h4></div>
                <div className="flex flex-wrap gap-2">{missingKeywords.slice(0, 5).map((k, i) => (<span key={i} className="px-2 py-1 bg-white border border-orange-200 text-orange-800 rounded-sm text-xs">{k}</span>))}</div>
              </div>
            )}

            {tailoredOutput ? (
              <textarea ref={outputRef} value={tailoredOutput} onChange={(e) => setTailoredOutput(e.target.value)} readOnly={!isEditing} className={`w-full flex-grow resize-none text-sm font-mono leading-relaxed p-4 rounded-sm outline-none transition-colors ${isEditing ? 'bg-white border border-blue-500 shadow-sm' : 'bg-[#F9F9F9] border border-transparent'}`} />
            ) : (
              <div className="flex-grow flex items-center justify-center text-gray-400 text-sm italic bg-[#F9F9F9] rounded-sm h-64">Tailored resume will appear here...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
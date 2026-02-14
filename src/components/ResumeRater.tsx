import { useState, useEffect } from 'react';
import { Upload, TrendingUp, Sparkles, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { parseFile } from '../utils/fileParser';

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

interface AIAnalysisResult {
  summary: string;
  feedback: {
    formatting: string[];
    keywords: string[];
    impact: string[];
  };
  interviewQuestions: string[];
}

interface ScoreResult {
  score: number;
  breakdown: {
    keywords: number;
    formatting: number;
    sections: number;
  };
}

export default function ResumeRater() {
  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [scoreResult, setScoreResult] = useState<ScoreResult | null>(null);

  // Load Puter.js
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
      } catch (error) {
        console.error('Error parsing file:', error);
      }
    }
  };

  // --- DETERMINISTIC SCORING ALGORITHM (Math-based, Consistent) ---
  const calculateDeterministicScore = (text: string, title: string): ScoreResult => {
    const lowerText = text.toLowerCase();
    let score = 0;
    
    // 1. Keyword Matching (35 points)
    // We scan for industry buzzwords relevant to the job title (or general tech words)
    const generalKeywords = ['experience', 'skills', 'project', 'team', 'led', 'developed', 'managed', 'achieved', 'analyzed', 'created'];
    const techKeywords = ['react', 'javascript', 'python', 'java', 'c++', 'aws', 'sql', 'database', 'api', 'design', 'testing', 'agile', 'scrum', 'cloud'];
    
    // If user provided a job title, we add it to the search
    const targetKeywords = title 
      ? title.toLowerCase().split(' ').filter(w => w.length > 3) 
      : [];

    const allKeywords = [...new Set([...generalKeywords, ...techKeywords, ...targetKeywords])];
    const foundKeywords = allKeywords.filter(k => lowerText.includes(k));
    const keywordRatio = Math.min(foundKeywords.length / 10, 1); // Cap at 10 matches for full points
    const keywordScore = Math.round(keywordRatio * 35);
    score += keywordScore;

    // 2. Section Completeness (35 points)
    const sections = ['summary', 'experience', 'education', 'skills', 'projects'];
    let sectionScore = 0;
    sections.forEach(sec => {
      if (lowerText.includes(sec)) sectionScore += 7;
    });
    score += sectionScore;

    // 3. Formatting & Length (30 points)
    let formatScore = 0;
    if (text.length > 500 && text.length < 5000) formatScore += 10; // Good length
    if (text.includes('@')) formatScore += 10; // Contact info check
    if ((text.match(/[0-9]{4}/g) || []).length >= 2) formatScore += 10; // Dates check
    score += formatScore;

    return {
      score: Math.min(100, Math.max(10, score)), // Ensure 10-100 range
      breakdown: {
        keywords: keywordScore,
        sections: sectionScore,
        formatting: formatScore
      }
    };
  };

  // --- AI ENGINE (Review & Questions) ---
  const generateWithAI = async (prompt: string) => {
    try {
      if (window.puter) {
        const response = await window.puter.ai.chat(prompt);
        return response?.message?.content || null;
      }
      throw new Error('Puter not ready');
    } catch (e) {
      try {
        const response = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
        return await response.text();
      } catch (err) {
        console.error("AI Error:", err);
        return null;
      }
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText) return;
    setIsAnalyzing(true);
    setAiResult(null);
    setScoreResult(null);

    // 1. Run Math-based Scoring immediately (Instant & Consistent)
    const mathScore = calculateDeterministicScore(resumeText, jobTitle);
    setScoreResult(mathScore);

    // 2. Run AI for subjective feedback
    const prompt = `
      You are an expert Technical Recruiter. 
      Analyze the following resume for the role of "${jobTitle || 'General Professional'}".
      
      Resume Content:
      "${resumeText.slice(0, 3000)}"

      Task:
      1. Provide a short 1-sentence summary of the candidate's strength.
      2. Provide 3 specific bullet points of feedback for Formatting, Keywords, and Impact.
      3. Generate 5 custom interview questions based on their specific projects/skills.
      
      Return ONLY valid JSON in this exact format:
      {
        "summary": "Short 1-sentence overall impression",
        "feedback": {
          "formatting": ["tip 1", "tip 2", "tip 3"],
          "keywords": ["tip 1", "tip 2", "tip 3"],
          "impact": ["tip 1", "tip 2", "tip 3"]
        },
        "interviewQuestions": ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"]
      }
    `;

    const aiResponse = await generateWithAI(prompt);

    if (aiResponse) {
      try {
        const cleanJson = aiResponse.replace(/```json|```/g, '').trim();
        const data: AIAnalysisResult = JSON.parse(cleanJson);
        setAiResult(data);
      } catch (error) {
        console.error("JSON Parse Error:", error);
      }
    }
    setIsAnalyzing(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  return (
    <div className="h-full">
      <div className="bg-white border border-[#E5E5E5] rounded-sm p-6 mb-4">
        <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <TrendingUp className="text-blue-600" size={20} />
          AI Resume Rater
        </h2>
        <p className="text-sm text-gray-600">Get an instant ATS score and AI-powered interview prep.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Input */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-[#E5E5E5] rounded-sm p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">1. Upload Resume</label>
                <div className="flex gap-2 mb-3">
                  <label className="w-full px-4 py-3 border border-dashed border-gray-300 rounded-sm hover:bg-[#F5F5F5] cursor-pointer text-sm flex flex-col items-center justify-center gap-2 text-gray-500 transition-colors">
                    <Upload size={20} />
                    <span>Click to Upload File</span>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      accept=".txt,.doc,.docx,.pdf"
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="relative">
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Or paste text here..."
                    className="w-full h-40 px-3 py-2 border border-[#E5E5E5] rounded-sm focus:outline-none focus:border-black resize-none text-sm"
                  />
                  {resumeText && (
                    <div className="absolute bottom-2 right-2 text-xs text-green-600 flex items-center gap-1 bg-white px-2 py-1 rounded shadow-sm">
                      <CheckCircle2 size={12} /> Loaded
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">2. Target Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className="w-full px-3 py-2 border border-[#E5E5E5] rounded-sm focus:outline-none focus:border-black text-sm"
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={!resumeText || isAnalyzing}
                className="w-full px-6 py-3 bg-black text-white rounded-sm hover:bg-gray-800 disabled:opacity-50 font-medium flex items-center justify-center gap-2 transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} /> Rate & Interview Me
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-2 space-y-4">
          {!scoreResult && !isAnalyzing && (
            <div className="bg-white border border-[#E5E5E5] rounded-sm p-12 text-center text-gray-400 flex flex-col items-center justify-center h-full min-h-[400px]">
              <TrendingUp size={48} className="mb-4 opacity-20" />
              <p>Upload a resume and set a job title to generate your report.</p>
            </div>
          )}

          {scoreResult && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Score Card (MATH BASED - STABLE) */}
              <div className="bg-white border border-[#E5E5E5] rounded-sm p-6 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"></div>
                <div className="mb-2">
                  <span className="text-xs text-gray-500 uppercase tracking-widest font-semibold">ATS Compatibility Score</span>
                </div>
                <div className={`text-6xl font-bold mb-2 ${getScoreColor(scoreResult.score)}`}>
                  {scoreResult.score}
                </div>
                <div className="text-lg font-medium text-gray-700">{getScoreLabel(scoreResult.score)}</div>
                
                {/* AI Summary or Loading State */}
                {aiResult ? (
                   <p className="text-sm text-gray-500 mt-2 max-w-lg mx-auto italic">"{aiResult.summary}"</p>
                ) : (
                   <p className="text-sm text-gray-400 mt-2 flex items-center justify-center gap-2">
                     <Loader2 size={12} className="animate-spin" /> Generative insights loading...
                   </p>
                )}
              </div>

              {/* Feedback Grid (AI BASED) */}
              {aiResult && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border border-[#E5E5E5] rounded-sm p-5">
                    <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span> Formatting
                    </h3>
                    <ul className="space-y-2">
                      {aiResult.feedback.formatting.map((item, idx) => (
                        <li key={idx} className="text-xs text-gray-600 leading-relaxed">• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white border border-[#E5E5E5] rounded-sm p-5">
                    <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-purple-500"></span> Keywords
                    </h3>
                    <ul className="space-y-2">
                      {aiResult.feedback.keywords.map((item, idx) => (
                        <li key={idx} className="text-xs text-gray-600 leading-relaxed">• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white border border-[#E5E5E5] rounded-sm p-5">
                    <h3 className="font-semibold mb-3 text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-orange-500"></span> Impact
                    </h3>
                    <ul className="space-y-2">
                      {aiResult.feedback.impact.map((item, idx) => (
                        <li key={idx} className="text-xs text-gray-600 leading-relaxed">• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Interview Questions (AI BASED) */}
              {aiResult && (
                <div className="bg-white border border-[#E5E5E5] rounded-sm p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 bg-black text-white rounded-full">
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">AI Interviewer</h3>
                      <p className="text-xs text-gray-500">Questions tailored to your resume & role</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {aiResult.interviewQuestions.map((question, idx) => (
                      <div key={idx} className="p-4 bg-[#FAFAFA] border border-gray-100 rounded-sm hover:border-gray-300 transition-colors group">
                        <div className="flex gap-3">
                          <span className="font-mono text-sm text-gray-400 group-hover:text-black transition-colors">0{idx + 1}</span>
                          <p className="text-sm text-gray-800 font-medium">{question}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
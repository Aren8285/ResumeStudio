export interface ATSFeedback {
  formatting: string[];
  keywords: string[];
  impact: string[];
}

export interface ATSResult {
  score: number;
  feedback: ATSFeedback;
  interviewQuestions?: string[];
}

const commonATSKeywords = [
  'leadership', 'managed', 'developed', 'implemented', 'designed',
  'increased', 'reduced', 'improved', 'collaborated', 'analyzed',
  'created', 'established', 'optimized', 'achieved', 'delivered'
];

export function calculateATSScore(resumeText: string, jobTitle?: string): ATSResult {
  const feedback: ATSFeedback = {
    formatting: [],
    keywords: [],
    impact: [],
  };

  let score = 0;

  const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(resumeText);
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(resumeText);
  const hasBullets = resumeText.includes('•') || resumeText.includes('-');
  const wordCount = resumeText.split(/\s+/).length;

  if (hasEmail) {
    score += 10;
  } else {
    feedback.formatting.push('Add an email address for contact information');
  }

  if (hasPhone) {
    score += 10;
  } else {
    feedback.formatting.push('Include a phone number');
  }

  if (hasBullets) {
    score += 15;
    feedback.formatting.push('Good use of bullet points for readability');
  } else {
    feedback.formatting.push('Use bullet points to organize experience and achievements');
  }

  if (wordCount >= 300 && wordCount <= 600) {
    score += 15;
    feedback.formatting.push('Resume length is optimal');
  } else if (wordCount < 300) {
    feedback.formatting.push('Resume may be too brief - add more details about your experience');
  } else {
    feedback.formatting.push('Resume may be too lengthy - focus on most relevant information');
  }

  const lowerText = resumeText.toLowerCase();
  const foundKeywords = commonATSKeywords.filter(kw => lowerText.includes(kw));

  score += Math.min(foundKeywords.length * 3, 30);

  if (foundKeywords.length >= 8) {
    feedback.keywords.push(`Strong use of action verbs (${foundKeywords.length} found)`);
  } else {
    feedback.keywords.push('Include more action verbs like "developed", "managed", "implemented"');
  }

  const hasNumbers = /\d+%|\d+\+|\$\d+/.test(resumeText);
  if (hasNumbers) {
    score += 10;
    feedback.impact.push('Excellent use of metrics and quantifiable achievements');
  } else {
    feedback.impact.push('Add metrics and numbers to demonstrate impact (e.g., "increased sales by 30%")');
  }

  const hasSections = /(experience|education|skills|projects)/i.test(resumeText);
  if (hasSections) {
    score += 10;
  } else {
    feedback.formatting.push('Organize resume with clear section headers');
  }

  const hasStrongVerbs = /(achieved|delivered|exceeded|generated|transformed)/i.test(resumeText);
  if (hasStrongVerbs) {
    score += 10;
    feedback.impact.push('Strong impact-oriented language detected');
  } else {
    feedback.impact.push('Use result-focused verbs to highlight accomplishments');
  }

  if (feedback.formatting.length === 0) {
    feedback.formatting.push('Formatting looks professional');
  }
  if (feedback.keywords.length === 0) {
    feedback.keywords.push('Good keyword coverage');
  }
  if (feedback.impact.length === 0) {
    feedback.impact.push('Impact statements are well-crafted');
  }

  let interviewQuestions: string[] | undefined;
  if (jobTitle) {
    interviewQuestions = generateInterviewQuestions(jobTitle, resumeText);
  }

  return {
    score: Math.min(score, 100),
    feedback,
    interviewQuestions,
  };
}

function generateInterviewQuestions(jobTitle: string, resumeText: string): string[] {
  const questions: string[] = [
    `Tell me about your experience relevant to the ${jobTitle} role.`,
    `What interests you most about this ${jobTitle} position?`,
  ];

  const lowerText = resumeText.toLowerCase();

  if (lowerText.includes('team') || lowerText.includes('collaborative')) {
    questions.push('Describe a time when you successfully worked in a team environment.');
  } else {
    questions.push('How do you approach collaboration with team members?');
  }

  if (lowerText.includes('problem') || lowerText.includes('solution')) {
    questions.push('Walk me through a complex problem you solved and your approach.');
  } else {
    questions.push('How do you approach problem-solving in your work?');
  }

  if (lowerText.includes('leadership') || lowerText.includes('managed')) {
    questions.push('Give an example of when you demonstrated leadership.');
  } else {
    questions.push('What does effective leadership mean to you?');
  }

  return questions.slice(0, 5);
}

export function highlightKeywords(text: string, jobDescription: string): { text: string; matches: string[] } {
  const jobWords = jobDescription
    .toLowerCase()
    .split(/\W+/)
    .filter(w => w.length > 3);

  const uniqueWords = Array.from(new Set(jobWords));
  const matches: string[] = [];

  uniqueWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    if (regex.test(text)) {
      matches.push(word);
    }
  });

  return { text, matches };
}

export function generateTailoredBullets(jobDescription: string): string[] {
  const bullets: string[] = [];
  const lowerJob = jobDescription.toLowerCase();

  if (lowerJob.includes('leadership') || lowerJob.includes('lead')) {
    bullets.push('Led cross-functional team initiatives to drive project success');
  }

  if (lowerJob.includes('agile') || lowerJob.includes('scrum')) {
    bullets.push('Implemented agile methodologies to improve team productivity by 25%');
  }

  if (lowerJob.includes('data') || lowerJob.includes('analytics')) {
    bullets.push('Analyzed complex datasets to derive actionable insights for stakeholders');
  }

  if (lowerJob.includes('customer') || lowerJob.includes('client')) {
    bullets.push('Managed client relationships resulting in 95% satisfaction rate');
  }

  if (lowerJob.includes('innovation') || lowerJob.includes('improve')) {
    bullets.push('Developed innovative solutions that reduced operational costs by 20%');
  }

  return bullets.slice(0, 5);
}

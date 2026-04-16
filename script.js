// AI Resume Analyzer - Complete JS Logic

// Mock premium status
let isPremium = localStorage.getItem('resumeAnalyzerPremium') === 'true';
let parsedResume = null;

// ATS keywords (mock job-agnostic + dynamic)
const atsKeywords = [
  'leadership', 'team', 'project', 'management', 'development', 'analysis', 'design',
  'python', 'javascript', 'react', 'sql', 'aws', 'docker', 'git', 'agile'
];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  updatePremiumUI();
  setupEventListeners();
  showTab('analyzer');
});

// Event listeners
function setupEventListeners() {
  const uploadSection = document.getElementById('uploadSection');
  const fileInput = document.getElementById('resumeFile');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const jobDescInput = document.getElementById('jobDesc');
  const upgradeBtn = document.getElementById('upgradeBtn');

  // Drag & drop
  uploadSection.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadSection.classList.add('dragover');
  });
  
  uploadSection.addEventListener('dragleave', () => {
    uploadSection.classList.remove('dragover');
  });
  
  uploadSection.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadSection.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length) fileInput.files = files;
  });

  uploadSection.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) {
      document.getElementById('uploadLabel').textContent = fileInput.files[0].name;
      analyzeBtn.disabled = false;
    }
  });

  analyzeBtn.addEventListener('click', () => analyzeResume(jobDescInput.value));

  upgradeBtn.addEventListener('click', upgradeToPremium);
}

// Analyze resume
async function analyzeResume(jobDesc = '') {
  const file = document.getElementById('resumeFile').files[0];
  if (!file) return showError('Please upload a resume first.');

  showLoading(true);

  try {
    parsedResume = await parseResume(file);
    const analysis = computeAnalysis(parsedResume, jobDesc);
    displayResults(analysis);
    showSuccess('Analysis complete!');
  } catch (error) {
    showError(`Analysis failed: ${error.message}`);
  } finally {
    showLoading(false);
  }
}

// Parse resume (PDF via pdf.js or text)
async function parseResume(file) {
  const text = await extractText(file);
  return {
    text: text,
    sections: extractSections(text),
    skills: extractSkills(text),
    length: text.length
  };
}

async function extractText(file) {
  if (file.type === 'application/pdf') {
    return extractPdfText(file);
  } else {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsText(file);
    });
  }
}

async function extractPdfText(file) {
  const pdfjsLib = window.pdfjsLib;
  const typedarray = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument(typedarray).promise;
  let fullText = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map(item => item.str).join(' ') + '\n';
  }
  return fullText;
}

function extractSections(text) {
  const sections = {};
  const patterns = {
    experience: /(?:experience|work|employment)[:\\-]?\\s*([\\s\\S]*?)(?=\\n(?:education|skills|certifications|$))/i,
    education: /(?:education|degree)[:\\-]?\\s*([\\s\\S]*?)(?=\\n(?:skills|$))/i,
    skills: /(?:skills|technologies)[:\\-]?\\s*([\\s\\S]*?)$/i
  };
  Object.keys(patterns).forEach(key => {
    const match = text.match(patterns[key]);
    sections[key] = match ? match[1].trim() : '';
  });
  return sections;
}

function extractSkills(text) {
  const skills = text.toLowerCase().match(/\\b(python|javascript|react|sql|aws|docker|git|agile|leadership|management)\\b/g) || [];
  return [...new Set(skills)];
}

// Compute analysis
function computeAnalysis(resume, jobDesc) {
  const keywordMatches = resume.skills.filter(skill => atsKeywords.includes(skill));
  const score = Math.round(
    (resume.sections.experience.length * 15) +
    (resume.sections.education.length * 20) +
    (keywordMatches.length * 3) +
    (resume.length > 500 && resume.length < 2000 ? 25 : 10) +
    (hasGoodFormatting(resume.text) ? 30 : 0)
  );

  const missingSkills = jobDesc ? extractMissingSkills(jobDesc, resume.skills) : [];

  return {
    atsScore: Math.min(score, 100),
    keywordMatches,
    missingSkills,
    suggestions: {
      free: getFreeSuggestions(resume),
      premium: isPremium ? getPremiumSuggestions(resume, jobDesc) : []
    },
    jobMatchScore: jobDesc ? computeJobMatch(jobDesc, resume) : 0
  };
}

function hasGoodFormatting(text) {
  return !/ {20,}/.test(text) && text.split('\n').some(line => line.trim().length > 0);
}

function extractMissingSkills(jobDesc, resumeSkills) {
  const jobSkills = jobDesc.toLowerCase().match(/\\b(python|javascript|react|sql|aws|docker|git|agile|leadership|management)\\b/g) || [];
  return jobSkills.filter(skill => !resumeSkills.includes(skill));
}

function computeJobMatch(jobDesc, resume) {
  const jobWords = new Set(jobDesc.toLowerCase().split(/\s+/));
  const resumeWords = resume.text.toLowerCase().split(/\s+/);
  let matches = 0;
  resumeWords.forEach(word => {
    if (jobWords.has(word) && atsKeywords.includes(word)) matches++;
  });
  return Math.round((matches / atsKeywords.length) * 100);
}

function getFreeSuggestions(resume) {
  const suggestions = [];
  if (!resume.sections.experience) suggestions.push('Add Work Experience section with quantifiable achievements.');
  if (resume.skills.length < 5) suggestions.push('List 5-10 relevant skills.');
  if (resume.length > 2000) suggestions.push('Shorten resume to 1-2 pages.');
  return suggestions;
}

function getPremiumSuggestions(resume, jobDesc) {
  return [
    ...getFreeSuggestions(resume),
    'Tailor bullets to job: Use action verbs like "Led", "Developed".',
    `Add missing skills: ${resume.missingSkills.join(', ')}`,
    'LinkedIn: Use 3-5 bullet points per role, max 2 lines each.',
    jobDesc ? 'Job match: Focus on ' + extractKeyPhrases(jobDesc).slice(0,3).join(', ') : ''
  ];
}

function extractKeyPhrases(text) {
  return text.match(/\\b[A-Z][a-z]+\\s+[A-Z][a-z]+\\b/g) || [];
}

// Display results
function displayResults(analysis) {
  document.getElementById('atsScore').textContent = `${analysis.atsScore}/100`;
  document.getElementById('keywordMatches').textContent = analysis.keywordMatches.join(', ') || 'None detected';
  document.getElementById('jobMatchScore').textContent = `${analysis.jobMatchScore}%`;

  const freeList = document.getElementById('freeSuggestions');
  freeList.innerHTML = analysis.suggestions.free.map(s => `<div class="suggestion-item">${s}</div>`).join('');

  const premiumList = document.getElementById('premiumSuggestions');
  if (isPremium) {
    premiumList.innerHTML = analysis.suggestions.premium.map(s => `<div class="suggestion-item premium unlocked">${s}</div>`).join('');
    premiumList.parentElement.classList.remove('premium-gate');
  } else {
    premiumList.innerHTML = '<p>Upgrade to Premium for detailed suggestions!</p>';
  }

  document.querySelector('.results-section').classList.remove('hidden');
}

// Tab switching
function showTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tabName).classList.add('active');
  event.target.classList.add('active');

  if (tabName === 'templates') loadTemplates();
  if (tabName === 'linkedin') showLinkedInTips();
}

// Load templates
function loadTemplates() {
  // Mock fetch templates
  const preview = document.getElementById('templatePreview');
  preview.textContent = JSON.stringify({
    ...JSON.parse('{"template":"Sample","sections":{"header":{"name":"John Doe"}}}'),
    skills: parsedResume ? parsedResume.skills : []
  }, null, 2);
}

// LinkedIn tips
function showLinkedInTips() {
  document.getElementById('linkedinTips').innerHTML = `
    <div class="suggestion-item">Use 3-5 bullets per experience, start with action verbs.</div>
    <div class="suggestion-item">Quantify achievements: "Increased sales 30%" not "Handled sales".</div>
    <div class="suggestion-item">Customize URL: linkedin.com/in/yourname-${parsedResume ? parsedResume.skills[0] || '' : ''}</div>
  `;
}

// Premium upgrade
function upgradeToPremium() {
  isPremium = true;
  localStorage.setItem('resumeAnalyzerPremium', 'true');
  updatePremiumUI();
  showSuccess('Upgraded to Premium! Refresh analysis for full suggestions.');
}

// Update UI for premium
function updatePremiumUI() {
  document.getElementById('premiumBadge').textContent = isPremium ? 'Premium ✓' : 'Upgrade';
}

// Utility
function showLoading(show) {
  document.getElementById('loadingSpinner').classList.toggle('hidden', !show);
  document.querySelector('.results-section').classList.toggle('hidden', show);
}

function showError(msg) {
  document.getElementById('errorMsg').textContent = msg;
  document.getElementById('errorMsg').classList.remove('hidden');
  setTimeout(() => document.getElementById('errorMsg').classList.add('hidden'), 5000);
}

function showSuccess(msg) {
  document.getElementById('successMsg').textContent = msg;
  document.getElementById('successMsg').classList.remove('hidden');
  setTimeout(() => document.getElementById('successMsg').classList.add('hidden'), 5000);
}


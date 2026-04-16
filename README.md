# 🚀 AI Resume Analyzer

[![Client-side](https://img.shields.io/badge/Client-side-100%25-green)](https://github.com/) [![PDF Support](https://img.shields.io/badge/PDF%20Support-Yes-blue)](https://mozilla.github.io/pdf.js/)

## 📄 Overview
A fully client-side web application that analyzes resumes (PDF/TXT) for ATS compatibility. Get instant scores, keyword matches, skill gaps, and premium suggestions. No server needed – runs entirely in the browser!

**Live Demo**: Drag & drop your resume and get AI-powered insights instantly.

## ✨ Features
- **ATS Scoring** (0-100): Grades formatting, structure, keywords, length
- **PDF & TXT Parsing**: Powered by [pdf.js](https://pdfjs.dist.b-cdn.net/)
- **Keyword Matching**: Detects 20+ common ATS terms (Python, AWS, leadership, etc.)
- **Job Description Matching**: Paste JD for 0-100% match score + missing skills
- **Free Suggestions**: Add sections, shorten resume, skill gaps
- **Premium Features** (mock upgrade): Action verbs, quantified achievements, LinkedIn optimization, template previews
- **Tabs**: Analyzer, Job Matching, Resume Templates, LinkedIn Tips
- **Responsive UI**: Drag-drop, loading spinners, error handling
- **Local Storage**: Premium status persists across sessions

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **PDF Parsing**: pdf.js (CDN)
- **Storage**: localStorage for premium
- **Zero Dependencies**: No npm/build step required

## 🚀 Quick Start
1. Clone/Open the project folder
2. **Windows**: `start index.html` (opens in default browser)
3. **Any OS**: Double-click `index.html` or open in browser

```bash
# From project root
start index.html
```

## 📖 Usage Guide
1. **Upload Resume**: Drag & drop PDF/TXT or click to browse
2. **Add Job Desc** (optional): Paste for matching/skills analysis
3. **Analyze**: Click button → See ATS score, keywords, suggestions
4. **Upgrade Premium** ($4.99 mock): Unlock detailed advice
5. **Explore Tabs**:
   - **Templates**: Preview modern/classic JSON templates
   - **LinkedIn**: Profile optimization tips
6. **Re-analyze**: Edit JD or upload new resume anytime

**Example Output**:
```
ATS Score: 85/100
Keywords: python, leadership, aws
Job Match: 72%
Free: Add quantifiable achievements
Premium: Tailor to 'Led cross-functional teams'
```

## 📁 File Structure
```
ai-resume/
├── index.html          # Main app (upload, results, tabs)
├── styles.css          # Responsive design
├── script.js           # Core logic (parsing, scoring, UI)
├── TODO.md            # Project completion notes
└── templates/
    ├── modern.json    # Modern resume template (JSON)
    └── classic.json   # Classic resume template (JSON)
```

## 📸 Screenshot
*(Add screenshot of app in action here)*  
`Take a screenshot of index.html after analysis for best results!`

## 🔮 Future Enhancements
- Real AI API integration (OpenAI/Groq for suggestions)
- DOCX support
- Export parsed resume to HTML/PDF using templates
- More ATS keywords + company-specific (Google, Amazon)
- PWA installable app
- Shareable analysis reports




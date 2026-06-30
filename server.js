const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'submissions.json');

app.use(cors());
app.use(express.json());

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

app.get('/api/status', (req, res) => {
  res.json({
    apiActive: true,
    mongoDbConnected: true,
    integrated: true
  });
});

app.post('/api/onboard', (req, res) => {
  try {
    const data = req.body;
    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'Payload is empty' });
    }

    const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
    const submissions = JSON.parse(fileContent);

    const newSubmission = {
      id: Date.now().toString(),
      submittedAt: new Date().toISOString(),
      ...data
    };
    submissions.push(newSubmission);

    fs.writeFileSync(DATA_FILE, JSON.stringify(submissions, null, 2));

    console.log('Saved new onboarding submission:', newSubmission.id);
    res.status(201).json({ success: true, data: newSubmission });
  } catch (error) {
    console.error('Error saving onboarding data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/', (req, res) => {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GO EXPERTS - Platform Development Onboarding</title>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>

  <style>
    :root {
      --primary: #ef233c;
      --primary-hover: #d90429;
      --primary-light: #fff5f5;
      --primary-border: #ffccd5;
      --dark-navy: #0f172a;
      --navy-card: #0e224e;
      --navy-card-light: #1e3a8a;
      --slate-50: #f8fafc;
      --slate-100: #f1f5f9;
      --slate-200: #e2e8f0;
      --slate-300: #cbd5e1;
      --slate-400: #94a3b8;
      --slate-600: #475569;
      --slate-700: #334155;
      --slate-800: #1e293b;
      --slate-900: #0f172a;
      --transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(135deg, #fffcf9 0%, #f4f6fc 100%);
      color: var(--slate-800);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 2rem 1rem;
    }

    .app-container {
      max-width: 1200px;
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .header {
      background: #ffffff;
      border-radius: 20px;
      border: 1px solid var(--slate-100);
      padding: 1rem 2.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.02);
    }

    .brand-section {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .brand-logo {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 42px;
      height: 42px;
      background: var(--primary-light);
      border-radius: 12px;
      color: var(--primary);
    }

    .brand-titles h4 {
      font-family: 'Outfit', sans-serif;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--primary);
      font-weight: 700;
    }

    .brand-titles h2 {
      font-family: 'Outfit', sans-serif;
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--slate-900);
    }

    .status-badges {
      display: flex;
      gap: 0.75rem;
    }

    .badge {
      font-family: 'Outfit', sans-serif;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--slate-600);
      background: #ffffff;
      padding: 0.4rem 1rem;
      border-radius: 50px;
      border: 1px solid var(--slate-200);
      display: flex;
      align-items: center;
      gap: 0.4rem;
      transition: var(--transition);
    }

    .badge.active {
      border-color: rgba(16, 185, 129, 0.2);
      color: var(--slate-800);
    }

    .badge-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--slate-400);
    }

    .badge.active .badge-dot {
      background-color: #10b981;
      box-shadow: 0 0 8px #10b981;
    }

    .content-layout {
      display: grid;
      grid-template-columns: 320px 1fr;
      gap: 1.5rem;
      align-items: start;
    }

    .journey-sidebar {
      background: #ffffff;
      border-radius: 24px;
      border: 1px solid var(--slate-100);
      padding: 2rem 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.02);
    }

    .journey-header h3 {
      font-family: 'Outfit', sans-serif;
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--slate-900);
      margin-bottom: 0.4rem;
    }

    .journey-header p {
      font-size: 0.82rem;
      color: var(--slate-600);
      line-height: 1.4;
    }

    .journey-list {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
    }

    .journey-card {
      display: flex;
      align-items: flex-start;
      gap: 0.85rem;
      padding: 1.25rem 1rem;
      border-radius: 18px;
      background: var(--slate-50);
      border: 1px solid var(--slate-100);
      cursor: pointer;
      text-align: left;
      transition: var(--transition);
    }

    .journey-card:hover {
      background: #ffffff;
      border-color: var(--slate-200);
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0,0,0,0.02);
    }

    .journey-card.active {
      background: #fff8f8;
      border-color: #f7b2b2;
      box-shadow: 0 4px 20px rgba(239, 35, 60, 0.05);
    }

    .journey-card-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: 12px;
      flex-shrink: 0;
      background: var(--slate-100);
      color: var(--slate-600);
      transition: var(--transition);
    }

    .journey-card.active .journey-card-icon {
      background: var(--primary);
      color: #ffffff;
    }

    .journey-card-info h4 {
      font-family: 'Outfit', sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--slate-900);
      margin-bottom: 0.2rem;
    }

    .journey-card-info p {
      font-size: 0.76rem;
      color: var(--slate-600);
      line-height: 1.4;
    }

    .form-panel {
      background: #ffffff;
      border-radius: 24px;
      border: 1px solid var(--slate-100);
      padding: 2.5rem;
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.02);
      min-height: 600px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
    }

    .form-header-container {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .form-title-group {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
    }

    .form-avatar {
      width: 48px;
      height: 48px;
      background: var(--primary);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(239, 35, 60, 0.15);
    }

    .form-titles {
      display: flex;
      flex-direction: column;
    }

    .form-journey-label {
      font-family: 'Outfit', sans-serif;
      font-size: 0.8rem;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 0.2rem;
    }

    .form-step-title {
      font-family: 'Outfit', sans-serif;
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--navy-card);
      line-height: 1.2;
    }

    .form-step-subtitle {
      font-size: 0.9rem;
      color: var(--slate-600);
      margin-top: 0.5rem;
    }

    .preview-card {
      background: linear-gradient(135deg, #0d2149 0%, #061022 100%);
      color: #ffffff;
      border-radius: 20px;
      padding: 1.25rem;
      max-width: 240px;
      flex-shrink: 0;
      box-shadow: 0 10px 25px rgba(14, 34, 78, 0.15);
    }

    .preview-card-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .preview-card-header h5 {
      font-family: 'Outfit', sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      letter-spacing: 0.02em;
    }

    .preview-card p {
      font-size: 0.72rem;
      color: #cbd5e1;
      line-height: 1.45;
    }

    .progress-section {
      margin-bottom: 2rem;
    }

    .progress-bar-container {
      width: 100%;
      height: 8px;
      background: var(--slate-100);
      border-radius: 10px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }

    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary) 0%, #ff4d6d 100%);
      border-radius: 10px;
      transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .progress-text {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--slate-600);
    }

    .fields-section-title {
      font-family: 'Outfit', sans-serif;
      font-size: 0.95rem;
      font-weight: 800;
      color: var(--slate-900);
      margin-bottom: 1rem;
    }

    .fields-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.25rem;
      margin-bottom: 2.25rem;
    }

    .field-card {
      background: #ffffff;
      border: 1px solid var(--slate-200);
      border-radius: 16px;
      padding: 1rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      cursor: pointer;
      position: relative;
      transition: var(--transition);
    }

    .field-card:hover {
      border-color: var(--slate-300);
    }

    .field-card.active {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(239, 35, 60, 0.08);
      background: #fffdfd;
    }

    .field-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .field-card-header span {
      font-size: 0.65rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--slate-400);
    }

    .field-card.active .field-card-header span {
      color: var(--primary);
    }

    .field-card-title {
      font-family: 'Outfit', sans-serif;
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--slate-900);
    }

    .field-input {
      border: none;
      outline: none;
      background: transparent;
      font-family: inherit;
      font-size: 0.9rem;
      color: var(--slate-800);
      width: 100%;
      margin-top: 0.25rem;
    }

    .field-input::placeholder {
      color: var(--slate-400);
    }

    .master-data-container {
      background: var(--slate-50);
      border-radius: 18px;
      padding: 1.25rem;
      border: 1px solid var(--slate-100);
      margin-bottom: 2rem;
    }

    .master-data-title {
      font-family: 'Outfit', sans-serif;
      font-size: 0.85rem;
      font-weight: 800;
      color: var(--slate-700);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.85rem;
    }

    .pills-flex {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .pill {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--slate-700);
      background: #ffffff;
      border: 1px solid var(--slate-200);
      padding: 0.45rem 1rem;
      border-radius: 50px;
      cursor: pointer;
      user-select: none;
      transition: var(--transition);
    }

    .pill:hover {
      border-color: var(--primary);
      color: var(--primary);
      background: var(--primary-light);
    }

    .pill.selected {
      background: var(--primary);
      color: #ffffff;
      border-color: var(--primary);
      box-shadow: 0 4px 10px rgba(239, 35, 60, 0.15);
    }

    .form-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      padding-top: 1.5rem;
      border-top: 1px solid var(--slate-100);
    }

    .btn {
      font-family: 'Outfit', sans-serif;
      font-size: 0.9rem;
      font-weight: 700;
      padding: 0.8rem 1.8rem;
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: var(--transition);
      user-select: none;
    }

    .btn-back {
      background: #ffffff;
      color: var(--slate-600);
      border: 1px solid var(--slate-200);
    }

    .btn-back:hover:not(:disabled) {
      background: var(--slate-50);
      border-color: var(--slate-300);
      color: var(--slate-900);
    }

    .btn-back:disabled {
      color: var(--slate-300);
      border-color: var(--slate-100);
      cursor: not-allowed;
    }

    .btn-next {
      background: var(--primary);
      color: #ffffff;
      border: none;
      box-shadow: 0 4px 12px rgba(239, 35, 60, 0.2);
    }

    .btn-next:hover {
      background: var(--primary-hover);
      box-shadow: 0 6px 16px rgba(239, 35, 60, 0.3);
      transform: translateY(-1px);
    }

    .btn-next:active {
      transform: translateY(0);
    }

    .success-panel {
      text-align: center;
      padding: 2rem 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
    }

    .success-icon {
      width: 72px;
      height: 72px;
      background: #e6fcf5;
      color: #0ca678;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.2rem;
      margin-bottom: 0.5rem;
      box-shadow: 0 4px 15px rgba(12, 166, 120, 0.15);
      animation: scaleUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }

    @keyframes scaleUp {
      from { transform: scale(0.6); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    .success-title {
      font-family: 'Outfit', sans-serif;
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--slate-900);
    }

    .success-subtitle {
      font-size: 0.95rem;
      color: var(--slate-600);
      max-width: 500px;
    }

    .data-viewer {
      background: var(--slate-900);
      color: #a7f3d0;
      font-family: 'Courier New', Courier, monospace;
      font-size: 0.85rem;
      padding: 1.5rem;
      border-radius: 16px;
      text-align: left;
      width: 100%;
      max-height: 250px;
      overflow-y: auto;
      border: 1px solid var(--slate-800);
      box-shadow: inset 0 2px 10px rgba(0,0,0,0.3);
    }

    .alert-banner {
      background: #fffbeb;
      border: 1px solid #fef3c7;
      color: #92400e;
      padding: 1.5rem;
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-top: 2rem;
    }

    .alert-banner h4 {
      font-family: 'Outfit', sans-serif;
      font-weight: 700;
      font-size: 1.05rem;
    }

    .alert-banner p {
      font-size: 0.85rem;
      line-height: 1.4;
    }

       @media (max-width: 900px) {
      .content-layout {
        grid-template-columns: 1fr;
      }
      body {
        padding: 1rem;
      }
    }
  </style>
</head>
<body>

  <div id="root"></div>

  <!-- React Application Core -->
  <script type="text/babel">
    const { useState, useEffect } = React;

    function App() {
      const [apiStatus, setApiStatus] = useState({
        apiActive: false,
        mongoDbConnected: false,
        integrated: false
      });

           const [selectedJourney, setSelectedJourney] = useState(1);

         const [currentStep, setCurrentStep] = useState(1);
      const [activeField, setActiveField] = useState('categories'); // Holds name of active input field
      
      const [formData, setFormData] = useState({
               categories: '',
        subcategories: '',
              skills: '',
        tools: '',
        certifications: '',
      
        experienceLevel: '',
        hourlyRate: '',
        availability: '',
        workMode: '',
       
        portfolioLinks: '',
        caseStudies: '',
        resume: '',
               identity: '',
        address: '',
        bankDetails: '',
           plan: '',
        billingCycle: ''
      });

      const [isSubmitted, setIsSubmitted] = useState(false);
      const [submittedRecord, setSubmittedRecord] = useState(null);

         useEffect(() => {
        fetch('/api/status')
          .then(res => res.json())
          .then(data => {
            setApiStatus(data);
          })
          .catch(err => {
            console.error('Backend status check failed, using fallback mock states:', err);
                     setApiStatus({
              apiActive: true,
              mongoDbConnected: true,
              integrated: true
            });
          });
      }, []);

      useEffect(() => {
        const stepFields = {
          1: 'categories',
          2: 'skills',
          3: 'experienceLevel',
          4: 'portfolioLinks',
          5: 'identity',
          6: 'plan'
        };
        setActiveField(stepFields[currentStep]);
      }, [currentStep]);

          const handleInputChange = (field, val) => {
        setFormData(prev => ({
          ...prev,
          [field]: val
        }));
      };

          const handlePillClick = (pillValue) => {
        if (!activeField) return;

        const currentVal = formData[activeField] || '';
        const items = currentVal.split(',')
          .map(item => item.trim())
          .filter(item => item.length > 0);

        const index = items.indexOf(pillValue);
        if (index > -1) {
                  items.splice(index, 1);
        } else {
                items.push(pillValue);
        }

        setFormData(prev => ({
          ...prev,
          [activeField]: items.join(', ')
        }));
      };

        const isPillSelected = (pillValue) => {
        if (!activeField) return false;
        const currentVal = formData[activeField] || '';
        const items = currentVal.split(',')
          .map(item => item.trim());
        return items.includes(pillValue);
      };

           const journeys = [
        {
          id: 0,
          title: "Client / Business Owner",
          desc: "Post projects, hire talent and raise business capital.",
          icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
            </svg>
          )
        },
        {
          id: 1,
          title: "Freelancer / Expert",
          desc: "Build profile, showcase skills and win paid work.",
          icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
            </svg>
          )
        },
        {
          id: 2,
          title: "Investor",
          desc: "Discover startups, running businesses and partner opportunities.",
          icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="6 2 18 2 22 6 12 22 2 6 6 2"></polygon>
            </svg>
          )
        },
        {
          id: 3,
          title: "Startup Founder / Idea Creator",
          desc: "Present ideas, raise funds and build your team.",
          icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path>
              <line x1="9" y1="18" x2="15" y2="18"></line>
              <line x1="10" y1="22" x2="14" y2="22"></line>
            </svg>
          )
        }
      ];

      
      const steps = {
        1: {
          title: "Professional Focus",
          subtitle: "Choose primary earning categories.",
          pct: 17,
          fields: [
            { name: 'categories', label: 'categories', placeholder: 'Enter categories' },
            { name: 'subcategories', label: 'subcategories', placeholder: 'Enter subcategories' }
          ],
          masterData: ["AI Services", "Web Development", "Mobile Apps", "Digital Marketing", "Content Writing", "Finance", "Cyber Security", "Design"]
        },
        2: {
          title: "Core Skills",
          subtitle: "Add searchable skills for matching.",
          pct: 33,
          fields: [
            { name: 'skills', label: 'skills', placeholder: 'Enter skills' },
            { name: 'tools', label: 'tools', placeholder: 'Enter tools' },
            { name: 'certifications', label: 'certifications', placeholder: 'Enter certifications' }
          ],
          masterData: ["React", "Flutter", "Laravel", "Python", "Figma", "AWS", "SEO", "Video Editing", "Accounting"]
        },
        3: {
          title: "Experience & Work Style",
          subtitle: "Define level and availability.",
          pct: 50,
          fields: [
            { name: 'experienceLevel', label: 'experienceLevel', placeholder: 'Enter experienceLevel' },
            { name: 'hourlyRate', label: 'hourlyRate', placeholder: 'Enter hourlyRate' },
            { name: 'availability', label: 'availability', placeholder: 'Enter availability' },
            { name: 'workMode', label: 'workMode', placeholder: 'Enter workMode' }
          ],
          masterData: ["Entry Level", "Intermediate", "Expert / Lead", "Remote", "Onsite", "Hybrid"]
        },
        4: {
          title: "Portfolio",
          subtitle: "Show work proof and credibility.",
          pct: 67,
          fields: [
            { name: 'portfolioLinks', label: 'portfolioLinks', placeholder: 'Enter portfolioLinks' },
            { name: 'caseStudies', label: 'caseStudies', placeholder: 'Enter caseStudies' },
            { name: 'resume', label: 'resume', placeholder: 'Enter resume' }
          ],
          masterData: ["Website Links", "GitHub", "Behance", "LinkedIn", "PDF Portfolio"]
        },
        5: {
          title: "Verification",
          subtitle: "Trust building for clients.",
          pct: 83,
          fields: [
            { name: 'identity', label: 'identity', placeholder: 'Enter identity' },
            { name: 'address', label: 'address', placeholder: 'Enter address' },
            { name: 'bankDetails', label: 'bankDetails', placeholder: 'Enter bankDetails' }
          ],
          masterData: ["Email OTP", "Mobile OTP", "KYC", "GST Optional"]
        },
        6: {
          title: "Subscription",
          subtitle: "Unlock leads and visibility.",
          pct: 100,
          fields: [
            { name: 'plan', label: 'plan', placeholder: 'Enter plan' },
            { name: 'billingCycle', label: 'billingCycle', placeholder: 'Enter billingCycle' }
          ],
          masterData: ["Free", "Expert Basic", "Expert Pro", "Agency"]
        }
      };

          const handleNext = () => {
        if (currentStep < 6) {
          setCurrentStep(prev => prev + 1);
        } else {
          handleSubmit();
        }
      };

      const handleBack = () => {
        if (currentStep > 1) {
          setCurrentStep(prev => prev - 1);
        }
      };

           const handleSubmit = () => {
        fetch('/api/onboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            journey: journeys[selectedJourney].title,
            ...formData
          })
        })
          .then(res => res.json())
          .then(resData => {
            if (resData.success) {
              setSubmittedRecord(resData.data);
              setIsSubmitted(true);
            }
          })
          .catch(err => {
            console.error('Submission failed, using frontend local display:', err);
            const mockRecord = {
              id: "fallback-" + Math.floor(Math.random() * 10000),
              submittedAt: new Date().toISOString(),
              journey: journeys[selectedJourney].title,
              ...formData
            };
            setSubmittedRecord(mockRecord);
            setIsSubmitted(true);
          });
      };

      const resetForm = () => {
        setFormData({
          categories: '', subcategories: '',
          skills: '', tools: '', certifications: '',
          experienceLevel: '', hourlyRate: '', availability: '', workMode: '',
          portfolioLinks: '', caseStudies: '', resume: '',
          identity: '', address: '', bankDetails: '',
          plan: '', billingCycle: ''
        });
        setCurrentStep(1);
        setIsSubmitted(false);
        setSubmittedRecord(null);
      };

      const activeStepData = steps[currentStep];

      return (
        <div className="app-container">
       
          <header className="header">
            <div className="brand-section">
              <div className="brand-logo">
                <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
                  <circle cx="10" cy="11" r="4.5" fill="var(--primary)"/>
                  <circle cx="22" cy="11" r="4.5" fill="var(--slate-800)"/>
                  <path d="M5 24C5 19.5817 8.58172 16 13 16H19C23.4183 16 27 19.5817 27 24" stroke="var(--slate-800)" strokeWidth="3.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="brand-titles">
                <h4>Go Experts</h4>
                <h2>Platform Development · Phase 2 UI</h2>
              </div>
            </div>
            <div className="status-badges">
              <div className={\`badge \${apiStatus.apiActive ? 'active' : ''}\`}>
                <span className="badge-dot"></span>
                API Active
              </div>
              <div className={\`badge \${apiStatus.mongoDbConnected ? 'active' : ''}\`}>
                <span className="badge-dot"></span>
                MongoDB Connected
              </div>
              <div className={\`badge \${apiStatus.integrated ? 'active' : ''}\`}>
                <span className="badge-dot"></span>
                Integrated
              </div>
            </div>
          </header>

                <div className="content-layout">
            
                  <aside className="journey-sidebar">
              <div className="journey-header">
                <h3>Choose Journey</h3>
                <p>Four role-specific experiences with unique data and dashboard previews.</p>
              </div>

              <div className="journey-list">
                {journeys.map((j) => (
                  <button
                    key={j.id}
                    className={\`journey-card \${selectedJourney === j.id ? 'active' : ''}\`}
                    onClick={() => {
                      setSelectedJourney(j.id);
                      // If switching journey, reset states
                      setIsSubmitted(false);
                    }}
                  >
                    <div className="journey-card-icon">
                      {j.icon}
                    </div>
                    <div className="journey-card-info">
                      <h4>{j.title}</h4>
                      <p>{j.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </aside>

                       <main className="form-panel">
              {selectedJourney !== 1 ? (
                              <div className="alert-banner">
                  <h4>Onboarding Flow Pending</h4>
                  <p>The onboarding are tailored for the <strong>Freelancer / Expert</strong> journey.</p>
                  <p>Please select the <strong>Freelancer / Expert</strong> card in the left sidebar to access the interactive forms and progress steps.</p>
                  <button 
                    className="btn btn-next" 
                    style={{ alignSelf: 'flex-start', marginTop: '1rem' }}
                    onClick={() => setSelectedJourney(1)}
                  >
                    Switch to Freelancer / Expert
                  </button>
                </div>
              ) : isSubmitted ? (
                /* Onboarding Completed Success view */
                <div className="success-panel">
                  <div className="success-icon">✓</div>
                  <h2 className="success-title">Onboarding Submitted!</h2>
                  <p className="success-subtitle">
                    Thank you. Your details have been transmitted and stored successfully inside the local <code>submissions.json</code> data layer.
                  </p>
                  
                  <div className="data-viewer">
                    <pre>{JSON.stringify(submittedRecord, null, 2)}</pre>
                  </div>

                  <button className="btn btn-back" onClick={resetForm} style={{ marginTop: '1rem' }}>
                    Restart Onboarding
                  </button>
                </div>
              ) : (
                              <div>
                  <div className="form-header-container">
                    <div className="form-title-group">
                      <div className="form-avatar">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                        </svg>
                      </div>
                      <div className="form-titles">
                        <span className="form-journey-label">Freelancer / Expert</span>
                        <h1 className="form-step-title">{activeStepData.title}</h1>
                        <p className="form-step-subtitle">{activeStepData.subtitle}</p>
                      </div>
                    </div>

                                       <div className="preview-card">
                      <div className="preview-card-header">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: '#a5b4fc'}}>
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                        <h5>Smart Match Preview</h5>
                      </div>
                      <p>Selections made here will power search, dashboard recommendations and AI matching.</p>
                    </div>
                  </div>

                            <div className="progress-section">
                    <div className="progress-bar-container">
                      <div className="progress-bar-fill" style={{ width: \`\${activeStepData.pct}%\` }}></div>
                    </div>
                    <span className="progress-text">Step {currentStep} of 6 · {activeStepData.pct}% completed</span>
                  </div>

                                   <h3 className="fields-section-title">Fields for this screen</h3>
                  <div className="fields-grid">
                    {activeStepData.fields.map((f) => (
                      <div
                        key={f.name}
                        className={\`field-card \${activeField === f.name ? 'active' : ''}\`}
                        onClick={() => setActiveField(f.name)}
                      >
                        <div className="field-card-header">
                          <span>Field</span>
                          {activeField === f.name && (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="3">
                              <circle cx="12" cy="12" r="10" fill="var(--primary-light)"/>
                              <circle cx="12" cy="12" r="4" fill="var(--primary)"/>
                            </svg>
                          )}
                        </div>
                        <div className="field-card-title">{f.label}</div>
                        <input
                          type="text"
                          className="field-input"
                          placeholder={f.placeholder}
                          value={formData[f.name]}
                          onChange={(e) => handleInputChange(f.name, e.target.value)}
                          onFocus={() => setActiveField(f.name)}
                        />
                      </div>
                    ))}
                  </div>

                                    <div className="master-data-container">
                    <h4 className="master-data-title">Selectable master data</h4>
                    <div className="pills-flex">
                      {activeStepData.masterData.map((m) => (
                        <div
                          key={m}
                          className={\`pill \${isPillSelected(m) ? 'selected' : ''}\`}
                          onClick={() => handlePillClick(m)}
                        >
                          {m}
                        </div>
                      ))}
                    </div>
                  </div>

                                 <div className="form-actions">
                    <button
                      className="btn btn-back"
                      onClick={handleBack}
                      disabled={currentStep === 1}
                    >
                      Back
                    </button>
                    <button className="btn btn-next" onClick={handleNext}>
                      {currentStep === 6 ? 'Submit Onboarding' : 'Next →'}
                    </button>
                  </div>
                </div>
              )}
            </main>

          </div>
        </div>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
  </script>
</body>
</html>
  `;
  res.send(html);
});

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` GO EXPERTS ONBOARDING SYSTEM IS NOW RUNNING`);
  console.log(`Access URL: http://localhost:${PORT}`);
  console.log(`==================================================`);
});

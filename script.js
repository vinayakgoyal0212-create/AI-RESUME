/* ============================================================
   AI RESUME ANALYZER — JAVASCRIPT
   Handles interactivity: dark mode, upload, mock analysis,
   smooth scroll, form validation, toasts, scroll reveal
   ============================================================ */

(function () {
  'use strict';

  // ============ DOM REFERENCES ============
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const html = document.documentElement;
  const navbar = $('#navbar');
  const navLinks = $('#navLinks');
  const hamburger = $('#hamburger');
  const themeToggle = $('#themeToggle');
  const uploadArea = $('#uploadArea');
  const fileInput = $('#fileInput');
  const browseBtn = $('#browseBtn');
  const uploadContent = $('#uploadContent');
  const fileInfo = $('#fileInfo');
  const fileName = $('#fileName');
  const fileSize = $('#fileSize');
  const fileRemove = $('#fileRemove');
  const uploadLoading = $('#uploadLoading');
  const analyzeBtn = $('#analyzeBtn');
  const resultsSection = $('#results');
  const scoreCircle = $('#scoreCircle');
  const scoreNum = $('#scoreNum');
  const scoreMsg = $('#scoreMsg');
  const keywordFill = $('#keywordFill');
  const keywordPct = $('#keywordPct');
  const keywordChips = $('#keywordChips');
  const skillList = $('#skillList');
  const tipsList = $('#tipsList');
  const contactForm = $('#contactForm');
  const toastContainer = $('#toastContainer');

  // Track selected file
  let selectedFile = null;

  // ============ INJECT SVG GRADIENT for score ring ============
  (function injectScoreGradient() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.innerHTML = `
      <defs>
        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#7c3aed"/>
          <stop offset="100%" stop-color="#06b6d4"/>
        </linearGradient>
      </defs>`;
    document.body.prepend(svg);
  })();

  // ============ DARK MODE ============
  function initTheme() {
    const saved = localStorage.getItem('theme');
    if (saved) {
      html.setAttribute('data-theme', saved);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      html.setAttribute('data-theme', 'dark');
    }
  }

  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  initTheme();

  // ============ NAVBAR SCROLL EFFECT ============
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 50);
    lastScroll = y;
  });

  // ============ MOBILE NAV ============
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close mobile nav on link click
  $$('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ============ ACTIVE NAV LINK ============
  const sections = $$('section[id]');
  function updateActiveLink() {
    const scrollY = window.scrollY + 120;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      const link = $(`.nav-link[href="#${id}"]`);
      if (link) {
        link.classList.toggle('active', scrollY >= top && scrollY < top + height);
      }
    });
  }
  window.addEventListener('scroll', updateActiveLink);

  // ============ DRAG & DROP UPLOAD ============
  const validTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  // Prevent default drag behaviours on the page
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((evt) => {
    uploadArea.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
  });

  // Visual feedback
  ['dragenter', 'dragover'].forEach((evt) => {
    uploadArea.addEventListener(evt, () => uploadArea.classList.add('dragover'));
  });
  ['dragleave', 'drop'].forEach((evt) => {
    uploadArea.addEventListener(evt, () => uploadArea.classList.remove('dragover'));
  });

  // Drop file
  uploadArea.addEventListener('drop', (e) => {
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  // Browse button
  browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  // Click anywhere on upload area
  uploadArea.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handleFile(fileInput.files[0]);
  });

  function handleFile(file) {
    // Validate file type
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(ext)) {
      showToast('Please upload a PDF, DOC, or DOCX file.', 'error');
      return;
    }

    selectedFile = file;
    fileName.textContent = file.name;
    fileSize.textContent = formatSize(file.size);

    // Show file info, hide upload content
    uploadContent.classList.add('hidden');
    uploadLoading.classList.add('hidden');
    fileInfo.classList.remove('hidden');

    // Enable analyze button
    analyzeBtn.disabled = false;

    showToast('📄 File uploaded successfully!', 'success');
  }

  // Remove file
  fileRemove.addEventListener('click', (e) => {
    e.stopPropagation();
    resetUpload();
  });

  function resetUpload() {
    selectedFile = null;
    fileInput.value = '';
    fileInfo.classList.add('hidden');
    uploadLoading.classList.add('hidden');
    uploadContent.classList.remove('hidden');
    analyzeBtn.disabled = true;
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  // ============ ANALYZE BUTTON ============
  analyzeBtn.addEventListener('click', () => {
    if (!selectedFile) return;

    // Show loading state
    uploadContent.classList.add('hidden');
    fileInfo.classList.add('hidden');
    uploadLoading.classList.remove('hidden');
    analyzeBtn.disabled = true;

    showToast('🔍 Analyzing your resume…', 'info');

    // Simulate AI processing (2 seconds)
    setTimeout(() => {
      uploadLoading.classList.add('hidden');
      uploadContent.classList.remove('hidden');
      fileInfo.classList.remove('hidden');
      analyzeBtn.disabled = false;

      // Generate and display results
      displayResults();
      showToast('✅ Analysis complete!', 'success');

      // Scroll to results
      setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }, 2500);
  });

  // ============ MOCK DATA ============
  const SKILLS = [
    'Add React.js or Vue.js to your technical skills',
    'Include Python and data analysis tools (Pandas, NumPy)',
    'Mention cloud services (AWS, Azure, GCP)',
    'Highlight project management methodologies (Agile, Scrum)',
    'Add version control proficiency (Git, GitHub)',
    'Include CI/CD and DevOps experience',
    'List any testing frameworks (Jest, Cypress, Selenium)',
    'Mention Docker and containerization skills',
    'Add TypeScript to complement JavaScript',
    'Include REST API and GraphQL experience',
    'Add SQL/NoSQL database experience',
    'Mention machine learning frameworks (TensorFlow, PyTorch)',
  ];

  const TIPS = [
    'Use stronger action verbs like "Architected", "Spearheaded", "Optimized" instead of "Worked on"',
    'Quantify your achievements with metrics — e.g., "Improved load time by 40%"',
    'Keep your resume to 1–2 pages for maximum impact',
    'Add a concise professional summary at the top',
    'Tailor your resume keywords to match the job description',
    'Use consistent date formatting throughout your resume',
    'Remove outdated skills and technologies from your skills list',
    'Add links to your portfolio, GitHub, or LinkedIn profile',
    'Use bullet points instead of paragraphs for readability',
    'Ensure consistent font sizes and spacing throughout',
    'Add relevant certifications and online courses',
    'Include measurable outcomes for each role listed',
  ];

  const KEYWORDS = [
    'Machine Learning', 'Data Analysis', 'Cloud Computing', 'Agile',
    'REST API', 'Microservices', 'DevOps', 'CI/CD', 'Docker',
    'Kubernetes', 'TypeScript', 'GraphQL', 'TDD', 'System Design',
    'Leadership', 'Cross-functional', 'Stakeholder Management',
  ];

  function pickRandom(arr, count) {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // ============ DISPLAY RESULTS ============
  function displayResults() {
    // Generate mock data
    const score = randomInt(55, 92);
    const keywordMatch = randomInt(40, 85);
    const skills = pickRandom(SKILLS, randomInt(4, 6));
    const tips = pickRandom(TIPS, randomInt(4, 6));
    const missingKeywords = pickRandom(KEYWORDS, randomInt(3, 6));

    // Show results section
    resultsSection.classList.remove('hidden');

    // Animate score ring
    const circumference = 2 * Math.PI * 52; // radius=52
    const offset = circumference - (score / 100) * circumference;
    scoreCircle.style.strokeDashoffset = circumference; // reset
    requestAnimationFrame(() => {
      scoreCircle.style.strokeDashoffset = offset;
    });

    // Animate score number
    animateCounter(scoreNum, 0, score, 1500);

    // Score message
    if (score >= 80) {
      scoreMsg.textContent = '🎉 Excellent! Your resume is strong.';
    } else if (score >= 65) {
      scoreMsg.textContent = '👍 Good, but there\'s room to improve.';
    } else {
      scoreMsg.textContent = '⚠️ Needs improvement. See tips below.';
    }

    // Keyword match bar
    keywordFill.style.width = '0%';
    requestAnimationFrame(() => {
      keywordFill.style.width = keywordMatch + '%';
    });
    animateCounter(keywordPct, 0, keywordMatch, 1500, '%');

    // Missing keywords
    keywordChips.innerHTML = missingKeywords
      .map((kw) => `<span class="keyword-chip">${kw}</span>`)
      .join('');

    // Skills
    skillList.innerHTML = skills.map((s) => `<li>${s}</li>`).join('');

    // Tips
    tipsList.innerHTML = tips.map((t) => `<li>${t}</li>`).join('');

    // Trigger reveals inside results
    resultsSection.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('visible');
    });
  }

  function animateCounter(el, from, to, duration, suffix = '') {
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(from + (to - from) * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // ============ CONTACT FORM VALIDATION ============
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    const nameInput = $('#contactName');
    const emailInput = $('#contactEmail');
    const msgInput = $('#contactMsg');

    // Clear previous errors
    [nameInput, emailInput, msgInput].forEach((el) => el.classList.remove('error'));

    // Name
    if (nameInput.value.trim().length < 2) {
      nameInput.classList.add('error');
      valid = false;
    }

    // Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      emailInput.classList.add('error');
      valid = false;
    }

    // Message
    if (msgInput.value.trim().length < 10) {
      msgInput.classList.add('error');
      valid = false;
    }

    if (!valid) {
      showToast('⚠️ Please fill in all fields correctly.', 'error');
      return;
    }

    // Success
    showToast('✉️ Message sent successfully!', 'success');
    contactForm.reset();
  });

  // ============ TOAST NOTIFICATIONS ============
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    // Auto-dismiss after 3.5s
    setTimeout(() => {
      toast.classList.add('hide');
      toast.addEventListener('animationend', () => toast.remove());
    }, 3500);
  }

  // ============ SCROLL REVEAL (IntersectionObserver) ============
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  $$('.reveal').forEach((el) => revealObserver.observe(el));

  // ============ HERO IMAGE FALLBACK ============
  // If the hero image loads, show it and hide CSS fallback
  const heroImg = $('.hero-img-wrapper img');
  if (heroImg) {
    heroImg.addEventListener('load', () => {
      heroImg.style.display = 'block';
      // Hide the CSS emoji fallback
      heroImg.parentElement.style.setProperty('--show-fallback', '0');
      const wrapper = heroImg.parentElement;
      if (wrapper) {
        wrapper.style.cssText += '';
      }
    });
    heroImg.addEventListener('error', () => {
      // Keep CSS fallback visible
      heroImg.style.display = 'none';
    });
  }
})();

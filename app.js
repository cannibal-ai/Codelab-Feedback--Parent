(() => {
  // ใส่ URL ของ Google Apps Script Web App ที่นี่เมื่อพร้อมรับคำตอบ
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxes4UYIh_3GsoyGTEjOPPFskJYW9OWWaxBsY-P_nq21JaOuNkwgsF6Nqn3RKrpQV3F/exec';
  let currentLanguage = localStorage.getItem('codelab_language') || 'th';
  const sourceText = new WeakMap();
  const sourceAttributes = new WeakMap();
  const translateText = value => currentLanguage === 'en' ? window.surveyTranslate(value) : value;
  const BRANCHES = {
    mtt: {
      name: 'เมืองทองธานี', teachers: [
        { name: 'ครูไผ่', photo: 'teacher/1.jpg' }, { name: 'ครูฟลุ๊ค', photo: 'teacher/2.jpg' },
        { name: 'ครูโดนัท', photo: 'teacher/3.jpg' }, { name: 'ครูเชา', photo: 'teacher/4.jpg' },
        { name: 'ครูเฟรม', photo: 'teacher/15.jpg' }, { name: 'ครูโฟกัส', photo: 'teacher/16.jpg' }
      ]
    },
    rama2: {
      name: 'พระราม 2', teachers: [
        { name: 'ครูอ้อม', photo: 'teacher/5.jpg' }, { name: 'ครูโม', photo: 'teacher/6.jpg' },
        { name: 'ครูเป้', photo: 'teacher/7.jpg' }, { name: 'ครูกาย', photo: 'teacher/8.jpg' },
        { name: 'ครูแน็ค', photo: 'teacher/9.jpg' }, { name: 'ครูแพรวรุ่ง', photo: 'teacher/10.jpg' },
        { name: 'ครูเช็ค', photo: 'teacher/11.jpg' }, { name: 'ครูป่าน', photo: 'teacher/12.jpg' },
        { name: 'ครูนุ่น', photo: 'teacher/13.jpg' }
      ]
    }
  };
  const ADMINS = {
    mtt: [{ name: 'แอดมินไนซ์', photo: 'admin/nice.jpg' }],
    rama2: [{ name: 'แอดมินเอิร์น', photo: 'admin/14.jpg' }]
  };
  const groups = {
    teacher: [
      'ความเอาใจใส่และการดูแลนักเรียนอย่างทั่วถึง',
      'ความสุภาพ ใจเย็น และการปฏิบัติต่อนักเรียน',
      'ความสามารถในการถ่ายทอดความรู้ให้นักเรียนเข้าใจ',
      'การสร้างความสนใจและแรงจูงใจในการเรียน',
      'การส่งเสริมให้นักเรียนคิดและแก้ไขปัญหาด้วยตนเอง',
      'การแจ้งพัฒนาการและผลการเรียนของนักเรียนให้ผู้ปกครองทราบ',
      'ความพึงพอใจโดยรวมต่อคุณครูผู้สอน'
    ],
    admin: [
      'ความรวดเร็วในการตอบข้อความและข้อสอบถาม',
      'ความสุภาพและความเต็มใจในการให้บริการ',
      'ความชัดเจนในการสื่อสารและอธิบายข้อมูล',
      'ความถูกต้องและครบถ้วนของข้อมูลที่ได้รับ',
      'การแจ้งข้อมูลสำคัญและการเปลี่ยนแปลงต่าง ๆ ล่วงหน้า',
      'การประสานงานเรื่องตารางเรียน การลา และการเรียนชดเชย',
      'การติดตามเรื่องที่สอบถามและการแก้ไขปัญหาจนได้ข้อสรุป',
      'ความพึงพอใจโดยรวมต่อการบริการของแอดมิน'
    ],
    learning: [
      'ความสุขและความสนใจในการมาเรียนของนักเรียน',
      'พัฒนาการด้านความรู้และทักษะของนักเรียนหลังจบคอร์ส',
      'ความมั่นใจและความสามารถในการลงมือทำด้วยตนเองของนักเรียน',
      'ความคุ้มค่าของค่าเรียนเมื่อเทียบกับสิ่งที่นักเรียนได้รับ'
    ]
  };
  const issues = [
    'คุณครูดูแลนักเรียนไม่ทั่วถึง', 'นักเรียนไม่เข้าใจเนื้อหาที่เรียน', 'นักเรียนขาดความสนใจในการเรียน',
    'ไม่ได้รับข้อมูลเกี่ยวกับพัฒนาการของนักเรียน', 'แอดมินตอบข้อความล่าช้า', 'ได้รับข้อมูลผิดพลาดหรือไม่ครบถ้วน',
    'ต้องสอบถามหรือติดตามเรื่องเดิมหลายครั้ง', 'ไม่ได้รับการแจ้งข้อมูลสำคัญล่วงหน้า',
    'การประสานงานเรื่องตารางเรียนมีปัญหา', 'ไม่ได้รับการแก้ไขปัญหาอย่างเหมาะสม', 'ไม่เคยพบปัญหา', 'อื่น ๆ'
  ];
  const factors = [
    'ความสนใจของนักเรียน', 'พัฒนาการของนักเรียน', 'คุณภาพการสอนของคุณครู', 'คุณภาพการบริการของแอดมิน',
    'เนื้อหาหลักสูตร', 'ค่าเรียนและความคุ้มค่า', 'วันและเวลาเรียน', 'ความสะดวกในการเดินทาง', 'อื่น ๆ'
  ];
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const renderRating = (target, name, labels) => {
    document.getElementById(target).innerHTML = `<p class="hint">เกณฑ์คะแนน: 1 = พึงพอใจน้อยที่สุด · 2 = พึงพอใจน้อย · 3 = พึงพอใจปานกลาง · 4 = พึงพอใจมาก · 5 = พึงพอใจมากที่สุด · ยังไม่มีประสบการณ์ / ประเมินไม่ได้</p><div class="rating-list">${labels.map((label, index) => `<div class="rating-row"><div class="rating-label">${escapeHtml(label)}</div><div class="scale" role="radiogroup" aria-label="${escapeHtml(label)}">${['5', '4', '3', '2', '1', 'ประเมินไม่ได้'].map(value => `<label><input type="radio" name="${name}_${index + 1}" value="${value}" required><span>${value}</span></label>`).join('')}</div></div>`).join('')}</div>`;
  };
  const renderChecks = (target, name, list) => {
    document.getElementById(target).innerHTML = list.map(value => `<label class="choice"><input type="checkbox" name="${name}" value="${escapeHtml(value)}"><span>${escapeHtml(value)}</span></label>`).join('');
  };
  renderRating('teacherRatings', 'teacher_rating', groups.teacher);
  renderRating('adminRatings', 'admin_rating', groups.admin);
  renderRating('learningRatings', 'learning_rating', groups.learning);
  renderChecks('issues', 'issues', issues);
  renderChecks('continuationFactors', 'continuation_factors', factors);

  const teacherChoices = document.getElementById('teacherChoices');
  const adminChoices = document.getElementById('adminChoices');
  function renderTeachers(branchValue) {
    const branchKey = branchValue === 'เมืองทองธานี' ? 'mtt' : branchValue === 'พระราม 2' ? 'rama2' : null;
    const branch = branchKey ? BRANCHES[branchKey] : null;
    if (!branch) {
      teacherChoices.innerHTML = `<p class="hint">${escapeHtml(translateText('กรุณาเลือกสาขาก่อน เพื่อแสดงรายชื่อคุณครู'))}</p>`;
      return;
    }
    teacherChoices.innerHTML = branch.teachers.map((teacher, index) => `
      <label class="teacher-card">
        <input type="radio" name="teacher_name" value="${escapeHtml(teacher.name)}" data-photo="${escapeHtml(teacher.photo)}" required>
        <img class="teacher-photo" src="${escapeHtml(teacher.photo)}" alt="${escapeHtml(translateText(teacher.name))}" loading="lazy">
        <span class="teacher-avatar-fallback" aria-hidden="true" hidden>${escapeHtml(teacher.name.replace(/^ครู/, '').slice(0, 1))}</span>
        <span class="teacher-card-name">${escapeHtml(translateText(teacher.name))}</span>
      </label>`).join('') + '<input type="hidden" name="teacher_photo" id="teacherPhotoValue">';
    teacherChoices.querySelectorAll('.teacher-photo').forEach(image => image.addEventListener('error', () => {
      image.hidden = true;
      image.nextElementSibling.hidden = false;
    }, { once: true }));
  }
  function renderAdmins(branchValue) {
    const branchKey = branchValue === 'เมืองทองธานี' ? 'mtt' : branchValue === 'พระราม 2' ? 'rama2' : null;
    const admins = branchKey ? ADMINS[branchKey] : null;
    if (!admins) {
      adminChoices.innerHTML = `<p class="hint">${escapeHtml(translateText('กรุณาเลือกสาขาก่อน เพื่อแสดงรายชื่อแอดมิน'))}</p>`;
      return;
    }
    adminChoices.innerHTML = admins.map(admin => `
      <label class="teacher-card">
        <input type="radio" name="admin_name" value="${escapeHtml(admin.name)}" data-photo="${escapeHtml(admin.photo)}" required>
        <img class="teacher-photo" src="${escapeHtml(admin.photo)}" alt="${escapeHtml(translateText(admin.name))}" loading="lazy">
        <span class="teacher-avatar-fallback" aria-hidden="true" hidden>${escapeHtml(admin.name.replace(/^แอดมิน/, '').slice(0, 1))}</span>
        <span class="teacher-card-name">${escapeHtml(translateText(admin.name))}</span>
      </label>`).join('') + '<input type="hidden" name="admin_photo" id="adminPhotoValue">';
    adminChoices.querySelectorAll('.teacher-photo').forEach(image => image.addEventListener('error', () => {
      image.hidden = true;
      image.nextElementSibling.hidden = false;
    }, { once: true }));
  }

  const form = document.getElementById('survey');
  const totalQuestions = 31;
  const sections = [...form.querySelectorAll(':scope > .section')];
  const steps = [];
  const addQuestionStep = (sectionIndex, content, checkboxName = null, helperText = '') => {
    const section = sections[sectionIndex];
    const heading = section.querySelector('h2').textContent.trim();
    const subtitle = section.querySelector('.section-head p')?.textContent.trim() || '';
    const panel = document.createElement('section');
    panel.className = 'section wizard-page hidden';
    panel.dataset.sectionIndex = String(sectionIndex + 1);
    panel.dataset.sectionNum = String(sectionIndex + 1).padStart(2, '0');
    panel.dataset.sectionTitle = heading;
    panel.dataset.sectionDesc = subtitle;

    let questionBlock;
    if (content.classList.contains('question')) {
      questionBlock = content;
    } else {
      questionBlock = document.createElement('div');
      questionBlock.className = 'question';
      const ratingLabel = content.querySelector('.rating-label');
      if (ratingLabel) {
        const title = document.createElement('p');
        title.className = 'qtitle';
        title.textContent = ratingLabel.textContent;
        ratingLabel.remove();
        questionBlock.append(title);
      }
      if (helperText) {
        const hint = document.createElement('p');
        hint.className = 'hint rating-key';
        hint.textContent = helperText;
        questionBlock.append(hint);
      }
      questionBlock.append(content);
    }

    panel.append(questionBlock);
    panel.dataset.checkboxName = checkboxName || '';
    const nav = document.createElement('div');
    nav.className = 'wizard-nav';
    nav.innerHTML = '<button class="btn-back" type="button">ย้อนกลับ</button><button class="btn-next" type="button">ต่อไป <span aria-hidden="true">→</span></button>';
    panel.append(nav);
    steps.push(panel);
  };

  // Build wizard steps in section DOM order, splitting rating criteria into individual pages.
  const ratingKey = 'เกณฑ์คะแนน: 1 = พึงพอใจน้อยที่สุด · 2 = พึงพอใจน้อย · 3 = พึงพอใจปานกลาง · 4 = พึงพอใจมาก · 5 = พึงพอใจมากที่สุด · ยังไม่มีประสบการณ์ / ประเมินไม่ได้';
  const addSectionSteps = (sectionIndex, ratingTarget = null) => {
    [...sections[sectionIndex].children].forEach(child => {
      if (child.classList.contains('question')) {
        const checkboxName = child.querySelector('#issues') ? 'issues' : child.querySelector('#continuationFactors') ? 'continuation_factors' : null;
        addQuestionStep(sectionIndex, child, checkboxName);
      } else if (ratingTarget && child.id === ratingTarget) {
        [...child.querySelectorAll('.rating-row')].forEach(row => addQuestionStep(sectionIndex, row, null, ratingKey));
      }
    });
  };
  addSectionSteps(0);
  addSectionSteps(1, 'teacherRatings');
  addSectionSteps(2, 'adminRatings');
  addSectionSteps(3, 'learningRatings');
  addSectionSteps(4);
  addSectionSteps(5);

  const hero = document.querySelector('.hero');
  const heroIntro = document.getElementById('heroIntro');
  const heroSection = document.getElementById('heroSection');
  const heroSectionEyebrow = document.getElementById('heroSectionEyebrow');
  const heroSectionTitle = document.getElementById('heroSectionTitle');
  const heroSectionDesc = document.getElementById('heroSectionDesc');
  const progressWrap = document.querySelector('.progress-wrap');
  const startSurveyBtn = document.getElementById('startSurveyBtn');

  const wizard = document.createElement('div');
  wizard.id = 'wizard';
  steps.forEach(panel => wizard.append(panel));
  form.prepend(wizard);
  sections.forEach(section => section.classList.add('hidden'));
  let hasStarted = false;
  let currentStep = 0;
  const footer = form.querySelector('.footer');
  const progress = document.getElementById('progress');
  const progressText = document.getElementById('progressText');
  function updateSectionHeader(panel) {
    heroSectionEyebrow.textContent = currentLanguage === 'en'
      ? `Part ${panel.dataset.sectionIndex} of ${sections.length}`
      : `หมวดที่ ${panel.dataset.sectionIndex} จาก ${sections.length}`;
    heroSectionTitle.textContent = translateText(panel.dataset.sectionTitle);
    heroSectionDesc.textContent = translateText(panel.dataset.sectionDesc);
  }
  function showIntro() {
    hasStarted = false;
    hero.classList.remove('hero-compact');
    heroIntro.classList.remove('hidden');
    heroSection.classList.add('hidden');
    progressWrap.classList.add('hidden');
    form.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function startSurvey() {
    hasStarted = true;
    hero.classList.add('hero-compact');
    heroIntro.classList.add('hidden');
    heroSection.classList.remove('hidden');
    progressWrap.classList.remove('hidden');
    form.classList.remove('hidden');
    showStep(currentStep);
  }
  function showStep(index) {
    currentStep = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((panel, i) => panel.classList.toggle('hidden', i !== currentStep));
    const panel = steps[currentStep];
    panel.querySelector('.btn-next').classList.toggle('hidden', currentStep === steps.length - 1);
    footer.classList.toggle('hidden', currentStep !== steps.length - 1);
    progress.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
    progressText.textContent = currentLanguage === 'en' ? `Question ${currentStep + 1} of ${steps.length}` : `ข้อ ${currentStep + 1} จาก ${steps.length}`;
    updateSectionHeader(panel);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function validateStep(panel) {
    const checkboxName = panel.dataset.checkboxName;
    if (checkboxName && !panel.querySelector(`input[name="${checkboxName}"]:checked`)) {
      const toast = document.getElementById('toast');
      toast.textContent = translateText('กรุณาเลือกอย่างน้อย 1 ข้อก่อนกดต่อไป');
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3000);
      return false;
    }
    const invalid = [...panel.querySelectorAll('input, textarea')].find(control => !control.checkValidity());
    if (invalid) { invalid.reportValidity(); return false; }
    return true;
  }
  steps.forEach((panel, index) => {
    panel.querySelector('.btn-next').addEventListener('click', () => {
      if (validateStep(panel)) showStep(index + 1);
    });
    panel.querySelector('.btn-back').addEventListener('click', () => {
      if (index === 0) showIntro();
      else showStep(index - 1);
    });
  });
  startSurveyBtn.addEventListener('click', startSurvey);
  showIntro();

  form.addEventListener('change', event => {
    if (event.target.name === 'branch') {
      renderTeachers(event.target.value);
      renderAdmins(event.target.value);
      const photoField = document.getElementById('teacherPhotoValue');
      if (photoField) photoField.value = '';
      const adminPhotoField = document.getElementById('adminPhotoValue');
      if (adminPhotoField) adminPhotoField.value = '';
      applyLanguage(currentLanguage);
    }
    if (event.target.name === 'teacher_name') {
      const photoField = document.getElementById('teacherPhotoValue');
      if (photoField) photoField.value = event.target.dataset.photo || '';
    }
    if (event.target.name === 'admin_name') {
      const photoField = document.getElementById('adminPhotoValue');
      if (photoField) photoField.value = event.target.dataset.photo || '';
    }
    if (event.target.name === 'course') {
      const isOther = event.target.value === 'อื่น ๆ';
      const otherField = document.getElementById('courseOtherField');
      const otherInput = document.getElementById('course_other');
      otherField.classList.toggle('hidden', !isOther);
      otherInput.required = isOther;
      if (!isOther) otherInput.value = '';
    }
    if (event.target.name === 'issues' && event.target.value === 'ไม่เคยพบปัญหา' && event.target.checked) {
      form.querySelectorAll('[name="issues"]').forEach(input => { if (input !== event.target) input.checked = false; });
    } else if (event.target.name === 'issues' && event.target.checked) {
      const none = form.querySelector('[name="issues"][value="ไม่เคยพบปัญหา"]');
      if (none) none.checked = false;
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!validateStep(steps[currentStep]) || !form.reportValidity()) return;
    if (SCRIPT_URL.startsWith('PASTE_')) {
      const toast = document.getElementById('toast');
      toast.textContent = translateText('แบบฟอร์มยังไม่ได้ตั้งค่า URL สำหรับรับคำตอบ');
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3500);
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    data.issues = new FormData(form).getAll('issues');
    data.continuation_factors = new FormData(form).getAll('continuation_factors');
    if (data.course === 'อื่น ๆ') {
      data.course_category = 'อื่น ๆ';
      data.course = data.course_other.trim();
    }
    data.submitted_at = new Date().toISOString();
    data.form_name = 'แบบประเมินความพึงพอใจหลังจบคอร์ส CodeLab Thailand';
    const button = document.getElementById('submitBtn');
    button.disabled = true;
    button.textContent = translateText('กำลังส่งแบบประเมิน…');
    try {
      await fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
      form.classList.add('hidden');
      heroSection.classList.add('hidden');
      progressWrap.classList.add('hidden');
      document.getElementById('success').style.display = 'block';
      document.getElementById('success').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (error) {
      button.disabled = false;
      button.textContent = translateText('ส่งแบบประเมิน →');
      const toast = document.getElementById('toast');
      toast.textContent = translateText('ส่งคำตอบไม่สำเร็จ กรุณาลองอีกครั้ง');
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3500);
    }
  });
  function applyLanguage(language) {
    currentLanguage = language;
    localStorage.setItem('codelab_language', language);
    document.documentElement.lang = language;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (heroSection.contains(node)) continue;
      if (!sourceText.has(node)) sourceText.set(node, node.nodeValue);
      const original = sourceText.get(node);
      if (language === 'th') { node.nodeValue = original; continue; }
      const normalized = original.replace(/\s+/g, ' ').trim();
      if (!normalized) continue;
      const leading = original.match(/^\s*/)?.[0] || '';
      const trailing = original.match(/\s*$/)?.[0] || '';
      node.nodeValue = leading + window.surveyTranslate(normalized) + trailing;
    }
    document.querySelectorAll('[placeholder], [aria-label]').forEach(element => {
      if (!sourceAttributes.has(element)) sourceAttributes.set(element, {});
      const originals = sourceAttributes.get(element);
      ['placeholder', 'aria-label'].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        if (originals[attribute] === undefined) originals[attribute] = element.getAttribute(attribute);
        element.setAttribute(attribute, language === 'en' ? window.surveyTranslate(originals[attribute]) : originals[attribute]);
      });
    });
    document.title = language === 'en' ? 'Post-Course Satisfaction Survey | CodeLab Thailand' : 'แบบประเมินหลังจบคอร์ส | CodeLab Thailand';
    document.querySelector('meta[name="description"]').content = language === 'en' ? 'Post-course satisfaction survey for CodeLab Thailand' : 'แบบประเมินความพึงพอใจหลังจบคอร์ส CodeLab Thailand';
    document.querySelectorAll('.lang-button').forEach(button => {
      const active = button.dataset.language === language;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    progressText.textContent = language === 'en' ? `Question ${currentStep + 1} of ${steps.length}` : `ข้อ ${currentStep + 1} จาก ${steps.length}`;
    if (hasStarted) updateSectionHeader(steps[currentStep]);
  }
  document.querySelectorAll('.lang-button').forEach(button => button.addEventListener('click', () => applyLanguage(button.dataset.language)));
  applyLanguage(currentLanguage);
})();

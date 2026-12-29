/* ============================================================
   NPMC — compact home page blocks
   "რა გაწუხებს?"  — tabs: a condition → short explanation → how we help → book / details
   "ნეიროფსიქომოდულაცია" — 4 steps beside the 3D brain (js/brain3d.js) + 6 method tiles
   Text in Georgian, English and Russian; follows the language buttons.
   "დაწვრილებით" opens the existing condition window (openConditionModal in main.js).
   ============================================================ */
(function () {
  'use strict';

  const ORDER = ['anxiety', 'ocd', 'depression', 'panic', 'adhd', 'sleep', 'ptsd', 'phobia'];

  const T = {
    ka: {
      chipsLabel: 'რა გაწუხებს?',
      helpLabel: 'რა გაწუხებს?',
      helpTitle: 'აირჩიეთ — და ნახეთ, როგორ დაგეხმარებით',
      howWeHelp: 'რით გეხმარებით',
      book: 'დაჯავშნე კონსულტაცია',
      details: 'დაწვრილებით',
      note: 'არ ხართ დარწმუნებული? <a href="/screening.html">შეავსეთ 3-წუთიანი უფასო ტესტი →</a>',
      howLabel: 'ნეიროფსიქომოდულაცია',
      howTitle: 'ოთხი ნაბიჯი, ერთი ტვინი — თქვენი',
      stageNote: 'ილუსტრაცია, არა პაციენტის რუკა',
      talk: '„მოდი, ამ ფიქრზე ვისაუბროთ“',
      pause: 'ანიმაციის შეჩერება ან გაგრძელება',
      methodsTitle: 'მეთოდები',
      more: 'დაწვრილებით →',
      steps: [
        ['ვხედავთ', 'QEEG — ტვინის რუკა', '60 წუთი, უმტკივნეულოდ. ვხედავთ, რომელი უბანი მუშაობს ზედმეტად აქტიურად და რომელი — სუსტად. მკურნალობის გეგმა აქედან იწყება.'],
        ['ვცვლით', 'TMS და ფსიქოთერაპია — ერთდროულად', 'მაგნიტური სტიმულაცია თქვენი რუკით შერჩეულ უბანზე მუშაობს. ამავე დროს ფსიქოთერაპევტი გესაუბრებათ იმ ფიქრებსა და ჩვევებზე, რომლებიც გაწუხებთ. TMS — 18 წლიდან.'],
        ['ვამაგრებთ', 'ნეიროფიდბექი — იმავე დღეს', 'TMS-ის შემდეგ ტვინი ვარჯიშობს. ეკრანზე ხედავთ საკუთარი ტვინის აქტივობას და სწავლობთ მის მართვას.'],
        ['ვამოწმებთ', 'განმეორებითი QEEG და კითხვარი', 'სრული კურსი 20 სესიაა. ბოლოს ისევ ვზომავთ და ერთად ვნახულობთ, რა შეიცვალა.'],
      ],
      cond: {
        depression: ['დეპრესია', 'დაქვეითებული განწყობა, ენერგიისა და ინტერესის დაკარგვა. QEEG გვიჩვენებს, რა ხდება ტვინში, და მკურნალობას ამაზე ვაგებთ.', ['TMS — FDA-ს მიერ დაშვებული (2008)', 'ნეიროფიდბექი', 'ფსიქოთერაპია']],
        anxiety: ['შფოთვა', 'მუდმივი დაძაბულობა, ნერვიულობა, სხეულის სიმპტომები. ტვინს ვასწავლით, უფრო მშვიდ რეჟიმში იმუშაოს.', ['ნეიროფიდბექი', 'ფსიქოთერაპია', 'TMS (კვლევებზე დაყრდნობით)']],
        adhd: ['ADHD', 'ყურადღების გაფანტულობა, იმპულსურობა, ჰიპერაქტივობა — ბავშვებსა და მოზრდილებში. ნეიროფიდბექი 6 წლიდან.', ['QEEG დიაგნოსტიკა', 'ნეიროფიდბექი', 'ფსიქოთერაპია']],
        panic: ['პანიკური შეტევები', 'მოულოდნელი შიში, აჩქარებული გულისცემა, ჰაერის უკმარისობა. ვამშვიდებთ ნერვული სისტემის „განგაშის“ რეჟიმს.', ['ნეიროფიდბექი', 'ფსიქოთერაპია', 'TMS (კვლევებზე დაყრდნობით)']],
        ocd: ['OCD', 'აკვიატებული ფიქრები და განმეორებადი ქცევები, რომლებსაც ვერ აკონტროლებთ.', ['TMS — FDA-ს მიერ დაშვებული (2018)', 'ფსიქოთერაპია']],
        sleep: ['ძილის პრობლემები', 'უძილობა, ღამით ხშირი გაღვიძება, დილით დაღლილობა.', ['ნეიროფიდბექი', 'PEMF', 'ფსიქოთერაპია']],
        ptsd: ['PTSD / ტრავმა', 'ტრავმის შემდეგ — კოშმარები, მუდმივი სიფხიზლე, მოგონებებისგან თავის არიდება.', ['ნეიროფიდბექი (Alpha-Theta)', 'EMDR / ფსიქოთერაპია', 'TMS (კვლევებზე დაყრდნობით)']],
        phobia: ['ფობიები', 'ძლიერი შიში კონკრეტული სიტუაციების ან საგნების მიმართ, რომელიც ცხოვრებას ზღუდავს.', ['ფსიქოთერაპია', 'ნეიროფიდბექი']],
      },
      tiles: [
        ['QEEG დიაგნოსტიკა', 'ტვინის ციფრული რუკა — ყველაფრის საწყისი', '/qeeg.html'],
        ['TMS', 'მაგნიტური სტიმულაცია, უმტკივნეულო', '/tms.html'],
        ['ნეიროფიდბექი', 'ტვინის ვარჯიში რეალურ დროში', '/neurofeedback.html'],
        ['ფსიქოთერაპია', 'QEEG-ზე დაფუძნებული: CBT, ACT, EMDR', '/methods.html'],
        ['PEMF', 'რელაქსაცია, სტრესი და ძილი', '/methods.html'],
        ['ფსიქიატრის კონსულტაცია', 'სრული კლინიკური შეფასება', '/#contact'],
      ],
    },
    en: {
      chipsLabel: 'What troubles you?',
      helpLabel: 'What troubles you?',
      helpTitle: 'Choose one — and see how we can help',
      howWeHelp: 'How we help',
      book: 'Book a consultation',
      details: 'Details',
      note: 'Not sure? <a href="/screening.html">Take a free 3-minute test →</a>',
      howLabel: 'Neuropsychomodulation',
      howTitle: 'Four steps, one brain — yours',
      stageNote: 'Illustration, not a patient’s map',
      talk: '“Let’s talk about that thought”',
      pause: 'Pause or resume the animation',
      methodsTitle: 'Methods',
      more: 'Learn more →',
      steps: [
        ['We look', 'QEEG — a map of the brain', '60 minutes, painless. We see which areas work too hard and which too little. The treatment plan starts here.'],
        ['We change', 'TMS and psychotherapy — at the same time', 'Magnetic stimulation works on the area chosen from your map. Meanwhile the psychotherapist talks with you about the thoughts and habits that trouble you. TMS — from age 18.'],
        ['We strengthen', 'Neurofeedback — the same day', 'After TMS the brain trains. You see your own brain activity on a screen and learn to guide it.'],
        ['We check', 'A repeat QEEG and a questionnaire', 'A full course is 20 sessions. At the end we measure again and look together at what has changed.'],
      ],
      cond: {
        depression: ['Depression', 'Low mood, loss of energy and interest. QEEG shows what is happening in the brain, and we build treatment on it.', ['TMS — FDA-cleared (2008)', 'Neurofeedback', 'Psychotherapy']],
        anxiety: ['Anxiety', 'Constant tension, worry, physical symptoms. We train the brain to work in a calmer mode.', ['Neurofeedback', 'Psychotherapy', 'TMS (research-based)']],
        adhd: ['ADHD', 'Distractibility, impulsivity, hyperactivity — in children and adults. Neurofeedback from age 6.', ['QEEG diagnostics', 'Neurofeedback', 'Psychotherapy']],
        panic: ['Panic attacks', 'Sudden fear, racing heart, shortness of breath. We calm the nervous system’s “alarm” mode.', ['Neurofeedback', 'Psychotherapy', 'TMS (research-based)']],
        ocd: ['OCD', 'Intrusive thoughts and repetitive behaviours that feel impossible to control.', ['TMS — FDA-cleared (2018)', 'Psychotherapy']],
        sleep: ['Sleep problems', 'Insomnia, waking up at night, tired in the morning.', ['Neurofeedback', 'PEMF', 'Psychotherapy']],
        ptsd: ['PTSD / trauma', 'After trauma — nightmares, constant alertness, avoiding memories.', ['Neurofeedback (Alpha-Theta)', 'EMDR / psychotherapy', 'TMS (research-based)']],
        phobia: ['Phobias', 'Strong fear of specific situations or objects that limits your life.', ['Psychotherapy', 'Neurofeedback']],
      },
      tiles: [
        ['QEEG diagnostics', 'A digital brain map — where everything starts', '/qeeg.html'],
        ['TMS', 'Magnetic stimulation, painless', '/tms.html'],
        ['Neurofeedback', 'Brain training in real time', '/neurofeedback.html'],
        ['Psychotherapy', 'QEEG-guided: CBT, ACT, EMDR', '/methods.html'],
        ['PEMF', 'Relaxation, stress and sleep', '/methods.html'],
        ['Psychiatrist consultation', 'A full clinical assessment', '/#contact'],
      ],
    },
    ru: {
      chipsLabel: 'Что вас беспокоит?',
      helpLabel: 'Что вас беспокоит?',
      helpTitle: 'Выберите — и узнайте, как мы поможем',
      howWeHelp: 'Чем мы помогаем',
      book: 'Записаться на консультацию',
      details: 'Подробнее',
      note: 'Не уверены? <a href="/screening.html">Пройдите бесплатный 3-минутный тест →</a>',
      howLabel: 'Нейропсихомодуляция',
      howTitle: 'Четыре шага, один мозг — ваш',
      stageNote: 'Иллюстрация, не карта пациента',
      talk: '«Давайте поговорим об этой мысли»',
      pause: 'Остановить или продолжить анимацию',
      methodsTitle: 'Методы',
      more: 'Подробнее →',
      steps: [
        ['Видим', 'QEEG — карта мозга', '60 минут, безболезненно. Видим, какие зоны работают слишком активно, а какие — слабо. С этого начинается план лечения.'],
        ['Меняем', 'ТМС и психотерапия — одновременно', 'Магнитная стимуляция действует на зону, выбранную по вашей карте. В это же время психотерапевт говорит с вами о мыслях и привычках, которые вас беспокоят. ТМС — с 18 лет.'],
        ['Закрепляем', 'Нейробиоуправление — в тот же день', 'После ТМС мозг тренируется. На экране вы видите активность своего мозга и учитесь ею управлять.'],
        ['Проверяем', 'Повторный QEEG и опросник', 'Полный курс — 20 сеансов. В конце мы измеряем снова и вместе смотрим, что изменилось.'],
      ],
      cond: {
        depression: ['Депрессия', 'Сниженное настроение, потеря энергии и интереса. QEEG показывает, что происходит в мозге, и на этом мы строим лечение.', ['ТМС — разрешено FDA (2008)', 'Нейробиоуправление', 'Психотерапия']],
        anxiety: ['Тревога', 'Постоянное напряжение, беспокойство, телесные симптомы. Учим мозг работать в более спокойном режиме.', ['Нейробиоуправление', 'Психотерапия', 'ТМС (по данным исследований)']],
        adhd: ['СДВГ', 'Рассеянность, импульсивность, гиперактивность — у детей и взрослых. Нейробиоуправление с 6 лет.', ['QEEG-диагностика', 'Нейробиоуправление', 'Психотерапия']],
        panic: ['Панические атаки', 'Внезапный страх, учащённое сердцебиение, нехватка воздуха. Успокаиваем «тревожный» режим нервной системы.', ['Нейробиоуправление', 'Психотерапия', 'ТМС (по данным исследований)']],
        ocd: ['ОКР', 'Навязчивые мысли и повторяющиеся действия, которые трудно контролировать.', ['ТМС — разрешено FDA (2018)', 'Психотерапия']],
        sleep: ['Проблемы со сном', 'Бессонница, частые пробуждения ночью, усталость утром.', ['Нейробиоуправление', 'PEMF', 'Психотерапия']],
        ptsd: ['ПТСР / травма', 'После травмы — кошмары, постоянная настороженность, избегание воспоминаний.', ['Нейробиоуправление (Alpha-Theta)', 'EMDR / психотерапия', 'ТМС (по данным исследований)']],
        phobia: ['Фобии', 'Сильный страх определённых ситуаций или предметов, который ограничивает жизнь.', ['Психотерапия', 'Нейробиоуправление']],
      },
      tiles: [
        ['QEEG-диагностика', 'Цифровая карта мозга — с неё всё начинается', '/qeeg.html'],
        ['ТМС', 'Магнитная стимуляция, безболезненно', '/tms.html'],
        ['Нейробиоуправление', 'Тренировка мозга в реальном времени', '/neurofeedback.html'],
        ['Психотерапия', 'На основе QEEG: КПТ, ACT, EMDR', '/methods.html'],
        ['PEMF', 'Расслабление, стресс и сон', '/methods.html'],
        ['Консультация психиатра', 'Полная клиническая оценка', '/#contact'],
      ],
    },
  };

  const ICONS = [
    '<circle cx="12" cy="12" r="9"/><path d="M8 12c0-2.2 1.8-4 4-4s4 1.8 4 4M12 12v5"/>',
    '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    '<path d="M3 12h3l2-5 4 10 2-5h7"/>',
    '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 7"/>',
    '<path d="M4 12a8 8 0 0 1 16 0M7 12a5 5 0 0 1 10 0M10 12a2 2 0 0 1 4 0"/>',
    '<path d="M9 3h6v4H9zM5 7h14v14H5z"/><path d="M12 11v6M9 14h6"/>',
  ];
  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  let current = 'anxiety';

  function lang() {
    try { return localStorage.getItem('npmc-lang') || document.documentElement.lang || 'ka'; } catch (e) { return document.documentElement.lang || 'ka'; }
  }
  const t = () => T[lang()] || T.ka;
  const set = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };

  function renderPanel() {
    const L = t(); const c = L.cond[current];
    set('.help__panel', `
      <h3 class="help__panel-title">${c[0]}</h3>
      <p class="help__panel-text">${c[1]}</p>
      <div class="help__panel-label">${L.howWeHelp}</div>
      <ul class="help__methods">${c[2].map(m => `<li>${m}</li>`).join('')}</ul>
      <div class="help__actions">
        <button type="button" class="btn btn--primary help__details">${L.details} →</button>
      </div>`);
    document.querySelectorAll('.help__tab').forEach(b => {
      const on = b.dataset.cond === current;
      b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      // Phone: the tabs scroll sideways — bring the chosen one into view (without moving the page).
      const row = b.parentElement;
      if (on && row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - 16, behavior: 'smooth' });
    });
  }

  function render() {
    const L = t();
    set('.hero-chips__label', L.chipsLabel);
    set('.hero-chips__list', ORDER.map(k => `<button type="button" class="hero-chip" data-cond="${k}">${L.cond[k][0]}</button>`).join(''));
    set('[data-h="helpLabel"]', L.helpLabel);
    set('[data-h="helpTitle"]', L.helpTitle);
    set('.help__tabs', ORDER.map(k => `<button type="button" class="help__tab" role="tab" data-cond="${k}">${L.cond[k][0]}</button>`).join(''));
    set('[data-h="note"]', L.note);
    set('[data-h="book"]', L.book);
    set('[data-h="howLabel"]', L.howLabel);
    set('[data-h="howTitle"]', L.howTitle);
    set('[data-h="methodsTitle"]', L.methodsTitle);
    set('[data-h="stageNote"]', L.stageNote);
    set('[data-h="talk"]', L.talk);
    set('.method__steps', L.steps.map((s, i) => `<li class="method__step"><span class="method__num">${i + 1} / ${L.steps.length}</span><h3>${s[0]}</h3><h4>${s[1]}</h4><p>${s[2]}</p></li>`).join(''));
    const pause = document.querySelector('.motion-btn');
    if (pause) pause.setAttribute('aria-label', L.pause);
    document.dispatchEvent(new CustomEvent('npmc:steps'));
    set('.how__tiles', L.tiles.map((x, i) => `<a class="how__tile" href="${x[2]}"><span class="ico">${svg(ICONS[i])}</span><span><strong>${x[0]}</strong><small>${x[1]}</small></span></a>`).join(''));
    renderPanel();
    // Testimonial avatars follow the translated names.
    document.querySelectorAll('.testi-avatar').forEach(a => {
      const author = a.closest('.testi-author');
      const name = author && author.querySelector('.testi-name');
      if (name && name.textContent.trim()) { const ch = name.textContent.trim().charAt(0); a.textContent = /[ა-ჿ]/.test(ch) ? ch : ch.toUpperCase(); }
    });
  }

  document.addEventListener('click', (e) => {
    const chip = e.target.closest('.hero-chip, .help__tab');
    if (chip) {
      current = chip.dataset.cond;
      renderPanel();
      if (chip.classList.contains('hero-chip')) {
        const help = document.getElementById('help');
        if (help) help.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (e.target.closest('.help__details') && typeof window.openConditionModal === 'function') {
      window.openConditionModal(current);
      return;
    }
    if (e.target.closest('.lang-btn')) setTimeout(render, 80);
  });

  render();
})();

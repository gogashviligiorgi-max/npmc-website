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
      chipsLabel: 'რა გაწუხებთ?',
      helpLabel: 'რა გაწუხებთ?',
      helpTitle: 'აირჩიეთ თემა და ნახეთ, როგორ შეგვიძლია დაგეხმაროთ',
      howWeHelp: 'რით გეხმარებით',
      book: 'დაჯავშნეთ კონსულტაცია',
      details: 'დაწვრილებით',
      note: 'არ ხართ დარწმუნებული? <a href="/screening.html">შეავსეთ 3-წუთიანი უფასო ტესტი →</a>',
      howLabel: 'როგორ ვმუშაობთ',
      howTitle: 'ნეიროფსიქომოდულაციის ოთხი ეტაპი',
      howLead: 'ნეიროფსიქომოდულაცია აერთიანებს ტვინის რუკას, მაგნიტურ სტიმულაციას, ფსიქოთერაპიასა და ნეიროფიდბექს ერთ პროგრამაში.',
      originLabel: 'ქართულ-ამერიკული კლინიკა',
      originTitle: 'ამერიკული გამოცდილება — ქართული მენტალური ჯანმრთელობისთვის',
      originText: 'ფსიქოთერაპიას დოქტორი აზა მანთაშაშვილი ატარებს. მისი კლინიკური გამოცდილება <span class="nw">ნიუ-იორკსა</span> და თბილისს აერთიანებს.',
      stageNote: 'ილუსტრაცია, არა პაციენტის რუკა',
      pause: 'ანიმაციის შეჩერება ან გაგრძელება',
      methodsTitle: 'მეთოდები',
      more: 'დაწვრილებით →',
      steps: [
        ['ტვინის კვლევა QEEG-ით', 'კვლევა უმტკივნეულოა და 60 წუთს გრძელდება. ვადგენთ თქვენი ტვინის აქტივობის რუკას. ამ რუკის მიხედვით ვარჩევთ უბანს მაგნიტური სტიმულაციისთვის.'],
        ['TMS და ფსიქოთერაპია ერთად', 'ტვინის შერჩეულ უბანზე მაგნიტურ სტიმულაციას (TMS) ვატარებთ. ამავე დროს თერაპევტთან ერთად მუშაობთ იმ აზრებსა და ჩვევებზე, რომლებიც ყოველდღიურ ცხოვრებაში ხელს გიშლით.'],
        ['ნეიროფიდბექი იმავე დღეს', 'TMS-ის შემდეგ ტვინს ნეიროფიდბექით ავარჯიშებთ. ვარჯიშის მიზანია თერაპიის დროს ნასწავლის განმტკიცება.'],
        ['შედეგის შეფასება', 'სრული კურსი 20 პროცედურას მოიცავს. კურსის ბოლოს თქვენ ავსებთ კითხვარს, ჩვენ კი QEEG-ს ვიმეორებთ. ასე ვაფასებთ, რა შეიცვალა.'],
      ],
      cond: {
        depression: ['დეპრესია', 'თავს დათრგუნულად გრძნობთ და ენერგია გაკლიათ. ნაკლებად გაინტერესებთ ის, რაც ადრე გსიამოვნებდათ.', ['TMS — FDA-ს მიერ დაშვებული (2008)', 'ნეიროფიდბექი', 'ფსიქოთერაპია']],
        anxiety: ['შფოთვა', 'ხშირად ნერვიულობთ და მოდუნება გიჭირთ. დაძაბულობას სხეულშიც გრძნობთ.', ['ნეიროფიდბექი', 'ფსიქოთერაპია', 'TMS (კვლევებზე დაყრდნობით)']],
        adhd: ['ADHD', 'ადვილად გეფანტებათ ყურადღება. ზოგჯერ დაუფიქრებლად მოქმედებთ ან ერთ ადგილზე გაჩერება გიჭირთ. ეს სირთულეები ბავშვებსაც აქვთ და ზრდასრულებსაც.', ['QEEG დიაგნოსტიკა', 'ნეიროფიდბექი', 'ფსიქოთერაპია'], 'ყურადღების დეფიციტისა და ჰიპერაქტივობის აშლილობა (ADHD)'],
        panic: ['პანიკური შეტევები', 'უეცრად ძლიერი შიში გეუფლებათ. გული სწრაფად გიცემთ და გრძნობთ, რომ ჰაერი არ გყოფნით.', ['ნეიროფიდბექი', 'ფსიქოთერაპია', 'TMS (კვლევებზე დაყრდნობით)']],
        ocd: ['OCD', 'შემაწუხებელი ფიქრები ხშირად გიბრუნდებათ. ზოგჯერ გრძნობთ, რომ ერთი და იგივე მოქმედება ისევ და ისევ უნდა გაიმეოროთ.', ['TMS — FDA-ს მიერ დაშვებული (2018)', 'ფსიქოთერაპია'], 'ობსესიურ-კომპულსიური აშლილობა (OCD)'],
        sleep: ['ძილის პრობლემები', 'ჩაძინება გიჭირთ ან ღამით ხშირად გეღვიძებათ. დილით თავს დაღლილად გრძნობთ.', ['ნეიროფიდბექი', 'PEMF', 'ფსიქოთერაპია']],
        ptsd: ['PTSD / ტრავმა', 'ტრავმის შემდეგ კოშმარები გაწუხებთ ან სულ ფხიზლად ხართ. შესაძლოა, თავს არიდებდეთ ყველაფერს, რაც მომხდარს გახსენებთ.', ['ნეიროფიდბექი (Alpha-Theta)', 'EMDR / ფსიქოთერაპია', 'TMS (კვლევებზე დაყრდნობით)'], 'პოსტტრავმული სტრესული აშლილობა (PTSD) და ტრავმა'],
        phobia: ['ფობიები', 'კონკრეტული საგანი ან სიტუაცია ისე გაშინებთ, რომ ამის გამო ყოველდღიურ გეგმებს ცვლით.', ['ფსიქოთერაპია', 'ნეიროფიდბექი']],
      },
      tiles: [
        ['QEEG', 'ტვინის აქტივობის ციფრული რუკა', '/qeeg.html'],
        ['TMS', 'ტრანსკრანიული მაგნიტური სტიმულაცია 18 წლიდან', '/tms.html'],
        ['ნეიროფიდბექი', 'ტვინის ვარჯიში რეალურ დროში 6 წლიდან', '/neurofeedback.html'],
        ['ფსიქოთერაპია', 'QEEG-ზე დაფუძნებული CBT, ACT და EMDR', '/methods.html'],
        ['PEMF', 'მოდუნება, სტრესის მართვა და ძილის გაუმჯობესება', '/methods.html'],
        ['ფსიქიატრის კონსულტაცია', 'თქვენი მდგომარეობის სრული კლინიკური შეფასება', '/#contact'],
      ],
    },
    en: {
      chipsLabel: 'What’s troubling you?',
      helpLabel: 'What’s troubling you?',
      helpTitle: 'Choose a topic to see how we can help',
      howWeHelp: 'How we help',
      book: 'Book a consultation',
      details: 'Details',
      note: 'Not sure? <a href="/screening.html">Take a free 3-minute test →</a>',
      howLabel: 'How we work',
      howTitle: 'The four stages of neuropsychomodulation',
      howLead: 'Neuropsychomodulation combines brain mapping, magnetic stimulation, psychotherapy and neurofeedback in one programme.',
      originLabel: 'A Georgian-American clinic',
      originTitle: 'American experience for mental health in Georgia',
      originText: 'Psychotherapy is led by Dr. Aza Mantasashvili, whose clinical experience spans New York and Tbilisi.',
      stageNote: 'Illustration, not a patient’s map',
      pause: 'Pause or resume the animation',
      methodsTitle: 'Our methods',
      more: 'Learn more →',
      steps: [
        ['QEEG brain mapping', 'This painless test takes 60 minutes. We map your brain activity and use the map to choose the area for magnetic stimulation.'],
        ['TMS with psychotherapy', 'We apply magnetic stimulation (TMS) to the selected area. At the same time, you work with a therapist on thoughts and habits that get in the way of daily life.'],
        ['Same-day neurofeedback', 'After TMS, you train your brain with neurofeedback. The goal is to reinforce what you’ve learned in therapy.'],
        ['Reviewing your progress', 'A full course includes 20 sessions. At the end, you complete a questionnaire and we repeat the QEEG to see what has changed.'],
      ],
      cond: {
        depression: ['Depression', 'You often feel low and have little energy. Things you used to enjoy may no longer interest you.', ['TMS — FDA-cleared (2008)', 'Neurofeedback', 'Psychotherapy']],
        anxiety: ['Anxiety', 'You often feel worried and find it hard to relax. You may feel the tension in your body, too.', ['Neurofeedback', 'Psychotherapy', 'TMS (research-based)']],
        adhd: ['ADHD', 'You get distracted easily. You may act without thinking or find it hard to sit still. Both children and adults can experience this.', ['QEEG diagnostics', 'Neurofeedback', 'Psychotherapy'], 'Attention-deficit/hyperactivity disorder (ADHD)'],
        panic: ['Panic attacks', 'Suddenly, you feel intense fear. Your heart races and you feel like you can’t get enough air.', ['Neurofeedback', 'Psychotherapy', 'TMS (research-based)']],
        ocd: ['OCD', 'Unwanted thoughts keep coming back. You may feel a strong urge to repeat the same action over and over.', ['TMS — FDA-cleared (2018)', 'Psychotherapy'], 'Obsessive-compulsive disorder (OCD)'],
        sleep: ['Sleep problems', 'You have trouble falling asleep or you wake up often during the night. You still feel tired in the morning.', ['Neurofeedback', 'PEMF', 'Psychotherapy']],
        ptsd: ['PTSD / trauma', 'After a traumatic experience, you may have nightmares or feel constantly on guard. You may avoid reminders of what happened.', ['Neurofeedback (Alpha-Theta)', 'EMDR / psychotherapy', 'TMS (research-based)'], 'Post-traumatic stress disorder (PTSD) and trauma'],
        phobia: ['Phobias', 'A particular object or situation frightens you so much that you change your daily plans to avoid it.', ['Psychotherapy', 'Neurofeedback']],
      },
      tiles: [
        ['QEEG', 'A digital map of your brain activity', '/qeeg.html'],
        ['TMS', 'Transcranial magnetic stimulation from age 18', '/tms.html'],
        ['Neurofeedback', 'Real-time brain training from age 6', '/neurofeedback.html'],
        ['Psychotherapy', 'CBT, ACT and EMDR informed by your QEEG', '/methods.html'],
        ['PEMF', 'Relaxation, stress management and better sleep', '/methods.html'],
        ['Psychiatric consultation', 'A full clinical assessment', '/#contact'],
      ],
    },
    ru: {
      chipsLabel: 'Что вас беспокоит?',
      helpLabel: 'Что вас беспокоит?',
      helpTitle: 'Выберите тему и узнайте, как мы можем помочь',
      howWeHelp: 'Чем мы помогаем',
      book: 'Записаться на консультацию',
      details: 'Подробнее',
      note: 'Не уверены? <a href="/screening.html">Пройдите бесплатный 3-минутный тест →</a>',
      howLabel: 'Как мы работаем',
      howTitle: 'Четыре этапа нейропсихомодуляции',
      howLead: 'Нейропсихомодуляция объединяет карту мозга, магнитную стимуляцию, психотерапию и нейрофидбек в одной программе.',
      originLabel: 'Грузино-американская клиника',
      originTitle: 'Американский опыт для психического здоровья в Грузии',
      originText: 'Психотерапию проводит <span class="nw">д-р</span> Аза Манташашвили, специалист с клиническим опытом в <span class="nw">Нью-Йорке</span> и Тбилиси.',
      stageNote: 'Иллюстрация, не карта пациента',
      pause: 'Остановить или продолжить анимацию',
      methodsTitle: 'Наши методы',
      more: 'Подробнее →',
      steps: [
        ['Карта мозга по данным QEEG', 'Исследование проходит без боли и занимает 60 минут. Мы составляем карту активности мозга и по ней выбираем участок для магнитной стимуляции.'],
        ['ТМС и психотерапия вместе', 'Мы проводим магнитную стимуляцию (ТМС) выбранного участка мозга. В это время вы работаете с психотерапевтом над мыслями и привычками, которые мешают вам в повседневной жизни.'],
        ['Нейрофидбэк в тот же день', 'После ТМС вы тренируете мозг с помощью нейрофидбэка. Цель тренировки — закрепить то, чему вы научились во время психотерапии.'],
        ['Оценка результатов', 'Полный курс включает 20 процедур. В конце курса вы заполняете анкету. Мы повторяем QEEG и оцениваем, что изменилось.'],
      ],
      cond: {
        depression: ['Депрессия', 'У вас часто подавленное настроение и мало сил. То, что раньше радовало, теперь вызывает меньше интереса.', ['ТМС — разрешено FDA (2008)', 'Нейрофидбэк', 'Психотерапия']],
        anxiety: ['Тревога', 'Вы часто тревожитесь, вам трудно расслабиться. Напряжение ощущается и в теле.', ['Нейрофидбэк', 'Психотерапия', 'ТМС (по данным исследований)']],
        adhd: ['СДВГ', 'Вы легко отвлекаетесь. Вам бывает трудно усидеть на месте. Иногда вы действуете импульсивно. С этим сталкиваются и дети, и взрослые.', ['QEEG-диагностика', 'Нейрофидбэк', 'Психотерапия'], 'Синдром дефицита внимания и гиперактивности (СДВГ)'],
        panic: ['Панические атаки', 'Вас внезапно охватывает сильный страх. Сердце бьётся чаще, и кажется, что не хватает воздуха.', ['Нейрофидбэк', 'Психотерапия', 'ТМС (по данным исследований)']],
        ocd: ['ОКР', 'Навязчивые мысли возвращаются снова и снова. Иногда вы чувствуете, что должны повторять одно и то же действие.', ['ТМС — разрешено FDA (2018)', 'Психотерапия'], 'Обсессивно-компульсивное расстройство (ОКР)'],
        sleep: ['Проблемы со сном', 'Вам трудно заснуть или вы часто просыпаетесь ночью. Утром вы всё ещё чувствуете усталость.', ['Нейрофидбэк', 'PEMF', 'Психотерапия']],
        ptsd: ['ПТСР / травма', 'После травмы вам могут сниться кошмары. Возможно, вы всё время настороже и избегаете того, что напоминает о случившемся.', ['Нейрофидбэк (Alpha-Theta)', 'EMDR / психотерапия', 'ТМС (по данным исследований)'], 'Посттравматическое стрессовое расстройство (ПТСР) и травма'],
        phobia: ['Фобии', 'Определённый предмет или ситуация вызывают такой сильный страх, что вам приходится менять повседневные планы.', ['Психотерапия', 'Нейрофидбэк']],
      },
      tiles: [
        ['QEEG', 'Цифровая карта активности мозга', '/qeeg.html'],
        ['ТМС', 'Транскраниальная магнитная стимуляция с 18 лет', '/tms.html'],
        ['Нейрофидбэк', 'Тренировка мозга в реальном времени с 6 лет', '/neurofeedback.html'],
        ['Психотерапия', 'КПТ, ACT и EMDR с учётом данных QEEG', '/methods.html'],
        ['PEMF', 'Расслабление, снижение стресса и улучшение сна', '/methods.html'],
        ['Консультация психиатра', 'Полная клиническая оценка вашего состояния', '/#contact'],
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
      <h3 class="help__panel-title">${c[3] || c[0]}</h3>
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
    ['howLead', 'originLabel', 'originTitle', 'originText'].forEach(k => set(`[data-h="${k}"]`, L[k]));
    set('[data-h="methodsTitle"]', L.methodsTitle);
    set('[data-h="stageNote"]', L.stageNote);
    set('.method__steps', L.steps.map((s, i) => `<li class="method__step"><span class="method__num">${i + 1} / ${L.steps.length}</span><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join(''));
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

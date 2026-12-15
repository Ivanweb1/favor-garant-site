// ФАВОР-ГАРАНТ — главная: меню «Продукция», мобильное меню, демо-отправка формы.

(function () {
  const header = document.querySelector('.header');

  // Выпадающее меню «Продукция»: открывается по клику и при наведении на десктопе
  const megaToggle = document.querySelector('.nav__toggle');
  const mega = document.getElementById('mega');
  let closeTimer;
  let openedByHoverAt = 0;

  function setMega(open) {
    megaToggle.setAttribute('aria-expanded', String(open));
    mega.hidden = !open;
  }

  megaToggle.addEventListener('click', () => {
    // если меню только что открылось по ховеру, первый клик не должен его захлопывать
    if (!mega.hidden && Date.now() - openedByHoverAt < 450) return;
    setMega(mega.hidden);
  });

  const hoverZone = [megaToggle.closest('.nav__item'), mega];
  hoverZone.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      if (!window.matchMedia('(hover: hover)').matches) return;
      clearTimeout(closeTimer);
      if (mega.hidden) {
        openedByHoverAt = Date.now();
        setMega(true);
      }
    });
    el.addEventListener('mouseleave', () => {
      if (!window.matchMedia('(hover: hover)').matches) return;
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => setMega(false), 260);
    });
  });

  // если перевели курсор на соседние пункты меню («Услуги», «О компании» и др.) — закрываем «Продукцию» сразу
  document.querySelectorAll('.nav__item').forEach((item) => {
    if (item.contains(megaToggle)) return;
    item.addEventListener('mouseenter', () => {
      if (!mega.hidden) {
        clearTimeout(closeTimer);
        setMega(false);
      }
    });
  });

  mega.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMega(false);
  });


  // Слева разделы — справа подразделы выбранного: переключение наведением и фокусом
  const megaCats = [...mega.querySelectorAll('.mega__cat')];
  const megaPanels = [...mega.querySelectorAll('.mega__panel')];
  function showCat(key) {
    megaCats.forEach((cat) => cat.classList.toggle('is-active', cat.dataset.cat === key));
    megaPanels.forEach((panel) => { panel.hidden = panel.dataset.panel !== key; });
  }
  megaCats.forEach((cat) => {
    cat.addEventListener('mouseenter', () => showCat(cat.dataset.cat));
    cat.addEventListener('focus', () => showCat(cat.dataset.cat));
  });

  // Подразделы в витрине каталога — одной строкой: что не влезло, прячем в чип «Ещё N»
  function fitModels(panel) {
    const list = panel.querySelector('.showcase__body > .card__models');
    if (!list) return;
    list.querySelectorAll('.models__more').forEach((el) => el.remove());
    const items = [...list.children];
    items.forEach((li) => { li.hidden = false; });
    // на узких экранах строка переносится — прятать нечего
    if (getComputedStyle(list).flexWrap !== 'nowrap' || list.scrollWidth <= list.clientWidth) return;
    const more = document.createElement('li');
    more.className = 'models__more';
    const link = document.createElement('a');
    link.href = '#catalog';
    more.appendChild(link);
    list.appendChild(more);
    for (let i = items.length - 1; i > 0; i--) {
      items[i].hidden = true;
      link.textContent = 'Ещё ' + (items.length - i);
      if (list.scrollWidth <= list.clientWidth) return;
    }
  }
  const fitVisibleModels = () => document.querySelectorAll('.showcase__panel:not([hidden])').forEach(fitModels);
  fitVisibleModels();
  document.fonts && document.fonts.ready.then(fitVisibleModels);
  let fitTimer;
  window.addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitVisibleModels, 150); });

  // Вкладки: «Каталог» и «Решения для заказчиков» — каждый список вкладок переключается сам по себе
  const hoverMedia = window.matchMedia('(hover: hover) and (min-width: 1081px)');
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    function selectTab(tab) {
      tabs.forEach((t) => {
        const on = t === tab;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panel.hidden = !on;
        if (on) fitModels(panel);
      });
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        selectTab(tab);
        // на телефоне вкладки каталога листаются строкой — подтягиваем выбранную в зону видимости
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      });
      // разделы каталога на десктопе переключаются наведением, как в меню «Продукция»
      if (list.classList.contains('showcase__tabs')) {
        tab.addEventListener('mouseenter', () => {
          if (hoverMedia.matches && tab.getAttribute('aria-selected') !== 'true') selectTab(tab);
        });
      }
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        selectTab(next);
        next.focus();
      });
    });
  });

  // Бегущая строка логотипов: вторая копия списка для бесшовной прокрутки
  const marqueeTrack = document.querySelector('.marquee__track');
  if (marqueeTrack) {
    const copy = marqueeTrack.firstElementChild.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('img').forEach((img) => { img.alt = ''; });
    marqueeTrack.appendChild(copy);
  }

  // Мобильное меню
  const burger = document.querySelector('.burger');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMobile(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileMenu.hidden = !open;
  }

  burger.addEventListener('click', () => setMobile(mobileMenu.hidden));
  mobileMenu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMobile(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    setMega(false);
    setMobile(false);
  });

  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) {
      setMega(false);
      setMobile(false);
    }
  });

  // Галерея первого экрана: автосмена, стрелки, свайп, пауза при наведении
  const gallery = document.querySelector('.gallery');
  if (gallery) {
    const slides = [...gallery.querySelectorAll('.gallery__slide')];
    const caption = gallery.querySelector('.gallery__caption');
    const captionText = gallery.querySelector('.gallery__caption-text');
    const progress = gallery.querySelector('.gallery__progress');
    const SLIDE_TIME = 6000;
    const autoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0;
    let timer;

    const canPlayVideo = () => window.matchMedia('(min-width: 768px)').matches
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      && !(navigator.connection && navigator.connection.saveData);
    const slideTime = (i) => Number(slides[i].dataset.time) || SLIDE_TIME;
    slides.forEach((slide) => slide.querySelectorAll('video').forEach((v) => { v.muted = true; }));

    // первый экран: фото должно быть видно минимум на 80% — CSS берёт высоту блока с заголовком
    const hero = gallery.closest('.hero');
    const heroTop = hero && hero.querySelector('.hero__top');
    if (heroTop) {
      const setHeroTop = () => {
        const top = heroTop.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
        hero.style.setProperty('--hero-top', Math.round(top) + 'px');
      };
      setHeroTop();
      window.addEventListener('resize', setHeroTop);
      if (document.fonts) document.fonts.ready.then(setHeroTop);
    }
    const bars = slides.map(() => {
      const bar = document.createElement('span');
      bar.className = 'gallery__bar';
      bar.appendChild(document.createElement('span'));
      progress.appendChild(bar);
      return bar;
    });

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === current);
        // подгружаем следующий слайд заранее
        const img = slide.querySelector('img');
        if (img && i === (current + 1) % slides.length) img.loading = 'eager';
        // видео-слайд: играет, только пока он на экране; на телефоне и при «меньше движения» — заставка
        const video = slide.querySelector('video');
        if (video) {
          if (i === current && canPlayVideo()) {
            if (!video.getAttribute('src')) video.src = video.dataset.src;
            video.currentTime = 0;
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      });
      bars.forEach((bar, i) => {
        bar.classList.remove('is-active');
        bar.classList.toggle('is-done', i < current);
      });
      gallery.style.setProperty('--slide-time', slideTime(current) + 'ms');
      void bars[current].offsetWidth; // перезапуск анимации полоски
      if (autoplay) bars[current].classList.add('is-active');
      captionText.textContent = slides[current].dataset.caption;
      caption.href = slides[current].dataset.href;
      schedule();
    }

    function schedule() {
      clearTimeout(timer);
      if (!autoplay || gallery.classList.contains('is-paused')) return;
      timer = setTimeout(() => show(current + 1), slideTime(current));
    }

    gallery.querySelector('.gallery__btn--prev').addEventListener('click', () => show(current - 1));
    gallery.querySelector('.gallery__btn--next').addEventListener('click', () => show(current + 1));

    gallery.addEventListener('mouseenter', () => { gallery.classList.add('is-paused'); clearTimeout(timer); });
    gallery.addEventListener('mouseleave', () => { gallery.classList.remove('is-paused'); show(current); });

    let startX = null;
    gallery.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    gallery.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    });

    show(0);
  }

  // Слайдер «Наши работы»: стрелки, сегменты под лентой, перетаскивание мышью
  const worksTrack = document.querySelector('.works__track');
  if (worksTrack) {
    const cards = [...worksTrack.querySelectorAll('.work')];
    const prevBtn = document.querySelector('.works__btn--prev');
    const nextBtn = document.querySelector('.works__btn--next');
    const dotsBox = document.querySelector('.works__dots');

    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const maxScroll = () => worksTrack.scrollWidth - worksTrack.clientWidth;

    const dots = cards.map((card, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'works__dot';
      dot.setAttribute('aria-label', 'Работа ' + (i + 1) + ': ' + card.querySelector('.work__title').textContent);
      dot.addEventListener('click', () => {
        worksTrack.scrollTo({ left: Math.min(maxScroll(), card.offsetLeft - cards[0].offsetLeft), behavior: 'smooth' });
      });
      dotsBox.appendChild(dot);
      return dot;
    });

    function update() {
      const max = maxScroll();
      const left = worksTrack.scrollLeft;
      // закрашиваем работы, которые видны на экране хотя бы наполовину
      const view = worksTrack.getBoundingClientRect();
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const shown = Math.min(r.right, view.right) - Math.max(r.left, view.left);
        dots[i].classList.toggle('is-visible', shown > r.width / 2);
      });
      prevBtn.disabled = left <= 4;
      nextBtn.disabled = left >= max - 4;
    }

    prevBtn.addEventListener('click', () => worksTrack.scrollBy({ left: -step(), behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => worksTrack.scrollBy({ left: step(), behavior: 'smooth' }));
    worksTrack.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    // перетаскивание мышью; на тач-устройствах лента листается нативно
    let dragX = null;
    let dragLeft = 0;
    let moved = false;
    worksTrack.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragX = e.clientX;
      dragLeft = worksTrack.scrollLeft;
      moved = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      if (!moved && Math.abs(dx) < 5) return;
      moved = true;
      worksTrack.classList.add('is-dragging');
      worksTrack.scrollLeft = dragLeft - dx;
    });
    window.addEventListener('pointerup', () => {
      if (dragX === null) return;
      dragX = null;
      if (!moved) return;
      // после отпускания доводим до ближайшей карточки
      const target = Math.min(maxScroll(), Math.round(worksTrack.scrollLeft / step()) * step());
      worksTrack.classList.remove('is-dragging');
      worksTrack.scrollTo({ left: target, behavior: 'smooth' });
    });
    // клик по карточке после перетаскивания не считается переходом
    worksTrack.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);

    update();
  }

  // Имя прикреплённого файла
  const setFileName = (input) => {
    const box = input.closest('.file');
    box.querySelector('.file__name').textContent = input.files.length ? input.files[0].name : 'Файл не выбран';
    box.classList.toggle('has-file', input.files.length > 0);
  };
  document.querySelectorAll('.file__input:not([multiple])').forEach((input) => {
    input.addEventListener('change', () => setFileName(input));
  });

  // Выпадающий список в стилистике сайта поверх обычного select: select скрыт и хранит значение для формы
  document.querySelectorAll('select.field__input, select.feed__select').forEach((select) => {
    const options = [...select.options].filter((o) => o.value !== '' || o.index > 0);
    const placeholder = select.options[0].value === '' ? select.options[0].textContent : '';
    const wrap = document.createElement('div');
    wrap.className = 'select';
    select.parentNode.insertBefore(wrap, select);
    wrap.appendChild(select);
    select.hidden = true;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = (select.classList.contains('feed__select') ? 'feed__select' : 'field__input') + ' select__btn';
    btn.id = select.name + '-button';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    if (select.hasAttribute('aria-labelledby')) btn.setAttribute('aria-labelledby', select.getAttribute('aria-labelledby') + ' ' + btn.id);
    else btn.setAttribute('aria-label', select.getAttribute('aria-label') || '');
    const list = document.createElement('ul');
    list.className = 'select__list';
    list.setAttribute('role', 'listbox');
    if (select.hasAttribute('aria-labelledby')) list.setAttribute('aria-labelledby', select.getAttribute('aria-labelledby'));
    else list.setAttribute('aria-label', select.getAttribute('aria-label') || '');
    list.hidden = true;
    const items = options.map((opt, i) => {
      const li = document.createElement('li');
      li.className = 'select__option';
      li.id = select.name + '-option-' + i;
      li.setAttribute('role', 'option');
      li.textContent = opt.textContent;
      li.addEventListener('mousedown', (e) => e.preventDefault()); // фокус остаётся на кнопке
      li.addEventListener('click', () => choose(i));
      li.addEventListener('mousemove', () => setActive(i));
      list.appendChild(li);
      return li;
    });
    wrap.append(btn, list);

    let active = -1;
    const selectedIndex = () => options.indexOf(select.selectedOptions[0]);
    function render() {
      const i = selectedIndex();
      btn.textContent = i >= 0 ? options[i].textContent : placeholder;
      btn.classList.toggle('is-placeholder', i < 0);
      items.forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
    }
    function setActive(i) {
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach((li, n) => li.classList.toggle('is-active', n === active));
      btn.setAttribute('aria-activedescendant', items[active].id);
      items[active].scrollIntoView({ block: 'nearest' });
    }
    function open() {
      list.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      setActive(Math.max(0, selectedIndex()));
    }
    function close() {
      list.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      btn.removeAttribute('aria-activedescendant');
    }
    function choose(i) {
      options[i].selected = true;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      render();
      close();
    }

    select.addEventListener('select:sync', render);
    btn.addEventListener('click', () => (list.hidden ? open() : close()));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) open();
        else setActive(active + (e.key === 'ArrowDown' ? 1 : -1));
      } else if ((e.key === 'Enter' || e.key === ' ') && !list.hidden) {
        e.preventDefault();
        choose(active);
      } else if (e.key === 'Escape' || e.key === 'Tab') {
        close();
      }
    });
    btn.addEventListener('blur', close);
    // после сброса формы показываем заглушку снова
    select.form?.addEventListener('reset', () => setTimeout(render)); // у архива по годам формы нет
    render();
  });

  // Слайдер этапов производства: стрелки листают на одну карточку, на краях гаснут; если задан data-autoplay — листается сам по кругу
  document.querySelectorAll('.slider-nav').forEach((nav) => {
    const track = document.getElementById(nav.dataset.slider);
    if (!track || !track.firstElementChild) return;
    const [prev, next] = nav.querySelectorAll('.slider-nav__btn');
    const step = () => track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
    const maxIndex = () => Math.max(0, Math.round((track.scrollWidth - track.clientWidth) / Math.max(1, step())));
    const update = () => {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    // считаем от целевой карточки, а не от текущей позиции — быстрые клики не теряются посреди анимации
    let target = 0;
    const goTo = (idx) => {
      const max = maxIndex();
      target = Math.min(max, Math.max(0, idx));
      track.scrollTo({ left: target * step(), behavior: 'smooth' });
    };
    nav.querySelectorAll('.slider-nav__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        goTo(target + Number(btn.dataset.dir));
      });
    });
    track.addEventListener('scrollend', () => { target = Math.round(track.scrollLeft / Math.max(1, step())); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    const autoplayMs = Number(track.dataset.autoplay);
    if (autoplayMs > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let autoTimer = null;
      let paused = false;
      const tick = () => {
        if (paused) return;
        const max = maxIndex();
        if (max <= 0) return;
        target = target >= max ? 0 : target + 1;
        track.scrollTo({ left: target * step(), behavior: 'smooth' });
      };
      const startAuto = () => {
        clearInterval(autoTimer);
        autoTimer = setInterval(tick, autoplayMs);
      };
      const pause = () => { paused = true; };
      const resume = () => { paused = false; };
      [track, nav].forEach((el) => {
        el.addEventListener('mouseenter', pause);
        el.addEventListener('mouseleave', resume);
        el.addEventListener('focusin', pause);
        el.addEventListener('focusout', resume);
        el.addEventListener('pointerdown', pause, { passive: true });
      });
      startAuto();
    }
    update();
  });

  // Каталог: подразделы (чипы) и фильтр по параметрам (data-tags, data-dims, data-props у карточки).
  // Чипы могут быть ссылками на подразделы (<a href="…#closed">) — в макете ссылка фильтрует на месте,
  // на сайте это отдельные URL подкатегорий.
  document.querySelectorAll('.filters[data-target]').forEach((bar) => {
    const grid = document.getElementById(bar.dataset.target);
    const chips = [...bar.querySelectorAll('.chip')];
    const form = document.querySelector(`.pfilter[data-for="${bar.dataset.target}"]`);
    const toggle = form && document.querySelector(`.pfilter__toggle[aria-controls="${form.id}"]`);
    const empty = grid.parentElement.querySelector('.pfilter__empty');
    let tag = 'all';
    const mark = (chip) => chips.forEach((c) => {
      const on = c === chip;
      if (c.tagName === 'A') { if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); }
      else c.setAttribute('aria-pressed', String(on));
    });
    const num = (name) => { const v = form && form.elements[name].value.trim(); return v === '' || v == null ? null : Number(v); };
    function apply() {
      // параметры относятся к павильонам: в подразделе доп. оборудования панель прячем
      const own = chips.find((c) => c.dataset.filter === tag)?.hasAttribute('data-own');
      if (form) form.hidden = !!own;
      if (toggle) toggle.hidden = !!own;
      const props = form ? [...form.querySelectorAll('input[type="checkbox"]:checked')].map((i) => i.value) : [];
      let shown = 0;
      grid.querySelectorAll('[data-tags]').forEach((card) => {
        // data-own — подраздел (доп. оборудование): в «Все» не входит, виден только по своему чипу
        let ok = tag === 'all' ? !card.hasAttribute('data-own') : card.dataset.tags.split(' ').includes(tag);
        if (ok && form && !own && card.dataset.dims) {
          const [l, h, w] = card.dataset.dims.split(' ').map(Number);
          const fits = (v, k) => (num(k + '-from') == null || v >= num(k + '-from')) && (num(k + '-to') == null || v <= num(k + '-to'));
          const have = (card.dataset.props || '').split(' ');
          ok = fits(l, 'len') && fits(w, 'wid') && fits(h, 'hgt') && props.every((p) => have.includes(p));
        }
        card.hidden = !ok;
        if (ok) shown += 1;
      });
      if (empty) empty.hidden = shown > 0;
      const count = form && form.querySelector('.pfilter__count');
      if (count) count.textContent = `Найдено: ${shown} ${shown % 10 === 1 && shown % 100 !== 11 ? 'модель' : [2, 3, 4].includes(shown % 10) && ![12, 13, 14].includes(shown % 100) ? 'модели' : 'моделей'}`;
    }
    chips.forEach((chip) => {
      chip.addEventListener('click', (e) => {
        if (chip.tagName === 'A') {
          e.preventDefault();
          history.replaceState(null, '', chip.dataset.filter === 'all' ? location.pathname : '#' + chip.dataset.filter);
        }
        tag = chip.dataset.filter;
        mark(chip);
        apply();
      });
    });
    // кнопка «Подобрать по параметрам» в строке подразделов открывает панель под строкой
    if (toggle) toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      form.classList.toggle('is-open', open);
    });
    if (form) {
      form.addEventListener('input', apply);
      form.addEventListener('reset', () => setTimeout(apply));
    }
    if (empty) empty.querySelector('button').addEventListener('click', () => { if (form) form.reset(); chips[0].click(); });
    apply(); // счётчик «Найдено: …» сразу при загрузке
    // переход по ссылке вида bus-shelters.html#equipment открывает нужный подраздел
    const openFromHash = () => {
      const key = location.hash.slice(1);
      const chip = key && chips.find((c) => c.dataset.filter === key || c.id === key);
      if (chip) { tag = chip.dataset.filter; mark(chip); apply(); }
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
  });

  // Карточка модели: галерея со стрелками и счётчиком, чипы комплектаций, просмотр на весь экран
  document.querySelectorAll('.pgallery').forEach((box) => {
    const main = box.querySelector('.pgallery__main img');
    const counter = box.querySelector('.pgallery__counter');
    const thumbs = [...box.querySelectorAll('.pgallery__thumb')];
    const slides = thumbs.map((t) => ({ src: t.dataset.full, alt: t.querySelector('img').alt }));
    const chips = [...document.querySelectorAll('.filters--configs .chip')];
    let index = 0;

    function show(i) {
      index = (i + slides.length) % slides.length;
      main.src = slides[index].src;
      main.alt = slides[index].alt;
      // фото на объекте (data-photo) заполняют рамку целиком, рендер комплектации на белом показываем полностью
      main.parentElement.classList.toggle('is-photo', thumbs[index].hasAttribute('data-photo'));
      counter.textContent = (index + 1) + ' / ' + slides.length;
      thumbs.forEach((t, n) => t.setAttribute('aria-pressed', String(n === index)));
    }

    thumbs.forEach((t, n) => t.addEventListener('click', () => show(n)));
    box.querySelector('.pgallery__nav--prev').addEventListener('click', () => show(index - 1));
    box.querySelector('.pgallery__nav--next').addEventListener('click', () => show(index + 1));

    // комплектация всегда выбрана одна (по умолчанию стандартная): её рендер — первое фото галереи
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        const desc = document.querySelector('.pinfo__config-desc');
        if (desc) desc.innerHTML = chip.dataset.desc;
        slides[0] = { src: chip.dataset.full, alt: 'Остановочный павильон «Атлант», комплектация «' + chip.textContent + '»' };
        thumbs[0].dataset.full = chip.dataset.full;
        thumbs[0].querySelector('img').src = chip.dataset.full;
        show(0);
      });
    });

    // просмотр на весь экран: листается по фото модели
    let lightbox;
    const sync = () => {
      const img = lightbox.querySelector('img');
      img.src = main.src;
      img.alt = main.alt;
    };
    function step(d) { show(index + d); sync(); }
    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
    }
    function openLightbox() {
      if (!lightbox) {
        lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.innerHTML = '<img alt="">'
          + '<button class="lightbox__close" type="button" aria-label="Закрыть">&times;</button>'
          + '<button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Предыдущее фото">' + box.querySelector('.pgallery__nav--prev').innerHTML + '</button>'
          + '<button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Следующее фото">' + box.querySelector('.pgallery__nav--next').innerHTML + '</button>';
        document.body.appendChild(lightbox);
        lightbox.querySelector('.lightbox__nav--prev').addEventListener('click', () => step(-1));
        lightbox.querySelector('.lightbox__nav--next').addEventListener('click', () => step(1));
        lightbox.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
        document.addEventListener('keydown', (e) => {
          if (lightbox.hidden) return;
          if (e.key === 'Escape') closeLightbox();
          if (e.key === 'ArrowLeft') step(-1);
          if (e.key === 'ArrowRight') step(1);
        });
      }
      sync();
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lightbox.querySelector('.lightbox__close').focus();
    }
    box.querySelector('.pgallery__zoom').addEventListener('click', openLightbox);
    main.addEventListener('click', openLightbox);
  });

  // SMART-схема: точка на фото и стрелки карточки выбирают компонент
  document.querySelectorAll('.hotspots').forEach((box) => {
    const pins = [...box.querySelectorAll('.hotspot')];
    const details = [...box.querySelectorAll('.hotspots__detail')];
    const prevBtn = box.querySelector('.hotspots__prev');
    const nextBtn = box.querySelector('.hotspots__next');
    if (!pins.length || !prevBtn || !nextBtn) return;
    let current = 0;
    function select(i) {
      current = (i + pins.length) % pins.length;
      pins.forEach((p, n) => p.classList.toggle('is-active', n === current));
      details.forEach((d, n) => { d.hidden = n !== current; });
    }
    pins.forEach((pin, n) => {
      pin.addEventListener('click', () => select(n));
      pin.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches) select(n); });
    });
    prevBtn.addEventListener('click', () => select(current - 1));
    nextBtn.addEventListener('click', () => select(current + 1));
    select(0);
  });

  // Всплывающие окна (заявка на модель, оформление заказа): <dialog>, закрываются крестиком, Esc и кликом по фону
  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.dispatchEvent(new Event('modal:open'));
    modal.showModal();
    document.documentElement.classList.add('has-modal');
  };
  document.querySelectorAll('dialog.modal').forEach((modal) => {
    modal.addEventListener('close', () => {
      document.documentElement.classList.remove('has-modal');
      // при следующем открытии форма снова чистая
      const status = modal.querySelector('.form__status');
      if (status) status.hidden = true;
    });
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    modal.querySelectorAll('[data-modal-close]').forEach((btn) => btn.addEventListener('click', () => modal.close()));
  });
  document.querySelectorAll('[data-modal-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); openModal(btn.dataset.modalOpen); });
  });

  // Заявка на модель: выбранная комплектация подставляется в окно
  const configChips = document.querySelectorAll('.filters--configs .chip');
  configChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const name = chip.textContent.replace(/\s+/g, ' ').trim();
      document.querySelectorAll('[data-config-name]').forEach((el) => { el.textContent = name; });
      document.querySelectorAll('[data-config-input]').forEach((el) => { el.value = name; });
      document.querySelectorAll('[data-config-img]').forEach((el) => { el.src = chip.dataset.full; });
    });
  });

  // Доп. оборудование к заявке (прототип): кнопки «Добавить к заявке» складывают модули в поле
  // «Дополнительное оборудование» формы заявки. Выбор хранится в браузере и общий для каталога и карточки модели.
  const EXTRAS_KEY = 'fg-request-extras';
  let extras = [];
  try { extras = JSON.parse(localStorage.getItem(EXTRAS_KEY)) || []; } catch (e) { /* без хранилища */ }
  const extraName = (id) => {
    const btn = document.querySelector(`[data-request-add="${id}"]`);
    const title = btn && btn.closest('.tile') && btn.closest('.tile').querySelector('.tile__title');
    return title ? title.textContent.replace(/\s+/g, ' ').trim() : id;
  };
  // имена запоминаем вместе с id, чтобы список был понятен и на странице, где этой карточки нет
  extras = extras.filter((x) => x && x.id).map((x) => ({ id: x.id, name: x.name || extraName(x.id) }));
  const saveExtras = () => { try { localStorage.setItem(EXTRAS_KEY, JSON.stringify(extras)); } catch (e) { /* без хранилища */ } };
  function renderExtras() {
    document.querySelectorAll('[data-request-add]').forEach((btn) => {
      const added = extras.some((x) => x.id === btn.dataset.requestAdd);
      btn.setAttribute('aria-pressed', String(added));
      btn.querySelector('span').textContent = added ? 'В заявке' : 'Добавить к заявке';
    });
    document.querySelectorAll('[data-extras]').forEach((field) => {
      const list = field.querySelector('.extras');
      list.innerHTML = '';
      extras.forEach((x) => {
        const li = document.createElement('li');
        li.className = 'extras__item';
        li.innerHTML = '<span></span><button class="extras__remove" type="button"><svg width="10" height="10" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button>';
        li.querySelector('span').textContent = x.name;
        li.querySelector('button').setAttribute('aria-label', `Убрать «${x.name}» из заявки`);
        li.querySelector('button').addEventListener('click', () => {
          extras = extras.filter((y) => y.id !== x.id);
          saveExtras();
          renderExtras();
        });
        list.appendChild(li);
      });
      list.hidden = !extras.length;
      field.querySelector('.extras__empty').hidden = extras.length > 0;
      field.querySelector('input[name="extras"]').value = extras.map((x) => x.name).join('; ');
    });
  }
  document.querySelectorAll('[data-request-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.requestAdd;
      if (extras.some((x) => x.id === id)) extras = extras.filter((x) => x.id !== id);
      else extras.push({ id, name: extraName(id) });
      saveExtras();
      renderExtras();
    });
  });
  renderExtras();

  // Корзина комплектующих (прототип): хранится в браузере как { id: количество }, счётчик в шапке общий для всех страниц
  const CART_KEY = 'fg-cart';
  const readCart = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY));
      // старый формат — просто список id
      if (Array.isArray(saved)) return Object.fromEntries(saved.map((id) => [id, 1]));
      return saved && typeof saved === 'object' ? saved : {};
    } catch (e) { return {}; }
  };
  let cart = readCart();
  const saveCart = () => {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* без хранилища — только на этой странице */ }
  };
  // доп. оборудование из карточки «Атланта» — без цены, менеджер считает отдельно
  const EXTRA_NAMES = {
    'atlant-board': 'Электронное табло прибытия', 'atlant-poster': 'Лайтпостер сити-формат', 'atlant-sign': 'Табличка с названием',
    'atlant-light': 'Подсветка конструкции', 'atlant-usb': 'USB-зарядка', 'atlant-wifi': 'Wi-Fi маршрутизатор',
    'atlant-camera': 'Камеры видеонаблюдения', 'atlant-sos': 'Кнопка экстренного вызова', 'atlant-sound': 'Модуль звукового дублирования',
    'atlant-pylon': 'Навигационный пилон',
  };
  const partRows = [...document.querySelectorAll('.parts tbody tr[data-id]')];
  // название и цена позиций запоминаются со страницы комплектующих — их показывает страница оформления заказа.
  // У гостя цен в таблице нет (data-price не задан), и цены не сохраняются.
  const INFO_KEY = 'fg-cart-info';
  let savedInfo = {};
  try { savedInfo = JSON.parse(localStorage.getItem(INFO_KEY)) || {}; } catch (e) { /* без хранилища */ }
  const partInfo = (id) => {
    const row = partRows.find((r) => r.dataset.id === id);
    if (row) return { name: row.dataset.name, price: row.dataset.price ? Number(row.dataset.price) : null };
    return savedInfo[id] || { name: EXTRA_NAMES[id] || id, price: null };
  };
  if (partRows.length) {
    partRows.forEach((row) => { savedInfo[row.dataset.id] = partInfo(row.dataset.id); });
    try { localStorage.setItem(INFO_KEY, JSON.stringify(savedInfo)); } catch (e) { /* без хранилища */ }
  }
  const money = (n) => n.toLocaleString('ru-RU') + ' ₽';
  const plural = (n, one, few, many) => {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  };

  const cartLink = document.querySelector('.header__cart');
  const barSum = document.querySelector('.parts-bar__sum');
  const barBtn = document.querySelector('.parts-bar__btn');
  const orderList = document.querySelector('.order__list');

  function renderCart() {
    const ids = Object.keys(cart);
    if (cartLink) {
      cartLink.querySelector('.header__cart-count').textContent = ids.length;
      cartLink.setAttribute('aria-label', `Корзина, позиций: ${ids.length}`);
    }
    document.querySelectorAll('[data-cart-add]').forEach((btn) => {
      const added = btn.dataset.cartAdd in cart;
      btn.setAttribute('aria-pressed', String(added));
      btn.querySelector('span').textContent = added ? 'В корзине' : 'В корзину';
    });
    partRows.forEach((row) => {
      const btn = row.querySelector('.parts__cart');
      const added = row.dataset.id in cart;
      btn.setAttribute('aria-pressed', String(added));
      btn.querySelector('span').textContent = added ? 'В корзине' : 'В корзину';
      row.classList.toggle('is-added', added);
      if (added) row.querySelector('.qty__input').value = cart[row.dataset.id];
    });
    // итог: позиции и сумма по тем, у кого есть цена
    const total = ids.reduce((sum, id) => sum + (partInfo(id).price || 0) * cart[id], 0);
    if (barSum) {
      barSum.innerHTML = ids.length
        ? `В корзине ${ids.length} ${plural(ids.length, 'позиция', 'позиции', 'позиций')}` + (total ? ` <b>на ${money(total)}</b>` : '')
        : 'Корзина пуста';
      barBtn.disabled = !ids.length;
    }
    if (orderList) {
      orderList.innerHTML = '';
      ids.forEach((id) => {
        const { name, price } = partInfo(id);
        const li = document.createElement('li');
        li.className = 'order__item';
        li.innerHTML = '<span class="order__name"></span><span class="order__qty"></span><span class="order__sum"></span>'
          + '<button class="order__remove" type="button" aria-label="Убрать из заказа"><svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button>';
        li.querySelector('.order__name').textContent = name;
        li.querySelector('.order__qty').textContent = price ? `${cart[id]} × ${money(price)}` : `${cart[id]} шт.`;
        li.querySelector('.order__sum').textContent = price ? money(price * cart[id]) : 'по запросу';
        li.querySelector('.order__remove').addEventListener('click', () => { delete cart[id]; saveCart(); renderCart(); });
        orderList.appendChild(li);
      });
      document.querySelector('.order__empty').hidden = ids.length > 0;
      document.querySelector('.order__total').innerHTML = ids.length && total ? `Итого: <b>${money(total)}</b>` : '';
      document.querySelector('#order [type="submit"]').disabled = !ids.length;
    }
  }

  document.querySelectorAll('[data-cart-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.cartAdd;
      if (id in cart) delete cart[id]; else cart[id] = 1;
      saveCart();
      renderCart();
    });
  });

  // Таблица комплектующих: количество, «В корзину», фильтр по группе и поиск
  partRows.forEach((row) => {
    const input = row.querySelector('.qty__input');
    const clamp = (n) => Math.min(999, Math.max(1, Math.round(n) || 1));
    const setQty = (n) => {
      input.value = clamp(n);
      // если позиция уже в корзине — меняем количество и там
      if (row.dataset.id in cart) { cart[row.dataset.id] = Number(input.value); saveCart(); renderCart(); }
    };
    row.querySelectorAll('.qty__btn').forEach((b) => b.addEventListener('click', () => setQty(Number(input.value) + Number(b.dataset.step))));
    input.addEventListener('change', () => setQty(Number(input.value)));
    row.querySelector('.parts__cart').addEventListener('click', () => {
      const id = row.dataset.id;
      if (id in cart) delete cart[id]; else cart[id] = clamp(Number(input.value));
      saveCart();
      renderCart();
    });
  });

  // Группы вложенные: у строки data-group="pav/al" — группа «pav», подгруппа «al».
  // Верхний ряд чипов — группы, второй ряд появляется у группы с подгруппами.
  const partChips = [...document.querySelectorAll('.parts-tools__filters .chip')];
  const subBars = [...document.querySelectorAll('.parts-tools__subs')];
  const partSearch = document.querySelector('.parts-search__input');
  let partGroup = 'all';
  const inGroup = (row, g) => g === 'all' || (g === 'promo' ? Boolean(row.dataset.promo) : (row.dataset.group === g || row.dataset.group.startsWith(g + '/')));
  // счётчики в чипах считаем по строкам, чтобы не расходились с таблицей
  [...partChips, ...subBars.flatMap((b) => [...b.querySelectorAll('.chip')])].forEach((c) => {
    const num = c.querySelector('.chip__num');
    if (num) num.textContent = partRows.filter((r) => inGroup(r, c.dataset.group)).length;
  });
  function filterParts() {
    const q = partSearch.value.trim().toLowerCase();
    let shown = 0;
    partRows.forEach((row) => {
      const ok = inGroup(row, partGroup) && row.dataset.name.toLowerCase().includes(q);
      row.hidden = !ok;
      if (ok) shown++;
    });
    const empty = document.querySelector('.parts__empty');
    empty.hidden = shown > 0;
    empty.textContent = !q && partGroup !== 'all'
      ? 'В этой группе пока нет позиций.'
      : 'Ничего не найдено. Измените запрос или выберите другую группу.';
  }
  function selectGroup(g) {
    partGroup = g;
    const top = g.split('/')[0];
    partChips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.group === top)));
    subBars.forEach((bar) => {
      bar.hidden = bar.dataset.parent !== top;
      bar.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.group === g)));
    });
    filterParts();
  }
  partChips.forEach((chip) => chip.addEventListener('click', () => selectGroup(chip.dataset.group)));
  subBars.forEach((bar) => bar.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', () => selectGroup(chip.dataset.group))));
  if (partSearch) partSearch.addEventListener('input', filterParts);
  // группа из ссылки меню «Продукция» → «Комплектующие»: parts.html#pav, #pav-al, #tri, #tri-top, #anchor; старые #al, #st тоже открываются
  const oldHash = { al: 'pav/al', st: 'pav/st', other: 'tri/other' };
  const hashGroup = location.hash.slice(1);
  const wanted = oldHash[hashGroup] || hashGroup.replace('-', '/');
  if (partChips.length && wanted && [...partChips, ...subBars.flatMap((b) => [...b.querySelectorAll('.chip')])].some((c) => c.dataset.group === wanted)) selectGroup(wanted);

  // PDF-инструкции, которых ещё нет: ссылка-заглушка никуда не ведёт
  document.querySelectorAll('.parts__doc[data-pdf-pending]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  // Фото комплектующего, скан награды — на весь экран
  let partZoom;
  document.querySelectorAll('[data-zoom]').forEach((thumb) => {
    thumb.addEventListener('click', () => {
      if (!partZoom) {
        partZoom = document.createElement('div');
        partZoom.className = 'lightbox';
        partZoom.setAttribute('role', 'dialog');
        partZoom.setAttribute('aria-modal', 'true');
        partZoom.innerHTML = '<img alt=""><button class="lightbox__close" type="button" aria-label="Закрыть">&times;</button>';
        document.body.appendChild(partZoom);
        const close = () => { partZoom.hidden = true; document.body.style.overflow = ''; };
        partZoom.addEventListener('click', (e) => { if (e.target === partZoom || e.target.closest('.lightbox__close')) close(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !partZoom.hidden) close(); });
      }
      const img = partZoom.querySelector('img');
      img.src = thumb.dataset.zoom;
      img.alt = thumb.querySelector('img').alt;
      partZoom.hidden = false;
      document.body.style.overflow = 'hidden';
      partZoom.querySelector('.lightbox__close').focus();
    });
  });

  // «Перейти в корзину» под таблицей комплектующих — на страницу корзины cart.html (гостю тоже: вход спросим при оформлении)
  if (barBtn && barBtn.dataset.go) barBtn.addEventListener('click', () => { location.href = barBtn.dataset.go; });

  // Вход (прототип): после входа или регистрации в браузере лежит fg-auth — кнопка «Войти» в шапке становится «Кабинет».
  let authed = null;
  try { authed = JSON.parse(localStorage.getItem('fg-auth')); } catch (e) { /* без хранилища — гость */ }
  if (authed) {
    document.querySelectorAll('.header__login[href="login.html"]').forEach((a) => {
      a.querySelector('span').textContent = 'Кабинет';
      a.setAttribute('aria-label', 'Личный кабинет');
      a.href = 'account.html';
    });
    document.querySelectorAll('.mobile-menu .btn--block[href="login.html"]').forEach((a) => { a.textContent = 'Личный кабинет'; a.href = 'account.html'; });
  }

  renderCart();

  // Маска телефона +7 (___) ___-__-__ для всех полей type="tel" (сайт и кабинет).
  // 8 или 7 в начале считаем кодом страны; при пустом поле после ухода фокуса префикс убираем.
  const telDigits = (v) => {
    let d = v.replace(/\D/g, '');
    // «+7» в поле — код страны; вставленный номер из 11 цифр с 7/8 в начале — тоже
    if (/^\s*\+7/.test(v) || (d.length === 11 && /^[78]/.test(d))) d = d.slice(1);
    return d.slice(0, 10);
  };
  const telFormat = (v) => {
    const d = telDigits(v);
    let out = '+7';
    // разделитель ставим только перед следующей цифрой — тогда Backspace не «залипает» на скобке
    if (d.length) out += ' (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  };
  window.fgTelComplete = (v) => telDigits(v).length === 10;
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement) || t.type !== 'tel') return;
    if (e.inputType && e.inputType.startsWith('delete') && telDigits(t.value).length === 0) { t.value = ''; return; }
    t.value = telFormat(t.value);
  });
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.type === 'tel' && !t.value) t.value = '+7 (';
  });
  document.addEventListener('focusout', (e) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.type === 'tel' && !telDigits(t.value).length) t.value = '';
  });
  // уже заполненные поля (профиль в кабинете подставляется скриптом) приводим к маске
  const telFix = () => document.querySelectorAll('input[type="tel"]').forEach((t) => { if (t.value) t.value = telFormat(t.value); });
  telFix();
  window.addEventListener('load', telFix);

  // Формы: проверка обязательных полей. Отправки на сервер в прототипе нет.
  // У форм кабинета (data-flow: вход, регистрация, корзина) своя логика — в js/lk.js
  document.querySelectorAll('form.form:not([data-flow])').forEach((form) => {
    const status = form.querySelector('.form__status');
    form.querySelectorAll('.check__input[required]').forEach((cb) => cb.addEventListener('change', () => cb.closest('.check').classList.toggle('is-invalid', !cb.checked)));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll('.field__input').forEach((input) => {
        // email проверяем ещё и на формат
        const filled = input.value.trim().length > 0;
        const ok = (!input.required || filled) && (input.type !== 'email' || !filled || input.checkValidity())
          && (input.type !== 'tel' || !filled || window.fgTelComplete(input.value));
        input.classList.toggle('is-invalid', !ok);
        if (!ok && valid) input.focus();
        valid = valid && ok;
      });
      const fieldsOk = valid;
      // галочка согласия на обработку персональных данных — обязательна
      let consentOk = true;
      form.querySelectorAll('.check__input[required]').forEach((cb) => {
        cb.closest('.check').classList.toggle('is-invalid', !cb.checked);
        consentOk = consentOk && cb.checked;
      });
      valid = valid && consentOk;
      const required = [...form.querySelectorAll('.field [required]')].map((i) => i.closest('.field').querySelector('.field__label').firstChild.textContent.trim().toLowerCase());
      status.hidden = false;
      status.textContent = valid
        ? (form.dataset.ok || 'Спасибо! Заявка принята, мы свяжемся с вами.')
        : !fieldsOk ? 'Заполните обязательные поля: ' + required.join(', ') + '.'
        : 'Подтвердите согласие на обработку персональных данных.';
      if (valid) {
        form.reset();
        form.querySelectorAll('.file__input').forEach(setFileName);
        if ('clearCart' in form.dataset) { cart = {}; saveCart(); renderCart(); }
      }
    });
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // Лента (новости и блог, наши работы): тип, рубрика, год и номер страницы — фильтр по data-атрибутам карточек, состояние в адресе (?type=&tag=&year=&page=)
  document.querySelectorAll('[data-feed]').forEach((feed) => {
    const cards = [...feed.querySelector('[data-feed-list]').children];
    const pager = feed.querySelector('[data-feed-pager]');
    const empty = feed.querySelector('.feed__empty');
    const yearSel = feed.querySelector('[data-year]');
    const perPage = Number(feed.dataset.perPage) || 9;
    const params = new URLSearchParams(location.search);
    const state = {
      type: params.get('type') || 'all',
      tag: params.get('tag') || 'all',
      year: params.get('year') || 'all',
      page: Math.max(1, Number(params.get('page')) || 1),
    };
    const arrow = '<svg class="arr" width="10" height="11" viewBox="0 0 13 14" aria-hidden="true"><path d="M.74.68l11 12M11.74 12.68V1.84M11.74 12.68H1.88" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

    function render(scroll) {
      const match = cards.filter((c) => (state.type === 'all' || c.dataset.type === state.type)
        && (state.tag === 'all' || c.dataset.tags.split(' ').includes(state.tag))
        && (state.year === 'all' || c.dataset.year === state.year));
      const pages = Math.max(1, Math.ceil(match.length / perPage));
      state.page = Math.min(state.page, pages);
      const shown = match.slice((state.page - 1) * perPage, state.page * perPage);
      cards.forEach((c) => { c.hidden = !shown.includes(c); });
      empty.hidden = match.length > 0;

      feed.querySelectorAll('[data-type]').forEach((b) => { if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(b.dataset.type === state.type)); });
      feed.querySelectorAll('button[data-tag]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tag === state.tag)));
      if (yearSel) { yearSel.value = state.year; yearSel.dispatchEvent(new Event('select:sync')); }

      let html = `<button class="pager__btn pager__btn--prev" type="button" data-page="${state.page - 1}" aria-label="Предыдущая страница"${state.page === 1 ? ' disabled' : ''}>${arrow}</button>`;
      for (let n = 1; n <= pages; n += 1) {
        html += `<button class="pager__btn" type="button" data-page="${n}"${n === state.page ? ' aria-current="page"' : ''}>${n}</button>`;
      }
      html += `<button class="pager__btn pager__btn--next" type="button" data-page="${state.page + 1}" aria-label="Следующая страница"${state.page === pages ? ' disabled' : ''}>${arrow}</button>`;
      html += `<span class="pager__info">Показано ${shown.length} из&nbsp;${match.length}</span>`;
      pager.innerHTML = html;
      pager.hidden = match.length === 0;

      const q = new URLSearchParams();
      ['type', 'tag', 'year'].forEach((k) => { if (state[k] !== 'all') q.set(k, state[k]); });
      if (state.page > 1) q.set('page', state.page);
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : ''));
      if (scroll) feed.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('feed:render'));
    }

    feed.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || !feed.contains(btn)) return;
      if (btn.dataset.page) { state.page = Number(btn.dataset.page); render(true); return; }
      if ('feedReset' in btn.dataset) { Object.assign(state, { type: 'all', tag: 'all', year: 'all', page: 1 }); render(); return; }
      if (btn.dataset.type) { state.type = btn.dataset.type; state.page = 1; render(); }
      if (btn.dataset.tag) { state.tag = btn.dataset.tag; state.page = 1; render(); }
    });
    if (yearSel) yearSel.addEventListener('change', () => { state.year = yearSel.value; state.page = 1; render(); });
    render();
  });

  // Карточки работ: номер и пометки в одну строку — не влезающие пометки прячем, вместо них «+N»
  const workTags = [...document.querySelectorAll('.work__top .tags')];
  function fitWorkTags() {
    workTags.forEach((list) => {
      list.querySelector('.tags__more')?.remove();
      list.classList.remove('is-tight');
      const items = [...list.children];
      items.forEach((li) => { li.hidden = false; });
      if (list.scrollWidth <= list.clientWidth) return;
      const more = document.createElement('li');
      more.className = 'tags__more';
      list.append(more);
      let hiddenCount = 0;
      for (let i = items.length - 1; i > 0 && list.scrollWidth > list.clientWidth; i -= 1) {
        items[i].hidden = true;
        hiddenCount += 1;
        more.textContent = '+' + hiddenCount;
        more.title = items.slice(i).map((li) => li.textContent).join(', ');
      }
      // даже одна пометка с «+N» не влезает — обрезаем её текст многоточием
      if (list.scrollWidth > list.clientWidth) list.classList.add('is-tight');
    });
  }
  if (workTags.length) {
    fitWorkTags();
    window.addEventListener('resize', fitWorkTags);
    document.addEventListener('feed:render', fitWorkTags); // карточки со следующей страницы ленты были скрыты и не измерялись
    if (document.fonts) document.fonts.ready.then(fitWorkTags);
  }

  // Боковая колонка текстовой страницы закреплена сверху. Если она выше экрана — закрепляем по нижнему краю:
  // колонка прокручивается вместе со страницей, пока её низ не покажется, и дальше стоит на месте.
  document.querySelectorAll('.tdoc__aside').forEach((aside) => {
    const fit = () => {
      aside.style.top = '';
      if (getComputedStyle(aside).position !== 'sticky') return;
      const top = parseFloat(getComputedStyle(aside).top) || 0;
      const free = window.innerHeight - top - 24;
      if (aside.offsetHeight > free) aside.style.top = (window.innerHeight - aside.offsetHeight - 24) + 'px';
    };
    fit();
    window.addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
  });

  // Текстовая страница: подсветка текущего раздела в содержании
  const tocLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
      const first = [...byId.keys()].find((id) => seen.has(id));
      if (first) tocLinks.forEach((a) => a.classList.toggle('is-active', a === byId.get(first)));
    }, { rootMargin: '-20% 0px -60% 0px' });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  // Видео в блоках (ролики немые): по кругу, пока блок на экране; на телефоне, при «меньше движения» и экономии трафика — только заставка
  const loops = [...document.querySelectorAll('video.vloop')];
  const conn = navigator.connection;
  // проверяем в момент показа, а не при загрузке: ширина могла измениться (поворот планшета, окно)
  const canAutoplay = () => window.matchMedia('(min-width: 768px)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    && !(conn && conn.saveData);
  if (loops.length && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach(({ target: v, isIntersecting }) => {
        if (isIntersecting && canAutoplay()) {
          if (!v.src) { v.src = v.dataset.src; }
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.25 });
    loops.forEach((v) => { v.muted = true; vio.observe(v); });
  }

  // Кнопка «Смотреть видео»: окно с плеером с начала и с перемоткой, при закрытии видео останавливается
  let vmodal;
  document.querySelectorAll('[data-video]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!vmodal) {
        vmodal = document.createElement('dialog');
        vmodal.className = 'vmodal';
        vmodal.innerHTML = '<button class="modal__close" type="button" aria-label="Закрыть видео">'
          + '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg></button>'
          + '<video controls playsinline></video>';
        document.body.appendChild(vmodal);
        const player = vmodal.querySelector('video');
        vmodal.querySelector('.modal__close').addEventListener('click', () => vmodal.close());
        vmodal.addEventListener('click', (e) => { if (e.target === vmodal) vmodal.close(); });
        vmodal.addEventListener('close', () => {
          player.pause();
          document.documentElement.classList.remove('has-modal');
          loops.forEach((v) => { if (v.dataset.wasPlaying) { v.play().catch(() => {}); delete v.dataset.wasPlaying; } });
        });
      }
      const player = vmodal.querySelector('video');
      player.setAttribute('aria-label', btn.dataset.title || 'Видео');
      player.poster = btn.dataset.poster || '';
      if (player.getAttribute('src') !== btn.dataset.video) player.src = btn.dataset.video;
      player.currentTime = 0;
      // фоновые видео на паузу, чтобы не грузили сеть и процессор
      loops.forEach((v) => { if (!v.paused) { v.dataset.wasPlaying = '1'; v.pause(); } });
      vmodal.showModal();
      document.documentElement.classList.add('has-modal');
      player.play().catch(() => {});
    });
  });
})();

// Документы модели: показываем первые N (data-visible), остальные — по кнопке «Показать все документы»
(() => {
  document.querySelectorAll('.mdocs[data-visible]').forEach((list) => {
    const limit = parseInt(list.dataset.visible, 10) || 4;
    const items = Array.from(list.children);
    const btn = list.id && document.querySelector(`.mdocs-toggle[aria-controls="${list.id}"]`);
    if (!btn || items.length <= limit) return;
    items.slice(limit).forEach((li) => li.classList.add('is-extra'));
    const label = `Показать все документы (${items.length})`;
    btn.textContent = label;
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const open = list.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Свернуть' : label;
    });
  });
})();

// Подсказка «?»: на тач-экранах открывается тапом, закрывается тапом мимо или Esc
(() => {
  const tips = document.querySelectorAll('.qtip');
  if (!tips.length) return;
  const closeAll = (except) => tips.forEach((t) => {
    if (t === except) return;
    t.classList.remove('is-open');
    t.querySelector('.qtip__btn').setAttribute('aria-expanded', 'false');
  });
  tips.forEach((tip) => {
    const btn = tip.querySelector('.qtip__btn');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = tip.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      closeAll(tip);
    });
  });
  document.addEventListener('click', () => closeAll());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
})();

// Поиск по сайту: кнопка в шапке (или Ctrl/Cmd+K) открывает модальное окно с живым поиском.
// В бою на 1С-Битрикс индекс заменяется на компонент bitrix:search.title / bitrix:search.page.
(() => {
  const triggers = [...document.querySelectorAll('[data-search-open]')];
  if (!triggers.length) return;

  const INDEX = [
    // Остановочные павильоны
    { title: 'Остановочные павильоны', desc: 'Все 15 серийных моделей: модульные, городские, курортные, закрытые, SMART и доп. оборудование', cat: 'Продукция', url: 'bus-shelters.html', keys: 'остановки павильоны каталог модели' },
    { title: 'Остановочный павильон Атлант', desc: 'Модульный павильон с увеличенным просветом для информационной панели · Акция', cat: 'Продукция', url: 'bus-shelter-atlant.html', keys: 'атлант модульный акция остановка' },
    { title: 'Остановочный павильон Атлант SMART', desc: 'Повышенная комфортность, фронтальные панели, оснащение «Умный город»', cat: 'Продукция', url: 'bus-shelters.html#smart', keys: 'атлант смарт умная остановка' },
    { title: 'Остановочный павильон Элегант', desc: 'Модульный павильон с широкой крышей, алюминиевый каркас · Акция', cat: 'Продукция', url: 'bus-shelters.html#modular', keys: 'элегант модульный акция' },
    { title: 'Остановочный павильон Элегант П', desc: 'Плоская крыша и увеличенный просвет для информационных панелей', cat: 'Продукция', url: 'bus-shelters.html#modular', keys: 'элегант п плоская крыша' },
    { title: 'Остановочный павильон Стандарт', desc: 'Зауженная крыша, лаконичный дизайн · Распродажа', cat: 'Продукция', url: 'bus-shelters.html#modular', keys: 'стандарт распродажа модульный' },
    { title: 'Остановочный павильон Галант', desc: 'Компактный павильон с зауженной крышей для узких тротуаров', cat: 'Продукция', url: 'bus-shelters.html#modular', keys: 'галант узкий тротуар' },
    { title: 'Остановочный павильон Компакт', desc: 'Модульный павильон с плоской крышей и информационной панелью', cat: 'Продукция', url: 'bus-shelters.html#modular', keys: 'компакт модульный' },
    { title: 'Остановочный павильон Городской', desc: 'Каркас из оцинкованной стали · Распродажа', cat: 'Продукция', url: 'bus-shelters.html#city', keys: 'городской стальной распродажа' },
    { title: 'Остановочный павильон Городской SMART', desc: 'Оцинкованный каркас, готовность к оборудованию «Умного города»', cat: 'Продукция', url: 'bus-shelters.html#smart', keys: 'городской смарт умный' },
    { title: 'Остановочный павильон Чайка', desc: 'Курортная серия с изогнутой крышей и цинкованием для морского климата', cat: 'Продукция', url: 'bus-shelters.html#resort', keys: 'чайка курортный' },
    { title: 'Остановочный павильон Альбатрос', desc: 'Закрытый курортный павильон для регионов с ветровыми нагрузками', cat: 'Продукция', url: 'bus-shelters.html#resort', keys: 'альбатрос курортный закрытый' },
    { title: 'Остановочный павильон Регион', desc: 'Пригородная серия для трасс и региональных маршрутов', cat: 'Продукция', url: 'bus-shelters.html#suburb', keys: 'регион пригородный' },
    { title: 'Закрытые остановочные павильоны (в т.ч. для МГН)', desc: 'Тёплые и ветрозащитные павильоны, доступная среда для маломобильных групп', cat: 'Продукция', url: 'bus-shelters.html#closed', keys: 'закрытый мгн маломобильных тёплый' },
    { title: 'Акции и распродажи — остановочные павильоны', desc: 'Специальные предложения на модели в наличии и под заказ', cat: 'Акции', url: 'bus-shelters.html#promo', keys: 'акции распродажа скидки спецпредложения' },
    // Каталог и комплекс
    { title: 'Весь каталог продукции', desc: 'Павильоны, рекламные тумбы, лайтпостеры, щиты, стрельбища, МАФ, навигация, комплектующие', cat: 'Продукция', url: 'catalog.html', keys: 'каталог тумбы лайтпостеры щиты тривижн скроллер стрельбища маф навигация стела пилон' },
    { title: 'Комплексное решение для благоустройства', desc: 'Единый архитектурный стиль квартала: павильоны, скамьи, урны, навигация, велопарковки', cat: 'Продукция', url: 'complex.html', keys: 'комплексное благоустройство маф сквер парк двор' },
    { title: 'Соберите состав проекта — конструктор благоустройства', desc: 'Интерактивный подбор элементов остановки и парка с автоматической передачей в расчёт КП', cat: 'Конструктор', url: 'complex.html#builder', keys: 'конструктор соберите состав проекта расчет комплектация подбор' },
    // Комплектующие
    { title: 'Комплектующие для павильонов', desc: 'Запасные части: анкерные группы, брусья скамей, кронштейны, стёкла триплекс', cat: 'Комплектующие', url: 'parts.html', keys: 'запчасти комплектующие детали тривижны' },
    { title: 'Анкерная группа алюминиевая, тип 1', desc: 'Комплектующие · Анкеры · Акция', cat: 'Комплектующие', url: 'parts.html', keys: 'анкер крепление фундамент акция' },
    { title: 'Брус скамьи, длина 3 м', desc: 'Комплектующие · Остановки алюминиевые · Распродажа', cat: 'Комплектующие', url: 'parts.html', keys: 'брус скамья лавочка распродажа' },
    { title: 'Кронштейн боковой длинный, L = 1015 мм', desc: 'Комплектующие · Остановки стальные', cat: 'Комплектующие', url: 'parts.html', keys: 'кронштейн боковой крепёж' },
    { title: 'Стекло боковое малое, триплекс 10 мм', desc: 'Комплектующие · 500 × 1865 мм, закалённый триплекс', cat: 'Комплектующие', url: 'parts.html', keys: 'стекло триплекс остекление' },
    // Услуги и экспертиза
    { title: 'Услуги производства', desc: 'Дизайн-бюро, конструкторское бюро, металлообработка, шеф-монтаж, монтаж конструкций', cat: 'Услуги', url: 'services.html', keys: 'услуги дизайн кб металлообработка гибка сварка покраска монтаж шеф-монтаж' },
    { title: 'Лазерная резка листового металла', desc: 'ЧПУ-резка листового металла, цены, примеры деталей и расчёт по чертежам', cat: 'Услуги', url: 'service-laser-sheet.html', keys: 'лазерная резка листовой металл сталь чпу раскрой' },
    { title: 'Экспертиза и документация', desc: 'Проектная документация, согласование, подготовка к торгам, расчёт коридора безопасности, ремонт', cat: 'Услуги', url: 'expertise.html', keys: 'экспертиза документация торги согласование ремонт модернизация' },
    { title: 'Расчёт коридора безопасности', desc: 'Инженерный расчёт для размещения рекламных и дорожных конструкций', cat: 'Услуги', url: 'expertise-corridor.html', keys: 'коридор безопасности расчёт гост' },
    { title: 'Документация для согласования', desc: 'Подготовка пакета документов для городских ведомств и КГА', cat: 'Услуги', url: 'expertise-approval.html', keys: 'согласование кга документы' },
    { title: 'Документация для торгов и тендеров', desc: 'Технические задания и спецификации по 44-ФЗ и 223-ФЗ', cat: 'Услуги', url: 'expertise-bidding.html', keys: 'торги тендеры 44-фз 223-фз аукцион' },
    { title: 'Ремонт и модернизация конструкций', desc: 'Восстановление, замена остекления и дооснащение павильонов', cat: 'Услуги', url: 'expertise-repair.html', keys: 'ремонт модернизация обслуживание' },
    // Работы и новости
    { title: 'Наши работы (портфолио)', desc: 'Реализованные проекты в Санкт-Петербурге, регионах России и СНГ', cat: 'Проекты', url: 'portfolio.html', keys: 'портфолио проекты объекты фото' },
    { title: 'Сквер Финансистов — благоустройство', desc: 'Кейс комплексного оснащения городского пространства', cat: 'Проекты', url: 'project-skver-finansistov.html', keys: 'сквер финансистов кейс проект' },
    { title: 'Новости и блог компании', desc: 'Проекты, события, отраслевые форумы и статьи о городской среде', cat: 'Новости', url: 'news.html', keys: 'новости блог события статьи' },
    { title: 'ООО «ФАВОР-ГАРАНТ» внесено в Реестр надёжных партнёров', desc: 'Официальное включение в реестр Торгово-промышленной палаты РФ', cat: 'Новости', url: 'news-rnp.html', keys: 'реестр надёжных партнёров тпп' },
    // О компании и контакты
    { title: 'О компании ФАВОР-ГАРАНТ', desc: 'Завод инновационных металлоконструкций в Санкт-Петербурге с 2006 года', cat: 'Компания', url: 'about.html', keys: 'о компании завод производство история' },
    { title: 'Команда и руководство', desc: 'Соколов Фёдор Семёнович — генеральный директор, руководители подразделений', cat: 'Компания', url: 'team.html', keys: 'команда руководство соколов фёдор генеральный директор сотрудники' },
    { title: 'Контакты офиса и производства', desc: 'Телефоны 8 (800) 333-222-7, адреса в СПб, карты проезда, реквизиты и документы', cat: 'Компания', url: 'contacts.html', keys: 'контакты телефон адрес цветочная рыбацкий карта схема проезда соцсети' },
    { title: 'Сертификаты и лицензии', desc: 'Подтверждение качества, ГОСТ, соответствие стандартам', cat: 'Компания', url: 'certificates.html', keys: 'сертификаты лицензии гост качество' },
    { title: 'Гарантии', desc: 'Гарантийные обязательства на металлоконструкции и монтаж', cat: 'Компания', url: 'guarantees.html', keys: 'гарантия срок службы' },
    { title: 'Отзывы клиентов', desc: 'Благодарственные письма заказчиков и муниципалитетов', cat: 'Компания', url: 'reviews.html', keys: 'отзывы благодарности клиенты' },
    { title: 'Вакансии', desc: 'Открытые позиции на производстве и в офисе в Санкт-Петербурге', cat: 'Компания', url: 'vacancies.html', keys: 'вакансии работа карьера' },
    { title: 'Глоссарий терминов наружной рекламы и благоустройства', desc: 'Словарь конструкций: тумба Морриса, рекламный щит, суперсайт, пиллар, ситиборд, сити-формат, лайтпостер, пилон, триборд, тривижн, призматрон, МАФ, HoReCa', cat: 'Справочник', url: 'glossary.html', keys: 'глоссарий словарь термины тумба морриса рекламный щит билборд суперсайт суперборд пиллар видеопиллар статичный пиллар ситиборд скроллер сити-формат ситилайт лайтпостер horeca пилон информационный стенд триборд тривижн призматрон баннер брандмауэр маф остановочный павильон' },
    { title: 'Реквизиты ООО «ФАВОР-ГАРАНТ»', desc: 'ИНН, КПП, ОГРН, юридический адрес и банковские реквизиты', cat: 'Документы', url: 'requisites.html', keys: 'реквизиты инн огрн юридические данные' },
    { title: 'Личный кабинет — вход и регистрация', desc: 'Цены, оформление заявок, история заказов и подписка на новости компании', cat: 'Личный кабинет', url: 'login.html', keys: 'личный кабинет лк вход регистрация корзина' },
  ];

  const POPULAR = ['Атлант', 'SMART', 'Акции', 'Комплектующие', 'Лазерная резка', 'Контакты'];

  const modal = document.createElement('div');
  modal.className = 'site-search';
  modal.id = 'site-search';
  modal.hidden = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Поиск по сайту');
  modal.innerHTML = `
    <div class="site-search__dialog">
      <div class="site-search__bar">
        <div class="site-search__bar-inner">
          <svg class="site-search__icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/></svg>
          <input class="site-search__input" type="search" placeholder="Поиск по каталогу, услугам, комплектующим и разделам..." aria-label="Поиск по сайту" autocomplete="off">
          <button class="site-search__close" type="button" aria-label="Закрыть поиск">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>
          </button>
        </div>
      </div>
      <div class="site-search__body"><div class="site-search__body-inner"></div></div>
    </div>
  `;
  document.body.appendChild(modal);

  const input = modal.querySelector('.site-search__input');
  const body = modal.querySelector('.site-search__body-inner');
  const closeBtn = modal.querySelector('.site-search__close');
  let activeIdx = -1;
  let lastTrigger = null;
  let closeTimer = null;

  const escHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const highlight = (text, q) => {
    const safe = escHtml(text);
    if (!q) return safe;
    const rx = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return safe.replace(rx, '<mark>$1</mark>');
  };

  function render(query) {
    const q = query.trim().toLowerCase();
    activeIdx = -1;
    if (!q) {
      body.innerHTML = `
        <p class="site-search__hint">Популярные запросы</p>
        <div class="site-search__chips">${POPULAR.map((p) => `<button class="site-search__chip" type="button">${p}</button>`).join('')}</div>
      `;
      body.querySelectorAll('.site-search__chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          input.value = chip.textContent;
          render(input.value);
          input.focus();
        });
      });
      return;
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const hits = INDEX.filter((item) => {
      const hay = `${item.title} ${item.desc} ${item.cat} ${item.keys}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    }).slice(0, 12);

    if (!hits.length) {
      body.innerHTML = `<p class="site-search__empty">По запросу «${escHtml(query.trim())}» ничего не найдено. Попробуйте изменить формулировку или позвоните <a class="lk-link" href="tel:+78003332227">8 (800) 333-222-7</a>.</p>`;
      return;
    }

    body.innerHTML = `
      <p class="site-search__hint">Найдено: ${hits.length}</p>
      <ul class="site-search__list">
        ${hits.map((item) => `
          <li class="site-search__item">
            <a href="${item.url}">
              <span class="site-search__main">
                <span class="site-search__title">${highlight(item.title, terms[0])}</span>
                <span class="site-search__desc">${escHtml(item.desc)}</span>
              </span>
              <span class="site-search__cat">${escHtml(item.cat)}</span>
            </a>
          </li>
        `).join('')}
      </ul>
    `;
  }

  function openSearch(trigger) {
    clearTimeout(closeTimer);
    lastTrigger = trigger || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    render(input.value);
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      input.focus();
    });
  }

  function closeSearch() {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    closeTimer = setTimeout(() => { modal.hidden = true; }, 220);
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  triggers.forEach((btn) => btn.addEventListener('click', () => openSearch(btn)));
  closeBtn.addEventListener('click', closeSearch);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeSearch(); });
  input.addEventListener('input', () => render(input.value));

  input.addEventListener('keydown', (e) => {
    const links = [...body.querySelectorAll('.site-search__item a')];
    if (!links.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = e.key === 'ArrowDown' ? (activeIdx + 1) % links.length : (activeIdx - 1 + links.length) % links.length;
      links.forEach((a, i) => a.classList.toggle('is-active', i === activeIdx));
      links[activeIdx].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault();
      links[activeIdx].click();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeSearch();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.hidden) openSearch(); else closeSearch();
    }
  });
})();

// П.5 — сквозной виджет «Листайте вниз» на всех страницах сайта
(() => {
  if (document.querySelector('.scroll-hint')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'scroll-hint is-hidden';
  btn.setAttribute('aria-label', 'Прокрутить страницу ниже');
  btn.innerHTML = '<span class="scroll-hint__icon" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2 4l4 4 4-4"/></svg></span><span>Листайте вниз</span>';
  document.body.appendChild(btn);

  const hasOverlayOpen = () => Boolean(
    document.querySelector('dialog[open]')
    || document.querySelector('.site-search.is-open')
    || document.querySelector('#mega:not([hidden])')
    || document.querySelector('#mobile-menu:not([hidden])')
  );

  const updateVisibility = () => {
    const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
    const remaining = docH - (window.scrollY + window.innerHeight);
    const show = remaining > 220 && docH > window.innerHeight + 260 && !hasOverlayOpen();
    btn.classList.toggle('is-hidden', !show);
  };

  btn.addEventListener('click', () => {
    const header = document.querySelector('.header');
    const offset = (header ? header.getBoundingClientRect().height : 72) + 8;
    const sections = [...document.querySelectorAll('main > section, main > div.usp-band')];
    const nextSection = sections.find((sec) => sec.getBoundingClientRect().top > offset + 24);
    if (nextSection) {
      const y = window.scrollY + nextSection.getBoundingClientRect().top - offset + 8;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      window.scrollBy({ top: Math.round(window.innerHeight * 0.78), behavior: 'smooth' });
    }
  });

  window.addEventListener('scroll', updateVisibility, { passive: true });
  window.addEventListener('resize', updateVisibility, { passive: true });
  document.addEventListener('click', () => setTimeout(updateVisibility, 60));
  document.addEventListener('keydown', () => setTimeout(updateVisibility, 60));
  if (document.readyState === 'complete') updateVisibility();
  else window.addEventListener('load', updateVisibility);
  setTimeout(updateVisibility, 120);
})();

// П.6 — модалка-подсказка при нажатии на кнопки расчёта: предлагает конструктор «Соберите состав проекта» или форму заявки
(() => {
  const triggers = [...document.querySelectorAll('[data-calc-choice]')];
  if (!triggers.length) return;

  const dlg = document.createElement('dialog');
  dlg.className = 'builder-modal';
  dlg.id = 'calc-choice-modal';
  dlg.innerHTML = `
    <div class="builder-modal__box">
      <button class="modal__close" type="button" aria-label="Закрыть окно">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>
      </button>
      <p class="builder-modal__eyebrow">Расчёт проекта</p>
      <h2 class="builder-modal__title">Как удобнее собрать заявку?</h2>
      <p class="builder-modal__text">Если вам нужно оснастить остановку, сквер, парк или несколько позиций сразу — удобнее отметить всё в интерактивном конструкторе.</p>
      <div class="builder-modal__choices">
        <a class="builder-modal__choice builder-modal__choice--accent" href="complex.html#builder">
          <span class="builder-modal__choice-title"><span>Собрать состав проекта в конструкторе</span><span aria-hidden="true">→</span></span>
          <span class="builder-modal__choice-desc">Павильоны, урны, пилоны, скамьи, велопарковки и навигация — соберёте комплект за минуту.</span>
        </a>
        <button class="builder-modal__choice" type="button" data-go-form>
          <span class="builder-modal__choice-title"><span>Перейти к форме быстрой заявки</span><span aria-hidden="true">↓</span></span>
          <span class="builder-modal__choice-desc">Подойдёт, если нужно рассчитать одно изделие, услугу или приложить готовое ТЗ / чертёж.</span>
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(dlg);

  let formTarget = '#request-form';
  const closeDlg = () => {
    dlg.close();
    document.documentElement.classList.remove('has-modal');
  };

  dlg.querySelector('.modal__close').addEventListener('click', closeDlg);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDlg(); });
  dlg.addEventListener('close', () => document.documentElement.classList.remove('has-modal'));
  dlg.querySelector('[data-go-form]').addEventListener('click', () => {
    closeDlg();
    const targetEl = document.querySelector(formTarget) || document.getElementById('request-form') || document.getElementById('request');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const firstInput = targetEl.querySelector('input[name="name"]');
      if (firstInput) setTimeout(() => firstInput.focus(), 420);
    }
  });

  triggers.forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      formTarget = el.getAttribute('href') || '#request-form';
      dlg.showModal();
      document.documentElement.classList.add('has-modal');
    });
  });
})();

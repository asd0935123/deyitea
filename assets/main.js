'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Real-time Store Hours Detection (Taipei UTC+8: Mon-Sat 09:00-18:00)
  const updateStoreStatus = () => {
    const statusText = document.getElementById('store-status-text');
    const statusDot = document.getElementById('store-status-dot');
    const statusBadge = document.getElementById('store-status-badge');
    if (!statusText || !statusDot) return;

    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const taipeiTime = new Date(utc + (3600000 * 8));
    const day = taipeiTime.getDay();
    const hour = taipeiTime.getHours();

    const isOpen = (day >= 1 && day <= 6) && (hour >= 9 && hour < 18);
    statusText.textContent = isOpen
      ? '門市營業中 · 歡迎來店試茶品茗'
      : '今日門市打烊 · 歡迎線上留單／明日盡快回覆';
    statusDot.classList.toggle('status-dot--open', isOpen);
    statusDot.classList.toggle('status-dot--closed', !isOpen);
    if (statusBadge) {
      statusBadge.classList.toggle('is-open', isOpen);
      statusBadge.classList.toggle('is-closed', !isOpen);
    }
  };
  updateStoreStatus();

  // 2. Hero Interactive Spec Sheet Switcher
  const HERO_TEA_DATA = {
    spring: {
      name: '杉林溪高山烏龍 · 春茶',
      swatchClass: 'swatch--spring',
      liquorLabel: '湯色：蜜綠金黃',
      altitude: '海拔 1,600m 高山茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '輕焙火',
      roastFlavor: '蘭花冷香清揚、茶湯滑順回甘生津',
      lastStep: '5 乾燥',
      highlightLast: false,
      ctaLabel: '預約訂購「當季春茶」',
      formValue: '杉林溪高山烏龍 · 當季春茶 (四兩 150g)'
    },
    winter: {
      name: '杉林溪高山烏龍 · 冬茶',
      swatchClass: 'swatch--winter',
      liquorLabel: '湯色：澄亮鵝黃',
      altitude: '海拔 1,600m 高山茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '極輕焙',
      roastFlavor: '冷山韻味鮮明、茶氣凝鍊持久耐泡',
      lastStep: '5 乾燥',
      highlightLast: false,
      ctaLabel: '預約訂購「嚴選冬茶」',
      formValue: '杉林溪高山烏龍 · 嚴選冬茶 (四兩 150g)'
    },
    roasted: {
      name: '杉林溪高山烏龍 · 熟香烏龍',
      swatchClass: 'swatch--roasted',
      liquorLabel: '湯色：琥珀橙金',
      altitude: '海拔 1,600m 高山茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '中度慢焙',
      roastFlavor: '堅果蜜香與熟果韻、溫潤不傷胃',
      lastStep: '5 慢火精焙',
      highlightLast: true,
      ctaLabel: '預約訂購「熟香烏龍」',
      formValue: '杉林溪熟香熟火烏龍 (四兩 150g)'
    }
  };

  const heroTabs = document.querySelectorAll('.hero-tea-tab[data-hero-tea]');
  const mobileTeaTabs = document.querySelectorAll('.mobile-tea-tab[data-tea-panel]');
  const teaSpecimenCards = document.querySelectorAll('.tea-specimen-card[data-tea-panel]');
  const specNameEl = document.getElementById('spec-tea-name');
  const specDotEl = document.getElementById('spec-liquor-dot');
  const specLiquorEl = document.getElementById('spec-liquor-name');
  const specAltEl = document.getElementById('spec-origin-alt');
  const specRoastEl = document.getElementById('spec-roast-level');
  const specFlavorEl = document.getElementById('spec-roast-flavor');
  const specLastStepEl = document.getElementById('spec-step-last');
  const heroCtaLink = document.getElementById('hero-cta-link');
  const heroSpecSheet = document.getElementById('hero-spec-sheet');
  const teaSelect = document.getElementById('utea');
  const preselectNote = document.getElementById('form-preselect-note');
  let preselectPulseTimer = null;

  const selectTeaInForm = (teaValue, shouldHighlight = true) => {
    if (!teaSelect || !teaValue) return;
    const matchedOpt = Array.from(teaSelect.options).find((opt) => opt.value === teaValue);
    if (!matchedOpt) return;
    teaSelect.value = teaValue;
    teaSelect.classList.remove('is-invalid');
    teaSelect.removeAttribute('aria-invalid');
    const teaErr = document.getElementById('err-utea');
    if (teaErr) teaErr.textContent = '';
    if (preselectNote) {
      preselectNote.textContent = `已為您帶入品項：${matchedOpt.textContent}`;
    }
    if (shouldHighlight) {
      teaSelect.classList.remove('is-preselected');
      void teaSelect.offsetWidth;
      teaSelect.classList.add('is-preselected');
      if (preselectPulseTimer) window.clearTimeout(preselectPulseTimer);
      preselectPulseTimer = window.setTimeout(() => {
        teaSelect.classList.remove('is-preselected');
      }, 1800);
    }
  };

  const syncMobileTeaPanel = (teaKey) => {
    if (!teaKey) return;
    mobileTeaTabs.forEach((tab) => {
      const isMatch = tab.getAttribute('data-tea-panel') === teaKey;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
      tab.setAttribute('tabindex', isMatch ? '0' : '-1');
    });
    teaSpecimenCards.forEach((card) => {
      const isMatch = card.getAttribute('data-tea-panel') === teaKey;
      card.classList.toggle('is-mobile-active', isMatch);
    });
  };

  const applyHeroTea = (tab, allowScroll = true) => {
    const key = tab.getAttribute('data-hero-tea');
    const data = HERO_TEA_DATA[key];
    if (!data) return;

    heroTabs.forEach((btn) => {
      const isMatch = btn === tab;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
      btn.setAttribute('tabindex', isMatch ? '0' : '-1');
    });

    if (heroSpecSheet && tab.id) {
      heroSpecSheet.setAttribute('aria-labelledby', tab.id);
    }
    if (specNameEl) specNameEl.textContent = data.name;
    if (specDotEl) specDotEl.className = 'spec-liquor-dot ' + data.swatchClass;
    if (specLiquorEl) specLiquorEl.textContent = data.liquorLabel;
    if (specAltEl) specAltEl.textContent = data.altitude;
    if (specRoastEl) specRoastEl.textContent = data.roastLevel;
    if (specFlavorEl) specFlavorEl.textContent = data.roastFlavor;
    if (specLastStepEl) {
      specLastStepEl.textContent = data.lastStep;
      specLastStepEl.classList.toggle('is-highlighted', data.highlightLast);
    }
    if (heroCtaLink) {
      heroCtaLink.setAttribute('data-selected-tea', data.formValue);
      heroCtaLink.textContent = data.ctaLabel;
    }
    if (heroSpecSheet) {
      heroSpecSheet.classList.remove('is-refreshed');
      void heroSpecSheet.offsetWidth;
      heroSpecSheet.classList.add('is-refreshed');
    }
    syncMobileTeaPanel(key);

    if (allowScroll && window.innerWidth <= 992 && heroSpecSheet) {
      const specRect = heroSpecSheet.getBoundingClientRect();
      const headerEl = document.getElementById('mobile-header');
      const headerH = headerEl ? headerEl.offsetHeight : 60;
      if (specRect.bottom > window.innerHeight - 12 || specRect.top < headerH) {
        const switcherWrap = tab.closest('.hero-switcher-wrap') || heroSpecSheet;
        const targetTop = window.scrollY + switcherWrap.getBoundingClientRect().top - headerH - 12;
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: Math.max(0, targetTop), behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    }
  };

  const setupTablistKeyboard = (tabNodes) => {
    const list = Array.from(tabNodes);
    list.forEach((tab, idx) => {
      tab.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % list.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + list.length) % list.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = list.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          list[nextIdx].focus();
          list[nextIdx].click();
        }
      });
    });
  };

  mobileTeaTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-tea-panel');
      syncMobileTeaPanel(key);
    });
  });
  setupTablistKeyboard(mobileTeaTabs);

  heroTabs.forEach((tab) => {
    tab.addEventListener('click', () => applyHeroTea(tab, true));
  });
  setupTablistKeyboard(heroTabs);

  // Interactive Compare Strip -> switches mobile tab / highlights desktop card
  const compareItems = document.querySelectorAll('.compare-item[data-compare-tea]');
  let cardHighlightTimer = null;
  compareItems.forEach((item) => {
    item.addEventListener('click', () => {
      const teaKey = item.getAttribute('data-compare-tea');
      if (!teaKey) return;
      compareItems.forEach((btn) => btn.classList.toggle('is-active', btn === item));
      const matchedHeroTab = document.querySelector(`.hero-tea-tab[data-hero-tea="${teaKey}"]`);
      if (matchedHeroTab) applyHeroTea(matchedHeroTab, false);
      else syncMobileTeaPanel(teaKey);

      const targetCard = document.getElementById(`tea-panel-${teaKey}`);
      if (!targetCard) return;
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const headerEl = window.innerWidth <= 992
        ? document.getElementById('mobile-header')
        : document.querySelector('.site-topbar');
      const headerH = headerEl ? headerEl.offsetHeight : 60;
      const rect = targetCard.getBoundingClientRect();
      if (window.innerWidth <= 992 || rect.top < headerH || rect.bottom > window.innerHeight) {
        const y = window.scrollY + rect.top - headerH - 16;
        window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      teaSpecimenCards.forEach((c) => c.classList.remove('is-highlighted-card'));
      targetCard.classList.add('is-highlighted-card');
      if (cardHighlightTimer) window.clearTimeout(cardHighlightTimer);
      cardHighlightTimer = window.setTimeout(() => {
        targetCard.classList.remove('is-highlighted-card');
      }, 1600);
    });
  });

  if (heroCtaLink && teaSelect) {
    heroCtaLink.addEventListener('click', () => {
      const val = heroCtaLink.getAttribute('data-selected-tea');
      if (val) selectTeaInForm(val, true);
    });
  }

  // 3. Product Card Quick Select + Query-String Tea Preselection from 3D Experience (?tea=...)
  const productButtons = document.querySelectorAll('.btn-product-inquire[data-tea]');
  productButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTea = btn.getAttribute('data-tea');
      if (targetTea) selectTeaInForm(targetTea, true);
    });
  });

  const URL_TEA_ALLOWLIST = new Set(['spring', 'winter', 'roasted']);
  const queryTea = new URLSearchParams(window.location.search).get('tea');
  if (queryTea && URL_TEA_ALLOWLIST.has(queryTea)) {
    const matchedTab = document.querySelector(`.hero-tea-tab[data-hero-tea="${queryTea}"]`);
    if (matchedTab) matchedTab.click();
    syncMobileTeaPanel(queryTea);
    if (HERO_TEA_DATA[queryTea]) {
      selectTeaInForm(HERO_TEA_DATA[queryTea].formValue, false);
    }
  }

  // 4. Interactive 5-Step Process Board
  const PROCESS_STEPS = [
    {
      title: '01 · 採菁 — 離枝留嫩，守住葉片完整',
      desc: '清晨露水退去後，茶工嚴選採摘一心二葉鮮嫩茶菁，維持葉片完整無損，不帶老梗與過多雨水，為後續清香走水打下乾淨底子。',
      impact: '葉片完整未壓傷，茶湯就能保持清澈透亮、喝起來不雜不澀。',
      m1Label: '採摘部位',
      m1: '一心二葉至一心三葉',
      m2: '露水退去後手工嫩採',
      m3: '茶湯乾淨清亮、甘甜不雜',
      webp: 'assets/photos/step-1-pluck.webp',
      jpg: 'assets/photos/step-1-pluck.jpg',
      alt: '杉林溪高山茶園採茶工配戴斗笠手工採摘一心二葉茶菁',
      caption: '實拍現場 · 高山茶坡手工嫩採一心二葉'
    },
    {
      title: '02 · 萎凋 — 陽光與室內靜置走水喚香',
      desc: '先經溫和日光萎凋散去表層多餘水分，再移入室內靜置並定時輕翻走水，使葉片緣微發酵轉化，喚醒高山茶特有的清揚花香。',
      impact: '走水夠均勻，熱水一沖下去才有天然蘭花香，而不是生青味。',
      m1Label: '萎凋方式',
      m1: '日光萎凋 ＋ 室內靜置',
      m2: '逐次翻動、均勻消水',
      m3: '激發高山茶細緻蘭花香氣',
      webp: 'assets/photos/step-2-wither.webp',
      jpg: 'assets/photos/step-2-wither.jpg',
      alt: '竹編浪菁筒內部翻動翠綠烏龍茶菁進行走水萎凋',
      caption: '實拍現場 · 竹編浪菁筒翻動走水喚醒花香'
    },
    {
      title: '03 · 炒菁 — 高溫鎖鮮，封存山嵐果膠',
      desc: '在最佳發酵時刻以適度高溫炒菁停止酵素作用，妥善鎖住茶葉翠綠鮮活與天然果膠質，徹底去除生青草味，留存清爽甘醇。',
      impact: '決定一杯茶「青不青、甜不甜」的分水嶺，也是耐泡甜度的來源。',
      m1Label: '殺菁方式',
      m1: '適度高溫鍋炒止酵',
      m2: '去除青氣、留住果膠',
      m3: '保留鮮活翠綠與清甜口感',
      webp: 'assets/photos/step-3-panfire.webp',
      jpg: 'assets/photos/step-3-panfire.jpg',
      alt: '製茶廠內三台不鏽鋼滾筒式炒菁機與大竹篩中翠綠殺菁茶葉',
      caption: '實拍現場 · 高溫滾筒式炒菁機殺菁出鍋'
    },
    {
      title: '04 · 揉捻 — 布球團揉成緊實半球顆粒',
      desc: '將茶葉包入棉布反覆整形與壓揉，逐步揉緊成飽滿勻稱的半球型顆粒，適度破壞葉表細胞組織，讓滋味封存於顆粒之中。',
      impact: '緊實度越均勻，第一泡慢慢展開、連泡六至八次都還有喉韻。',
      m1Label: '揉捻方式',
      m1: '多次反覆布球團揉',
      m2: '外型緊結飽滿半球狀',
      m3: '香氣與茶湯層次穩定釋放',
      webp: 'assets/photos/step-4-roll.webp',
      jpg: 'assets/photos/step-4-roll.jpg',
      alt: '緊實紮捆的白棉布團揉茶球特寫',
      caption: '實拍現場 · 白棉布緊紮茶球反覆團揉塑形'
    },
    {
      title: '05 · 乾燥 — 慢火收乾含水量 4% 以下',
      desc: '最後透過低溫緩慢烘乾去除多餘水氣至含水量 4% 以下，鎖住高山純淨清香；若製作熟香烏龍則進一步以慢火精焙，轉出堅果熟果甘甜。',
      impact: '乾燥徹底加上真空四兩封存，即使放半年一年依然能泡出山頭甜韻。',
      m1Label: '乾燥標準',
      m1: '含水量 4% 以下低溫封乾',
      m2: '春／冬茶輕焙 · 熟香中焙',
      m3: '利於長久存放與穩定醇化',
      webp: 'assets/photos/step-5-dry.webp',
      jpg: 'assets/photos/step-5-dry.jpg',
      alt: '不鏽鋼履帶式熱風乾燥機網帶進料口上的墨綠烏龍茶乾',
      caption: '實拍現場 · 不鏽鋼履帶熱風乾燥機均勻收乾'
    }
  ];

  const procTabs = document.querySelectorAll('.process-step-tab[data-step]');
  const procPanel = document.getElementById('process-stage-panel');
  const procTitle = document.getElementById('proc-stage-title');
  const procDesc = document.getElementById('proc-stage-desc');
  const procImpact = document.getElementById('proc-stage-impact');
  const procM1Label = document.getElementById('proc-m1-label');
  const procM1 = document.getElementById('proc-m1-val');
  const procM2 = document.getElementById('proc-m2-val');
  const procM3 = document.getElementById('proc-m3-val');
  const procWebp = document.getElementById('proc-stage-webp');
  const procImg = document.getElementById('proc-stage-img');
  const procCaption = document.getElementById('proc-stage-caption');

  let procEnterTimer = null;
  procTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.getAttribute('data-step'));
      const step = PROCESS_STEPS[idx];
      if (!step) return;

      procTabs.forEach((btn) => {
        const isMatch = btn === tab;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', String(isMatch));
        btn.setAttribute('tabindex', isMatch ? '0' : '-1');
      });
      if (procPanel && tab.id) {
        procPanel.setAttribute('aria-labelledby', tab.id);
      }

      if (procTitle) procTitle.textContent = step.title;
      if (procDesc) procDesc.textContent = step.desc;
      if (procImpact) procImpact.textContent = step.impact;
      if (procM1Label && step.m1Label) procM1Label.textContent = step.m1Label;
      if (procM1) procM1.textContent = step.m1;
      if (procM2) procM2.textContent = step.m2;
      if (procM3) procM3.textContent = step.m3;
      if (procWebp && step.webp) procWebp.setAttribute('srcset', step.webp);
      if (procImg && step.jpg) {
        procImg.setAttribute('src', step.jpg);
        procImg.setAttribute('alt', step.alt || '');
      }
      if (procCaption && step.caption) procCaption.textContent = step.caption;

      if (procPanel) {
        procPanel.classList.remove('is-stage-entering');
        void procPanel.offsetWidth;
        procPanel.classList.add('is-stage-entering');
        if (procEnterTimer) window.clearTimeout(procEnterTimer);
        procEnterTimer = window.setTimeout(() => {
          procPanel.classList.remove('is-stage-entering');
        }, 360);
      }
    });
  });
  setupTablistKeyboard(procTabs);

  // 5. Vessel Switcher in Brewing Section
  const VESSEL_CONFIG = {
    teapot: {
      tempNum: '95°C ~ 100°C',
      tempDesc: '高山茶顆粒緊實，建議以滾燙沸水充分激發高山茶的冷香與花香。',
      ratioNum: '1 : 20',
      ratioDesc: '一般紫砂壺或瓷壺，茶葉鋪滿壺底約 1/4 至 1/5 空間即可。',
      timeNum: '50 秒',
      timeDesc: '溫潤泡後，第一泡浸泡約 50 秒即可出湯，往後每泡順延 10~15 秒。',
      refillNum: '6 ~ 8 泡',
      refillDesc: '正宗高山手採烏龍葉肉肥厚，可連續回沖 6 至 8 次依然香氣清雅。'
    },
    mug: {
      tempNum: '95°C ~ 100°C',
      tempDesc: '馬克杯可直接沖入熱開水；若想帶甜柔一點可開蓋散熱 10 秒再泡。',
      ratioNum: '約 3g : 300ml',
      ratioDesc: '抓取約十元硬幣大小的一小撮茶粒放入 300ml 馬克杯（茶葉約佔杯底一層）。',
      timeNum: '2 分半 ~ 3 分',
      timeDesc: '浸泡約 2 分半即可喝一半留一半再回沖，避免久浸讓茶湯過濃。',
      refillNum: '3 ~ 4 次回沖',
      refillDesc: '辦公室或旅途也能輕鬆喝到杉林溪花香與不澀回甘。'
    }
  };

  const vesselBtns = document.querySelectorAll('.vessel-btn[data-vessel]');
  const brewingParamsGrid = document.getElementById('brewing-params-grid');
  const bpTempNum = document.getElementById('bp-temp-num');
  const bpTempDesc = document.getElementById('bp-temp-desc');
  const bpRatioNum = document.getElementById('bp-ratio-num');
  const bpRatioDesc = document.getElementById('bp-ratio-desc');
  const bpTimeNum = document.getElementById('bp-time-num');
  const bpTimeDesc = document.getElementById('bp-time-desc');
  const bpRefillNum = document.getElementById('bp-refill-num');
  const bpRefillDesc = document.getElementById('bp-refill-desc');

  let paramsEnterTimer = null;
  vesselBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-vessel');
      const cfg = VESSEL_CONFIG[key];
      if (!cfg) return;

      vesselBtns.forEach((b) => {
        const isMatch = b === btn;
        b.classList.toggle('is-active', isMatch);
        b.setAttribute('aria-selected', String(isMatch));
        b.setAttribute('tabindex', isMatch ? '0' : '-1');
      });
      if (brewingParamsGrid && btn.id) {
        brewingParamsGrid.setAttribute('aria-labelledby', btn.id);
      }

      if (bpTempNum) bpTempNum.textContent = cfg.tempNum;
      if (bpTempDesc) bpTempDesc.textContent = cfg.tempDesc;
      if (bpRatioNum) bpRatioNum.textContent = cfg.ratioNum;
      if (bpRatioDesc) bpRatioDesc.textContent = cfg.ratioDesc;
      if (bpTimeNum) bpTimeNum.textContent = cfg.timeNum;
      if (bpTimeDesc) bpTimeDesc.textContent = cfg.timeDesc;
      if (bpRefillNum) bpRefillNum.textContent = cfg.refillNum;
      if (bpRefillDesc) bpRefillDesc.textContent = cfg.refillDesc;

      if (brewingParamsGrid) {
        brewingParamsGrid.classList.remove('is-params-entering');
        void brewingParamsGrid.offsetWidth;
        brewingParamsGrid.classList.add('is-params-entering');
        if (paramsEnterTimer) window.clearTimeout(paramsEnterTimer);
        paramsEnterTimer = window.setTimeout(() => {
          brewingParamsGrid.classList.remove('is-params-entering');
        }, 420);
      }
    });
  });
  setupTablistKeyboard(vesselBtns);

  // 6. Out-Pour Steep Countdown Timer (drift-proof deadline + gentle Web Audio chime + next-steep flow)
  const steepChips = Array.from(document.querySelectorAll('.steep-chip[data-seconds]'));
  const timerDisplay = document.getElementById('timer-display');
  const timerStatus = document.getElementById('timer-status');
  const timerStartBtn = document.getElementById('btn-timer-start');
  const timerResetBtn = document.getElementById('btn-timer-reset');
  const timerSoundBtn = document.getElementById('btn-timer-sound');
  const timerProgressBar = document.getElementById('timer-progress-bar');
  const timerClockFace = document.getElementById('timer-clock-face');

  const setTimerProgress = (ratio) => {
    if (!timerProgressBar) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    timerProgressBar.style.transform = `scaleX(${clamped.toFixed(4)})`;
  };

  let selectedChipIdx = 0;
  let selectedSeconds = 50;
  let selectedLabel = '第 1 泡';
  let remainingSeconds = 50;
  let deadlineMs = 0;
  let pendingNextIdx = -1;
  let timerInterval = null;
  let timerSoundEnabled = true;
  let brewAudioCtx = null;

  const ensureAudioContext = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!brewAudioCtx) brewAudioCtx = new AudioCtx();
      if (brewAudioCtx.state === 'suspended') {
        brewAudioCtx.resume().catch(() => {});
      }
      return brewAudioCtx;
    } catch {
      return null;
    }
  };

  const playBrewChime = () => {
    if (!timerSoundEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [880, 1174.66]; // Gentle A5 -> D6 tea-bell double chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.22);
        gain.gain.setValueAtTime(0.0001, now + i * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.22 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.22 + 0.9);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.22);
        osc.stop(now + i * 0.22 + 0.95);
      });
    } catch {
      // Safely ignore audio failures on restricted environments
    }
  };

  const formatTime = (sec) => {
    const safeSec = Math.max(0, sec);
    const m = String(Math.floor(safeSec / 60)).padStart(2, '0');
    const s = String(safeSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const stopTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  };

  const renderTimerClock = () => {
    if (timerDisplay) timerDisplay.textContent = formatTime(remainingSeconds);
  };

  const selectSteepChip = (idx, announce = true) => {
    const chip = steepChips[idx];
    if (!chip) return;
    stopTimer();
    pendingNextIdx = -1;
    selectedChipIdx = idx;
    steepChips.forEach((c, i) => {
      const isMatch = i === idx;
      c.classList.toggle('is-active', isMatch);
      c.setAttribute('aria-pressed', String(isMatch));
    });
    selectedSeconds = Number(chip.getAttribute('data-seconds')) || 50;
    selectedLabel = chip.getAttribute('data-label') || `第 ${idx + 1} 泡`;
    remainingSeconds = selectedSeconds;
    renderTimerClock();
    setTimerProgress(1);
    if (timerClockFace) timerClockFace.classList.remove('is-done');

    if (timerStartBtn) timerStartBtn.textContent = '開始計時';
    if (announce && timerStatus) {
      timerStatus.className = 'timer-status-line';
      timerStatus.textContent = `已選${selectedLabel}（${selectedSeconds} 秒），注入沸水後按下開始`;
    }
  };

  const startCountdown = () => {
    stopTimer();
    deadlineMs = Date.now() + remainingSeconds * 1000;
    if (timerClockFace) timerClockFace.classList.remove('is-done');
    setTimerProgress(remainingSeconds / selectedSeconds);
    if (timerStartBtn) timerStartBtn.textContent = '暫停計時';
    if (timerStatus) {
      timerStatus.className = 'timer-status-line';
      timerStatus.textContent = `${selectedLabel} 浸泡中，準備出湯⋯`;
    }

    const tick = () => {
      const remainMs = Math.max(0, deadlineMs - Date.now());
      setTimerProgress(remainMs / (selectedSeconds * 1000));
      const nextRemaining = Math.max(0, Math.ceil(remainMs / 1000));
      if (nextRemaining !== remainingSeconds) {
        remainingSeconds = nextRemaining;
        renderTimerClock();
      }
      if (nextRemaining <= 0) {
        stopTimer();
        setTimerProgress(0);
        if (timerClockFace) timerClockFace.classList.add('is-done');
        playBrewChime();
        const nextIdx = selectedChipIdx + 1;
        if (nextIdx < steepChips.length) {
          const nextSec = Number(steepChips[nextIdx].getAttribute('data-seconds')) || 65;
          pendingNextIdx = nextIdx;
          if (timerStartBtn) {
            timerStartBtn.textContent = `開始第 ${nextIdx + 1} 泡 (${nextSec}s)`;
          }
          if (timerStatus) {
            timerStatus.className = 'timer-status-line is-done';
            timerStatus.textContent = `✓ ${selectedLabel}出湯時間到，請倒盡茶湯享用！可接著泡第 ${nextIdx + 1} 泡。`;
          }
        } else {
          pendingNextIdx = -1;
          if (timerStartBtn) timerStartBtn.textContent = '重新計時第 6 泡';
          if (timerStatus) {
            timerStatus.className = 'timer-status-line is-done';
            timerStatus.textContent = `✓ ${selectedLabel}出湯時間到，請倒盡茶湯享用！`;
          }
        }
      }
    };

    timerInterval = setInterval(tick, 250);
  };

  if (timerSoundBtn) {
    timerSoundBtn.addEventListener('click', () => {
      timerSoundEnabled = !timerSoundEnabled;
      timerSoundBtn.setAttribute('aria-pressed', String(timerSoundEnabled));
      timerSoundBtn.classList.toggle('is-muted', !timerSoundEnabled);
      timerSoundBtn.textContent = timerSoundEnabled ? '出湯提示音：開' : '出湯提示音：靜音';
      if (timerSoundEnabled) {
        ensureAudioContext();
      }
    });
  }

  steepChips.forEach((chip, idx) => {
    chip.addEventListener('click', () => selectSteepChip(idx, true));
  });

  if (timerStartBtn) {
    timerStartBtn.addEventListener('click', () => {
      ensureAudioContext();
      if (timerInterval) {
        const remainMs = Math.max(0, deadlineMs - Date.now());
        remainingSeconds = Math.max(0, Math.ceil(remainMs / 1000));
        setTimerProgress(remainMs / (selectedSeconds * 1000));
        renderTimerClock();
        stopTimer();
        timerStartBtn.textContent = '繼續計時';
        if (timerStatus) {
          timerStatus.className = 'timer-status-line';
          timerStatus.textContent = `已暫停（${selectedLabel} 剩餘 ${remainingSeconds} 秒）`;
        }
        return;
      }

      if (pendingNextIdx >= 0 && pendingNextIdx < steepChips.length) {
        selectSteepChip(pendingNextIdx, false);
        startCountdown();
        return;
      }

      if (remainingSeconds <= 0) {
        remainingSeconds = selectedSeconds;
        renderTimerClock();
      }

      startCountdown();
    });
  }

  if (timerResetBtn) {
    timerResetBtn.addEventListener('click', () => {
      stopTimer();
      pendingNextIdx = -1;
      remainingSeconds = selectedSeconds;
      renderTimerClock();
      setTimerProgress(1);
      if (timerClockFace) timerClockFace.classList.remove('is-done');
      if (timerStartBtn) timerStartBtn.textContent = '開始計時';
      if (timerStatus) {
        timerStatus.className = 'timer-status-line';
        timerStatus.textContent = `已重置為${selectedLabel}（${selectedSeconds} 秒）`;
      }
    });
  }

  // 7. LINE ID One-Click Copy Button
  const copyLineBtn = document.getElementById('btn-copy-line');
  const copyFeedback = document.getElementById('line-copy-feedback');
  if (copyLineBtn && copyFeedback) {
    const defaultCopyLabel = copyLineBtn.textContent;
    let copyResetTimer = null;

    copyLineBtn.addEventListener('click', async () => {
      const lineId = copyLineBtn.getAttribute('data-line-id') || '@680xyqql';
      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(lineId);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = lineId;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        copyLineBtn.classList.add('is-copied');
        copyLineBtn.textContent = '✓ 已複製';
        copyFeedback.textContent = `已複製 ${lineId}`;
        copyResetTimer = window.setTimeout(() => {
          copyLineBtn.classList.remove('is-copied');
          copyLineBtn.textContent = defaultCopyLabel;
          copyFeedback.textContent = '';
        }, 2500);
      } catch {
        copyLineBtn.classList.remove('is-copied');
        copyLineBtn.textContent = defaultCopyLabel;
        copyFeedback.textContent = `請手動複製 ${lineId}`;
        copyResetTimer = window.setTimeout(() => {
          copyFeedback.textContent = '';
        }, 4000);
      }
    });
  }

  // 8. Mobile Navigation Drawer Toggle
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-item, .btn-drawer-3d, .btn-drawer-cta');

  if (mobileMenuToggle && mobileNavDrawer) {
    mobileNavDrawer.inert = true;

    const toggleMobileMenu = (forceState, returnFocus = false) => {
      const isOpen = typeof forceState === 'boolean'
        ? forceState
        : !mobileNavDrawer.classList.contains('is-open');

      mobileNavDrawer.classList.toggle('is-open', isOpen);
      mobileNavDrawer.inert = !isOpen;
      if (mobileNavBackdrop) {
        mobileNavBackdrop.classList.toggle('is-open', isOpen);
      }
      mobileMenuToggle.classList.toggle('is-active', isOpen);
      mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenuToggle.setAttribute('aria-label', isOpen ? '關閉選單' : '開啟選單');

      if (!isOpen && returnFocus) {
        mobileMenuToggle.focus();
      }
    };

    mobileMenuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileMenu();
    });

    if (mobileNavBackdrop) {
      mobileNavBackdrop.addEventListener('click', () => toggleMobileMenu(false, false));
    }

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => toggleMobileMenu(false, false));
    });

    document.addEventListener('click', (e) => {
      if (!mobileNavDrawer.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
        toggleMobileMenu(false, false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNavDrawer.classList.contains('is-open')) {
        toggleMobileMenu(false, true);
      }
    });
  }

  // 9. Google Form Submission -> Hardened Validation, Formula Injection Defense & Anti-Spam
  const EXPECTED_FORM_ACTION = 'https://docs.google.com/forms/d/e/1FAIpQLSdz_uBY2gX00KyCRygSRAhi27kaD3kgXnGyckxNyDYfAlHjfw/formResponse';
  const ALLOWED_TEA_OPTIONS = new Set([
    '杉林溪高山烏龍 · 當季春茶 (四兩 150g)',
    '杉林溪高山烏龍 · 嚴選冬茶 (四兩 150g)',
    '杉林溪熟香熟火烏龍 (四兩 150g)',
    '客製化商務/年節茶葉禮盒',
    '預約前往實體門市試茶'
  ]);
  const DUPLICATE_COOLDOWN_MS = 30000;
  const RAPID_DEBOUNCE_MS = 3000;
  const SUBMIT_META_STORAGE_KEY = 'deyi_last_inquiry_meta';
  let lastSubmitMeta = { ts: 0, fingerprint: '' };
  let lastSubmitted = null;

  // Defend Google Sheets / CSV export against spreadsheet formula injection
  const sanitizeForSheet = (raw) => {
    const cleaned = String(raw || '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .trim();
    if (/^[=+\-@\t\r]/.test(cleaned)) {
      return "'" + cleaned;
    }
    return cleaned;
  };

  const validateContact = (rawContact) => {
    const val = String(rawContact || '').trim();
    if (val.length < 3 || val.length > 60) {
      return '請輸入有效聯絡電話或 LINE ID（3 至 60 字以內）。';
    }
    const digits = val.replace(/\D/g, '');
    if (/^[\d\s\-()+]+$/.test(val)) {
      if (digits.length < 8 || digits.length > 15) {
        return '電話號碼長度不足，請輸入完整手機（10 碼）或市話（含區碼，至少 8 碼）。';
      }
      return '';
    }
    if (digits.length >= 8 || /^@?[A-Za-z0-9._-]{4,60}$/.test(val)) {
      return '';
    }
    return '請輸入有效手機／市話（至少 8 碼數字）或 4 字以上 LINE ID（不含空白）。';
  };

  const getLastSubmitMeta = () => {
    let stored = { ts: 0, fingerprint: '' };
    try {
      const parsed = JSON.parse(window.localStorage.getItem(SUBMIT_META_STORAGE_KEY) || 'null');
      if (parsed && Number.isFinite(parsed.ts)) {
        stored = { ts: parsed.ts, fingerprint: String(parsed.fingerprint || '') };
      }
    } catch {
      stored = { ts: 0, fingerprint: '' };
    }
    return stored.ts > lastSubmitMeta.ts ? stored : lastSubmitMeta;
  };

  const recordSubmitMeta = (ts, fingerprint) => {
    lastSubmitMeta = { ts, fingerprint };
    try {
      window.localStorage.setItem(SUBMIT_META_STORAGE_KEY, JSON.stringify(lastSubmitMeta));
    } catch {
      // Ignore storage restriction in private mode
    }
  };

  // Expose pure validation helpers on a sealed namespace for automated checks
  window.__DEYI_FORM_SECURITY__ = Object.freeze({
    sanitizeForSheet,
    validateContact,
    ALLOWED_TEA_OPTIONS: Array.from(ALLOWED_TEA_OPTIONS)
  });

  const inquiryForm = document.getElementById('deyi-inquiry-form');
  const submitBtn = document.getElementById('btn-submit-inquiry');
  const statusMsg = document.getElementById('form-status-msg');
  const nameInput = document.getElementById('uname');
  const contactInput = document.getElementById('ucontact');
  const msgInput = document.getElementById('umsg');
  const honeypotInput = document.getElementById('uwebsite');
  const errName = document.getElementById('err-uname');
  const errContact = document.getElementById('err-ucontact');
  const errTea = document.getElementById('err-utea');
  const errMsg = document.getElementById('err-umsg');

  const setFieldError = (el, errEl, message) => {
    if (!el) return;
    el.classList.add('is-invalid');
    el.setAttribute('aria-invalid', 'true');
    if (errEl) errEl.textContent = message;
  };

  const clearFieldError = (el, errEl) => {
    if (!el) return;
    el.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
    if (errEl) errEl.textContent = '';
  };

  const setStatusError = (message) => {
    statusMsg.replaceChildren();
    statusMsg.setAttribute('role', 'alert');
    statusMsg.className = 'form-status-msg is-error';
    statusMsg.textContent = message;
  };

  const clearStatusMsg = () => {
    statusMsg.replaceChildren();
    statusMsg.setAttribute('role', 'status');
    statusMsg.className = 'form-status-msg';
  };

  const renderReceipt = (data) => {
    statusMsg.replaceChildren();
    statusMsg.setAttribute('role', 'status');
    statusMsg.className = 'form-status-msg is-success';

    const title = document.createElement('p');
    title.className = 'receipt-title';
    title.appendChild(document.createTextNode('✓ 已收到您的訂購／詢價需求'));
    const noPaySpan = document.createElement('span');
    noPaySpan.className = 'text-nowrap';
    noPaySpan.textContent = '（免先付款）';
    title.appendChild(noPaySpan);
    statusMsg.appendChild(title);

    const list = document.createElement('ul');
    list.className = 'receipt-list';
    const items = [
      ['稱呼：', data.name],
      ['聯絡方式：', data.contact],
      ['選購品項：', data.teaLabel]
    ];
    if (data.msg) items.push(['備註：', data.msg]);
    items.forEach(([label, val]) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = label;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(val));
      list.appendChild(li);
    });
    statusMsg.appendChild(list);

    const note = document.createElement('p');
    note.className = 'receipt-note';
    note.appendChild(document.createTextNode('我們將於營業時間（週一至週六 09:00–18:00）聯繫確認現貨與配送。若超過一個營業日未收到回覆，歡迎直接致電 '));
    const telLink = document.createElement('a');
    telLink.href = 'tel:0492752193';
    telLink.className = 'tabular-nums';
    telLink.textContent = '049-2752193';
    note.appendChild(telLink);
    note.appendChild(document.createTextNode(' 或聯絡 '));
    const lineLink = document.createElement('a');
    lineLink.href = 'https://line.me/R/ti/p/@680xyqql';
    lineLink.target = '_blank';
    lineLink.rel = 'noopener noreferrer';
    lineLink.textContent = '官方 LINE (@680xyqql) ↗';
    const srNewWin = document.createElement('span');
    srNewWin.className = 'sr-only';
    srNewWin.textContent = '（另開新視窗）';
    lineLink.appendChild(srNewWin);
    note.appendChild(lineLink);
    note.appendChild(document.createTextNode('。'));
    statusMsg.appendChild(note);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-receipt-edit';
    editBtn.textContent = '發現資料填錯？帶回重填';
    editBtn.addEventListener('click', () => {
      if (!lastSubmitted) return;
      nameInput.value = lastSubmitted.name;
      contactInput.value = lastSubmitted.contact;
      teaSelect.value = lastSubmitted.teaValue;
      msgInput.value = lastSubmitted.msg;
      clearFieldError(nameInput, errName);
      clearFieldError(contactInput, errContact);
      clearFieldError(teaSelect, errTea);
      clearFieldError(msgInput, errMsg);
      clearStatusMsg();
      contactInput.focus();
    });
    statusMsg.appendChild(editBtn);
  };

  if (inquiryForm && submitBtn && statusMsg && nameInput && contactInput && teaSelect && msgInput) {
    nameInput.addEventListener('input', () => clearFieldError(nameInput, errName));
    contactInput.addEventListener('input', () => clearFieldError(contactInput, errContact));
    teaSelect.addEventListener('change', () => {
      clearFieldError(teaSelect, errTea);
      if (preselectNote) preselectNote.textContent = '';
    });
    msgInput.addEventListener('input', () => clearFieldError(msgInput, errMsg));

    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFieldError(nameInput, errName);
      clearFieldError(contactInput, errContact);
      clearFieldError(teaSelect, errTea);
      clearFieldError(msgInput, errMsg);

      // Verify form target was not tampered in DOM
      if (inquiryForm.getAttribute('action') !== EXPECTED_FORM_ACTION) {
        setStatusError('表單傳送目標異常，請重新整理頁面，或直接致電 049-2752193 訂購。');
        return;
      }

      const rawName = nameInput.value.trim();
      const rawContact = contactInput.value.trim();
      const rawTea = teaSelect.value;
      const rawTeaLabel = teaSelect.options[teaSelect.selectedIndex]
        ? teaSelect.options[teaSelect.selectedIndex].textContent
        : rawTea;
      const rawMsg = msgInput.value.trim();

      // Honeypot trap: silently accept bot submissions without hitting Google Form
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        lastSubmitted = { name: rawName || '訪客', contact: rawContact, teaValue: rawTea, teaLabel: rawTeaLabel, msg: rawMsg };
        inquiryForm.reset();
        teaSelect.classList.remove('is-preselected');
        if (preselectNote) preselectNote.textContent = '';
        renderReceipt(lastSubmitted);
        return;
      }

      // Unified inline field validation
      let firstInvalid = null;
      if (rawName.length < 1 || rawName.length > 40) {
        setFieldError(nameInput, errName, '請輸入您的稱呼（1 至 40 字以內）。');
        if (!firstInvalid) firstInvalid = nameInput;
      }
      const contactErrMsg = validateContact(rawContact);
      if (contactErrMsg) {
        setFieldError(contactInput, errContact, contactErrMsg);
        if (!firstInvalid) firstInvalid = contactInput;
      }
      if (!ALLOWED_TEA_OPTIONS.has(rawTea)) {
        setFieldError(teaSelect, errTea, '所選茶品項目不正確，請從下拉選單重新選擇。');
        if (!firstInvalid) firstInvalid = teaSelect;
      }
      if (rawMsg.length > 400) {
        setFieldError(msgInput, errMsg, '備註與提問內容請精簡於 400 字以內。');
        if (!firstInvalid) firstInvalid = msgInput;
      }
      if (firstInvalid) {
        setStatusError('請先確認上方標示紅框的欄位內容。');
        firstInvalid.focus();
        return;
      }

      // Smart duplicate cooldown (blocks identical resubmission within 30s, allows fixing typo after 3s debounce)
      const now = Date.now();
      const fingerprint = [rawName, rawContact, rawTea, rawMsg].join('|');
      const prevMeta = getLastSubmitMeta();
      const elapsed = now - prevMeta.ts;
      if (prevMeta.ts > 0 && elapsed >= 0) {
        if (prevMeta.fingerprint === fingerprint && elapsed < DUPLICATE_COOLDOWN_MS) {
          const remain = Math.ceil((DUPLICATE_COOLDOWN_MS - elapsed) / 1000);
          setStatusError(`這筆相同的詢價剛剛已送出過，請稍候 ${remain} 秒，或直接致電 049-2752193。`);
          return;
        }
        if (elapsed < RAPID_DEBOUNCE_MS) {
          const remain = Math.ceil((RAPID_DEBOUNCE_MS - elapsed) / 1000);
          setStatusError(`送出過於頻繁，請稍候 ${remain} 秒後再試。`);
          return;
        }
      }

      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = '訂購單傳送中...';
      clearStatusMsg();

      // Explicitly map only allowlisted entry IDs with spreadsheet-safe sanitization
      const urlEncodedData = new URLSearchParams();
      urlEncodedData.append('entry.1445876736', sanitizeForSheet(rawName));
      urlEncodedData.append('entry.797744910', sanitizeForSheet(rawContact));
      urlEncodedData.append('entry.1473249251', rawTea);
      urlEncodedData.append('entry.1008197756', sanitizeForSheet(rawMsg));

      try {
        await fetch(EXPECTED_FORM_ACTION, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: urlEncodedData.toString()
        });

        recordSubmitMeta(Date.now(), fingerprint);
        lastSubmitted = { name: rawName, contact: rawContact, teaValue: rawTea, teaLabel: rawTeaLabel, msg: rawMsg };
        inquiryForm.reset();
        teaSelect.classList.remove('is-preselected');
        if (preselectNote) preselectNote.textContent = '';
        renderReceipt(lastSubmitted);
      } catch (err) {
        setStatusError('傳送時發生網路異常，已保留您填寫的資料。請稍後再試，或直接撥打 049-2752193。');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    });
  }

  // 10. 3D Module CDN / Offline Resilience Guard (tea-craft.html only)
  const tea3dSection = document.getElementById('tea-craft-3d');
  if (tea3dSection) {
    const fallbackEl = document.getElementById('tea3d-fallback');
    const fallbackTitle = document.getElementById('tea3d-fallback-title');
    const fallbackDesc = document.getElementById('tea3d-fallback-desc');
    const retryBtn = document.getElementById('tea3d-fallback-retry');
    const canvasShell = tea3dSection.querySelector('.tea3d-canvas-shell');
    const hudTop = tea3dSection.querySelector('.tea3d-hud-top');
    const controlsDock = tea3dSection.querySelector('.tea3d-controls-dock');

    const showTea3dCdnFallback = () => {
      if (tea3dSection.dataset.tea3dReady === 'true') return;
      if (fallbackEl) fallbackEl.classList.add('is-visible');
      if (canvasShell) canvasShell.hidden = true;
      if (hudTop) hudTop.hidden = true;
      if (controlsDock) controlsDock.hidden = true;
      if (fallbackTitle) fallbackTitle.textContent = '目前無法連線載入 3D 製茶場景';
      if (fallbackDesc) {
        fallbackDesc.textContent = '可能是網路連線受限或外部 3D 元件載入逾時；您仍可閱讀下方完整五道製茶工藝流程，或點選下方按鈕重試：';
      }
      if (retryBtn) {
        retryBtn.hidden = false;
      }
    };

    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        window.location.reload();
      });
    }

    window.addEventListener('error', (e) => {
      const target = e && e.target;
      if (target && target.tagName === 'SCRIPT' && String(target.src || '').includes('tea-3d.js')) {
        showTea3dCdnFallback();
      }
    }, true);

    window.setTimeout(() => {
      if (tea3dSection.dataset.tea3dReady !== 'true') {
        showTea3dCdnFallback();
      }
    }, 6000);
  }
});

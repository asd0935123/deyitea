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

  // 2. Hero Interactive Spec Sheet Switcher (5 Classic Teas + 1 Seasonal Limited)
  const HERO_TEA_DATA = {
    alpine: {
      name: '杉林溪高山茶',
      swatchClass: 'swatch--alpine',
      liquorLabel: '湯色：蜜綠金黃',
      originPlace: '南投・杉林溪',
      altitude: '海拔 1,600m 高山茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '輕發酵',
      roastFlavor: '蘭花冷香清揚、茶湯滑順回甘生津',
      steps: [
        { label: '1 採菁', highlight: false },
        { label: '2 萎凋', highlight: false },
        { label: '3 浪菁', highlight: false },
        { label: '4 殺菁', highlight: false },
        { label: '5 揉捻', highlight: false },
        { label: '6 乾燥', highlight: false }
      ],
      processAriaLabel: '查看六道製茶工序詳細說明：採菁、萎凋、浪菁、殺菁、揉捻、乾燥',
      ctaLabel: '預約訂購「杉林溪高山茶」',
      formValue: '杉林溪高山茶 (四兩 150g)'
    },
    dongding: {
      name: '凍頂烏龍',
      swatchClass: 'swatch--dongding',
      liquorLabel: '湯色：金黃琥珀',
      originPlace: '南投・鹿谷',
      altitude: '凍頂茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '中發酵・中焙火',
      roastFlavor: '熟果韻與焙火暖香平衡、甘醇紮實',
      steps: [
        { label: '1 採菁', highlight: false },
        { label: '2 萎凋', highlight: false },
        { label: '3 浪菁', highlight: false },
        { label: '4 殺菁', highlight: false },
        { label: '5 揉捻', highlight: false },
        { label: '6 乾燥', highlight: false }
      ],
      processAriaLabel: '製程同高山茶六道工序：採菁、萎凋、浪菁、殺菁、揉捻、乾燥',
      ctaLabel: '預約訂購「凍頂烏龍」',
      formValue: '凍頂烏龍 (四兩 150g)'
    },
    heavyroast: {
      name: '精緻重焙烏龍',
      swatchClass: 'swatch--heavyroast',
      liquorLabel: '湯色：深琥珀紅',
      originPlace: '南投・杉林溪',
      altitude: '海拔 1,600m 高山茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '中發酵・重焙火',
      roastFlavor: '濃郁堅果焦糖熟香、溫潤醇厚不刮胃',
      steps: [
        { label: '1 採菁', highlight: false },
        { label: '2 萎凋', highlight: false },
        { label: '3 浪菁', highlight: false },
        { label: '4 殺菁', highlight: false },
        { label: '5 揉捻', highlight: false },
        { label: '6 乾燥', highlight: false },
        { label: '7 挑梗', highlight: true },
        { label: '8 焙火', highlight: true }
      ],
      processAriaLabel: '六道製程後另加挑梗與焙火：採菁、萎凋、浪菁、殺菁、揉捻、乾燥、挑梗、焙火',
      ctaLabel: '預約訂購「精緻重焙烏龍」',
      formValue: '精緻重焙烏龍 (四兩 150g)'
    },
    black: {
      name: '小葉紅茶',
      swatchClass: 'swatch--black',
      liquorLabel: '湯色：豔紅琥珀',
      originPlace: '南投・杉林溪',
      altitude: '海拔 1,600m 高山茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '全發酵・無焙火',
      roastFlavor: '天然蜜香與溫柔果香、甜柔不苦澀',
      steps: [
        { label: '1 採菁', highlight: false },
        { label: '2 萎凋', highlight: false },
        { label: '3 發酵', highlight: true },
        { label: '4 揉捻', highlight: false },
        { label: '5 乾燥', highlight: false }
      ],
      processAriaLabel: '查看小葉紅茶五道製程：採菁、萎凋、發酵、揉捻、乾燥（無殺菁）',
      ctaLabel: '預約訂購「小葉紅茶」',
      formValue: '小葉紅茶 (四兩 150g)'
    },
    jinxuan: {
      name: '清香金萱',
      swatchClass: 'swatch--jinxuan',
      liquorLabel: '湯色：淡雅金黃',
      originPlace: '南投・杉林溪',
      altitude: '海拔 1,600m 高山茶區 · 四兩 150g · NT$ 2,000',
      roastLevel: '輕發酵・無焙火',
      roastFlavor: '淡雅奶香與清新花甜尾韻、柔滑好入口',
      steps: [
        { label: '1 採菁', highlight: false },
        { label: '2 萎凋', highlight: false },
        { label: '3 浪菁', highlight: false },
        { label: '4 殺菁', highlight: false },
        { label: '5 揉捻', highlight: false },
        { label: '6 乾燥', highlight: false }
      ],
      processAriaLabel: '製程同高山茶六道工序：採菁、萎凋、浪菁、殺菁、揉捻、乾燥',
      ctaLabel: '預約訂購「清香金萱」',
      formValue: '清香金萱 (四兩 150g)'
    },
    seasonal: {
      name: '季節限定',
      swatchClass: 'swatch--seasonal',
      liquorLabel: '依當季批次',
      originPlace: '依當季批次',
      altitude: '南投精選茶區 · 限量釋出 · 請洽詢售價',
      roastLevel: '隨節氣調整',
      roastFlavor: '每季限量精製，歡迎洽詢當季風味與現貨',
      steps: [
        { label: '依當季限量批次精製 · 歡迎洽詢茶莊確認', highlight: true, isNote: true }
      ],
      processAriaLabel: '季節限定批次製程依當季調整，前往查看六道基礎製茶工序',
      ctaLabel: '詢問「季節限定」現貨',
      formValue: '季節限定茶品（詢問當季現貨）'
    }
  };

  const heroTabs = document.querySelectorAll('.hero-tea-tab[data-hero-tea]');
  const mobileTeaTabs = document.querySelectorAll('.mobile-tea-tab[data-tea-panel]');
  const teaSpecimenCards = document.querySelectorAll('.tea-specimen-card[data-tea-panel]');
  const specNameEl = document.getElementById('spec-tea-name');
  const specDotEl = document.getElementById('spec-liquor-dot');
  const specLiquorEl = document.getElementById('spec-liquor-name');
  const specOriginPlaceEl = document.getElementById('spec-origin-place');
  const specAltEl = document.getElementById('spec-origin-alt');
  const specRoastEl = document.getElementById('spec-roast-level');
  const specFlavorEl = document.getElementById('spec-roast-flavor');
  const specProcessGridEl = document.getElementById('spec-process-grid');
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
    if (specOriginPlaceEl && data.originPlace) specOriginPlaceEl.textContent = data.originPlace;
    if (specAltEl) specAltEl.textContent = data.altitude;
    if (specRoastEl) specRoastEl.textContent = data.roastLevel;
    if (specFlavorEl) specFlavorEl.textContent = data.roastFlavor;
    if (specProcessGridEl && Array.isArray(data.steps)) {
      specProcessGridEl.className = `spec-process-grid steps-count-${data.steps.length}`;
      if (data.processAriaLabel) {
        specProcessGridEl.setAttribute('aria-label', data.processAriaLabel);
      }
      const frag = document.createDocumentFragment();
      data.steps.forEach((step) => {
        const span = document.createElement('span');
        span.className = 'spec-step-box'
          + (step.highlight ? ' is-highlighted' : '')
          + (step.isNote ? ' is-note' : '');
        span.textContent = step.label;
        frag.appendChild(span);
      });
      specProcessGridEl.replaceChildren(frag);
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

  // Top Taste Guide Filter Bar (desktop filters grid, mobile activates primary match)
  const productsGrid = document.getElementById('products-grid');
  const tasteChips = document.querySelectorAll('.taste-chip[data-taste-filter]');
  const tasteGuideHint = document.getElementById('taste-guide-hint');
  const TASTE_META = {
    all: {
      hint: '',
      primary: 'alpine'
    },
    floral: {
      hint: '已為您篩選清雅花香茶款：「杉林溪高山茶（茶莊招牌）」與「清香金萱（新手入門）」。',
      primary: 'alpine'
    },
    roasted: {
      hint: '已為您篩選焙火暖厚茶款：「凍頂烏龍（均衡中焙）」與「精緻重焙烏龍（醇厚重焙）」。',
      primary: 'dongding'
    },
    sweet: {
      hint: '已為您篩選無火味蜜香茶款：「小葉紅茶（全發酵・冷熱皆宜）」。',
      primary: 'black'
    }
  };

  tasteChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.getAttribute('data-taste-filter') || 'all';
      const meta = TASTE_META[filter] || TASTE_META.all;
      tasteChips.forEach((btn) => {
        const active = btn === chip;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      if (tasteGuideHint) {
        tasteGuideHint.textContent = meta.hint;
      }

      if (productsGrid) {
        productsGrid.classList.toggle('is-filtered', filter !== 'all');
      }
      teaSpecimenCards.forEach((card) => {
        const group = card.getAttribute('data-taste-group');
        const matches = filter === 'all' || group === filter;
        card.classList.toggle('is-filtered-out', !matches);
      });
      mobileTeaTabs.forEach((tab) => {
        const group = tab.getAttribute('data-taste-group');
        tab.classList.toggle('is-taste-match', filter !== 'all' && group === filter);
      });
      if (window.innerWidth <= 992 && filter !== 'all' && meta.primary) {
        syncMobileTeaPanel(meta.primary);
      }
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

  const URL_TEA_ALLOWLIST = new Set(['alpine', 'dongding', 'heavyroast', 'black', 'jinxuan', 'seasonal']);
  const LEGACY_TEA_ALIAS = { spring: 'alpine', winter: 'alpine', roasted: 'heavyroast' };
  const rawQueryTea = new URLSearchParams(window.location.search).get('tea');
  const queryTea = rawQueryTea && LEGACY_TEA_ALIAS[rawQueryTea] ? LEGACY_TEA_ALIAS[rawQueryTea] : rawQueryTea;
  if (queryTea && URL_TEA_ALLOWLIST.has(queryTea)) {
    const matchedTab = document.querySelector(`.hero-tea-tab[data-hero-tea="${queryTea}"]`);
    if (matchedTab) {
      applyHeroTea(matchedTab, false);
    } else if (queryTea !== 'seasonal') {
      syncMobileTeaPanel(queryTea);
    }
    if (HERO_TEA_DATA[queryTea]) {
      selectTeaInForm(HERO_TEA_DATA[queryTea].formValue, false);
    }
  }

  // 4. Interactive 6-Step Process Board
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
      title: '02 · 萎凋 — 日光與室內靜置，均勻消水',
      desc: '茶菁先在遮雨棚下經溫和日光萎凋散去表層多餘水分，再移入室內鋪放於層層竹編笳藶萎凋架上靜置透氣，讓葉片軟化並慢慢消水。',
      impact: '水分由葉梗均勻散失，後續發酵與香氣轉化才會乾淨不悶青。',
      m1Label: '萎凋方式',
      m1: '日光萎凋 ＋ 室內笳藶靜置',
      m2: '薄攤透氣、避免日曬過度',
      m3: '葉質軟化、帶出自然青花韻',
      webp: 'assets/photos/step-2-indoor-wither.webp',
      jpg: 'assets/photos/step-2-indoor-wither.jpg',
      alt: '德億製茶廠室內層層堆疊的竹編笳藶萎凋架與攤放的烏龍茶菁',
      caption: '實拍現場 · 室內竹編笳藶萎凋架靜置走水'
    },
    {
      title: '03 · 浪菁 — 動靜交替翻動，喚醒清雅高山花香',
      desc: '萎凋期間反覆透過竹編浪菁筒輕轉翻動，或以笳藶手浪讓茶菁均勻摩擦再靜置走水，動靜交替帶動烏龍茶特有的輕至中度發酵。',
      impact: '浪菁與靜置的節奏決定發酵深淺，香氣由青草氣轉為細緻花香與果香。',
      m1Label: '浪菁方式',
      m1: '竹編浪菁筒翻動 ／ 笳藶手浪',
      m2: '動靜交替、輕柔走水',
      m3: '喚醒清雅高山花香與甘韻',
      webp: 'assets/photos/step-2-wither.webp',
      jpg: 'assets/photos/step-2-wither.jpg',
      alt: '竹編浪菁筒內部翻動翠綠烏龍茶菁進行走水與浪菁',
      caption: '實拍現場 · 竹編浪菁筒翻動走水喚醒花香'
    },
    {
      title: '04 · 殺菁 — 高溫滾筒止酵，封存山嵐果膠',
      desc: '在最適發酵時刻送入斜傾式滾筒殺菁機，瞬間破壞氧化酵素停止發酵，徹底去除生青草味，鎖住茶葉翠綠鮮活與天然果膠質。',
      impact: '決定一杯烏龍「青不青、甜不甜」的分水嶺；小葉紅茶則略過此步改走全發酵。',
      m1Label: '殺菁方式',
      m1: '高溫滾筒旋轉止酵',
      m2: '去除青氣、留住果膠',
      m3: '保留鮮活翠綠與清甜口感',
      webp: 'assets/photos/step-3-panfire.webp',
      jpg: 'assets/photos/step-3-panfire.jpg',
      alt: '製茶廠內三台不鏽鋼滾筒式殺菁機與大竹篩中翠綠殺菁茶葉',
      caption: '實拍現場 · 高溫滾筒式殺菁機殺菁出鍋'
    },
    {
      title: '05 · 揉捻 — 布球團揉成緊實半球顆粒',
      desc: '將茶葉包入棉布反覆整形與壓揉，逐步揉緊成飽滿勻稱的半球型顆粒，適度擠出茶汁附著葉表，讓滋味封存於顆粒之中。',
      impact: '緊實度越均勻，第一沖慢慢展開、連沖六至八次都還有喉韻。',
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
      title: '06 · 乾燥 — 慢火收乾含水量 4% 以下',
      desc: '最後透過熱風乾燥去除多餘水氣至含水量 4% 以下，鎖住高山純淨清香；若製作精緻重焙烏龍，還會再進行人工挑梗與多道慢火重焙。',
      impact: '乾燥徹底加上真空四兩封存，即使存放半年一年依然能沖出山頭甜韻。',
      m1Label: '乾燥標準',
      m1: '含水量 4% 以下低溫封乾',
      m2: '重焙烏龍另增挑梗與重焙',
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
      tempDesc: '烏龍類建議 95°C–100°C 沸水激發山頭香；小葉紅茶與清香金萱可微降至 90°C–95°C 更顯清甜。',
      ratioNum: '1 : 20',
      ratioDesc: '一般紫砂壺或瓷壺，球型烏龍鋪滿壺底約 1/4 至 1/5 空間；條索狀小葉紅茶約置入 1/3 壺身。',
      timeNum: '90 秒',
      timeDesc: '第一沖浸泡 90 秒讓茶葉充分舒展，第二沖縮短為 60 秒，第三沖起每沖遞增 10 秒。',
      refillNum: '6 ~ 8 沖',
      refillDesc: '正宗高山手採茶菁葉肉肥厚，可連續回沖 6 至 8 沖依然香氣甘甜。'
    },
    mug: {
      tempNum: '90°C ~ 98°C',
      tempDesc: '馬克杯可直接沖入熱開水；沖泡小葉紅茶或清香金萱時開蓋散熱 10–15 秒更甜柔。',
      ratioNum: '約 3g : 300ml',
      ratioDesc: '抓取約十元硬幣大小的一小撮球型茶粒放入 300ml 馬克杯（茶葉約佔杯底一層）。',
      timeNum: '2 分半 ~ 3 分',
      timeDesc: '浸泡約 2 分半即可喝一半留一半再回沖，避免久浸讓茶湯過濃。',
      refillNum: '3 ~ 4 次回沖',
      refillDesc: '辦公室或旅途也能輕鬆喝到自然花香、焙香與不澀回甘。'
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

  const STEEP_LABELS = ['第一沖', '第二沖', '第三沖', '第四沖', '第五沖', '第六沖'];
  let selectedChipIdx = 0;
  let selectedSeconds = 90;
  let selectedLabel = STEEP_LABELS[0];
  let remainingSeconds = 90;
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
    selectedSeconds = Number(chip.getAttribute('data-seconds')) || 90;
    selectedLabel = chip.getAttribute('data-label') || STEEP_LABELS[idx] || `第 ${idx + 1} 沖`;
    remainingSeconds = selectedSeconds;
    renderTimerClock();
    setTimerProgress(1);
    if (timerClockFace) timerClockFace.classList.remove('is-done');

    if (timerStartBtn) timerStartBtn.textContent = '開始計時';
    if (announce && timerStatus) {
      timerStatus.className = 'timer-status-line';
      timerStatus.textContent = `已選${selectedLabel}（${selectedSeconds} 秒），注入熱水後按下開始`;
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
          const nextSec = Number(steepChips[nextIdx].getAttribute('data-seconds')) || 60;
          const nextLabel = steepChips[nextIdx].getAttribute('data-label') || STEEP_LABELS[nextIdx] || `第 ${nextIdx + 1} 沖`;
          pendingNextIdx = nextIdx;
          if (timerStartBtn) {
            timerStartBtn.textContent = `開始${nextLabel} (${nextSec}s)`;
          }
          if (timerStatus) {
            timerStatus.className = 'timer-status-line is-done';
            timerStatus.textContent = `✓ ${selectedLabel}出湯時間到，請倒盡茶湯享用！可接著沖${nextLabel}。`;
          }
        } else {
          pendingNextIdx = -1;
          if (timerStartBtn) timerStartBtn.textContent = `重新計時${STEEP_LABELS[steepChips.length - 1] || '第六沖'}`;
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
    '杉林溪高山茶 (四兩 150g)',
    '凍頂烏龍 (四兩 150g)',
    '精緻重焙烏龍 (四兩 150g)',
    '小葉紅茶 (四兩 150g)',
    '清香金萱 (四兩 150g)',
    '季節限定茶品（詢問當季現貨）',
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

  const qtyChips = document.querySelectorAll('.qty-chip[data-qty]');
  let selectedQty = '';
  const syncQtyChips = (val) => {
    selectedQty = val || '';
    qtyChips.forEach((chip) => {
      const active = chip.getAttribute('data-qty') === selectedQty && selectedQty !== '';
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  };
  qtyChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-qty') || '';
      syncQtyChips(selectedQty === val ? '' : val);
    });
  });

  const copyPlainText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.className = 'form-hp-field';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    document.body.removeChild(helper);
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
    if (data.qty) items.push(['預計包數：', data.qty]);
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

    const actions = document.createElement('div');
    actions.className = 'receipt-actions';

    const copyLineBtn = document.createElement('button');
    copyLineBtn.type = 'button';
    copyLineBtn.className = 'btn-receipt-line-copy';
    copyLineBtn.textContent = '複製明細傳 LINE';
    copyLineBtn.addEventListener('click', async () => {
      const lines = [
        '您好，想詢問／訂購德億茶莊：',
        `稱呼：${data.name}`,
        `聯絡方式：${data.contact}`,
        `品項：${data.teaLabel}`
      ];
      if (data.qty) lines.push(`預計包數：${data.qty}`);
      if (data.msg) lines.push(`備註：${data.msg}`);
      try {
        await copyPlainText(lines.join('\n'));
        copyLineBtn.textContent = '✓ 已複製！請貼至官方 LINE';
        copyLineBtn.classList.add('is-copied');
      } catch {
        copyLineBtn.textContent = '請長按上方明細複製';
      }
    });
    actions.appendChild(copyLineBtn);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-receipt-edit';
    editBtn.textContent = '發現資料填錯？帶回重填';
    editBtn.addEventListener('click', () => {
      if (!lastSubmitted) return;
      nameInput.value = lastSubmitted.name;
      contactInput.value = lastSubmitted.contact;
      teaSelect.value = lastSubmitted.teaValue;
      syncQtyChips(lastSubmitted.qty || '');
      msgInput.value = lastSubmitted.msg;
      clearFieldError(nameInput, errName);
      clearFieldError(contactInput, errContact);
      clearFieldError(teaSelect, errTea);
      clearFieldError(msgInput, errMsg);
      clearStatusMsg();
      contactInput.focus();
    });
    actions.appendChild(editBtn);

    statusMsg.appendChild(actions);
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
      const rawQty = selectedQty;
      const composedMsg = rawQty
        ? `[預計數量：${rawQty}] ${rawMsg}`.trim().slice(0, 400)
        : rawMsg;

      // Honeypot trap: silently accept bot submissions without hitting Google Form
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        lastSubmitted = { name: rawName || '訪客', contact: rawContact, teaValue: rawTea, teaLabel: rawTeaLabel, qty: rawQty, msg: rawMsg };
        inquiryForm.reset();
        syncQtyChips('');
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
      const fingerprint = [rawName, rawContact, rawTea, rawQty, rawMsg].join('|');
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
      urlEncodedData.append('entry.1008197756', sanitizeForSheet(composedMsg));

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
        lastSubmitted = { name: rawName, contact: rawContact, teaValue: rawTea, teaLabel: rawTeaLabel, qty: rawQty, msg: rawMsg };
        inquiryForm.reset();
        syncQtyChips('');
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
        fallbackDesc.textContent = '可能是網路連線受限或外部 3D 元件載入逾時；您仍可閱讀下方完整六道製茶工藝流程，或點選下方按鈕重試：';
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

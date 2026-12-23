  // 이 파일 하나를 여섯 페이지가 같이 써요: HOME index.html · 공지사항 notice.html · 마일리지 mileage.html · 서율로그 log.html · 메뉴판 menu.html · 처음 오셨나요? guide.html
  // 페이지 이름은 <body data-page="home|notice|mileage|log|menu|guide">. 그리는 함수마다 자기 칸이 없는 페이지에서는 그냥 지나가요.
  // (예전 기록 페이지 records.html 은 HOME 의 기록 · 아카이브로 보내 주는 작은 파일이에요. 이 파일을 쓰지 않아요)
  const PAGE = document.body.dataset.page || 'home';
  const PF0 = (window.SEOYUL && window.SEOYUL.publicFeatures) || {};
  // 상점은 마일리지 공개 + 봇이 보낸 상점이 '교환 가능'(정식 오픈 뒤)일 때만 보여요. 그 전에는 상점 칸 자리에 '1월 공개' 짧은 안내만 있고(품목 · 가격 · 잔액 없음), 상점 보기 버튼은 그 안내로 가요.
  const MI0 = (window.SEOYUL && window.SEOYUL.mileage) || null;
  const SHOP0 = PF0.mileage === true && !!(MI0 && MI0.shop && MI0.shop.open === true);
  const MAILY = (window.SEOYUL && window.SEOYUL.log && /^https:\/\/maily\.so\//.test(String(window.SEOYUL.log.url || ''))) ? window.SEOYUL.log.url : 'https://maily.so/seoyullog';
  // 이 브라우저에만 남기는 작은 기억(처음 온 분 카드 · 켠 별). 막혀 있으면 기억 없이 동작해요.
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 기억 못 해도 괜찮아요 */ } }
  };
  // 전에 와 본 분인지: 이 사이트가 남기는 기억(처음 온 분 카드 · 켠 별 · 튜토리얼 · 율무 · 업데이트 소식)이 하나라도 있으면 와 본 분이에요.
  // 이 페이지가 무언가 적기 전에 먼저 봐요(처음 오셨나요? 페이지는 열자마자 seenGuide 를 적어요).
  const RETURNING = ['seoyul.seenGuide', 'seoyul.explore', 'seoyul.tutorialDone', 'seoyul.yulmu', 'seoyul.updatesSeen'].some(k => LS.get(k) != null);
  let UPD_OPEN = false; // 업데이트 소식 창이 떠 있는 동안 true. 율무의 저절로 뜨는 말은 창을 닫은 뒤로 미뤄요.

  // 예전 한 페이지 시절 주소(#칸 이름) → 새 자리. 봇의 !메뉴판 답이 https://seoyul-fm.github.io/#menuboard 를 알려 줘요.
  // #home · #schedule · #records · #mvp · #workshop · #archive 는 HOME 에 있어서 옮기지 않아요(제작 공방이 공개 전이면 HOME 맨 위에 머물러요).
  // #join(구독 플랜)은 처음 오셨나요?의 더 즐기기로 가요(구독 문을 누르면 플랜 창이 떠요). #log 는 서율로그 페이지로.
  // 마일리지가 공개 전이면 #mileage · #shop 도 HOME 에 머물러요. 상점이 열리기 전에는 #shop 이 '1월 공개' 안내로 가요.
  (function oldAnchors() {
    const id = location.hash.slice(1);
    if (PAGE === 'home') {
      const MOVED = {
        guide: 'notice.html', reactions: 'menu.html#rx', onair: 'guide.html#about', menuboard: 'menu.html#menuboard',
        join: 'guide.html#more', log: 'log.html'
      };
      if (PF0.mileage === true) { MOVED.mileage = 'mileage.html'; MOVED.shop = 'mileage.html#shop'; }
      const to = MOVED[id];
      if (to) location.replace(to);
    } else if (PAGE === 'menu' && id === 'workshop') location.replace('index.html#workshop'); // 제작 공방은 HOME 의 기록 · 아카이브 사이로 옮겼어요
    else if (PAGE === 'guide' && id === 'join') history.replaceState(null, '', '#more'); // 1차 미리보기의 guide.html#join → 더 즐기기
    else if (PAGE === 'mileage' && PF0.mileage !== true) location.replace('index.html'); // 공개 전에는 마일리지 페이지가 없어요
  })();

  // ===== 위 메뉴 · 휴대폰 아래 탭 · 더보기 · 아래 링크 (메뉴 목록은 여기 한 곳에만) =====
  // feature 가 있는 메뉴는 컨트롤 센터 '공개 설정'에서 켠 것만 보여요.
  // 순서를 바꾸려면 NAV(위 메뉴 · 아래 링크) · TABS(휴대폰 아래 탭) · MORE(더보기 안)만 고치면 돼요.
  // 컴퓨터 위 메뉴 = HOME · 공지사항 · 마일리지(공개했을 때만) · 서율로그 · 메뉴판 · ✨처음 오셨나요?
  // 휴대폰: 아래 탭 = HOME · 공지사항 · 마일리지(공개했을 때만) · 서율로그 · 더보기. '더보기' 안 = 메뉴판 · 처음 오셨나요?
  // 서율로그 바로 가기(메일리)는 HOME 첫 화면의 '스푼 프로필' 옆 버튼이에요.
  const NAV = [
    { key: 'home', href: 'index.html', label: 'HOME', emo: '🏠', page: 'home' },
    { key: 'notice', href: 'notice.html', label: '공지사항', emo: '📌', page: 'notice', note: '방송 약속과 혜택 기준' },
    { key: 'mileage', href: 'mileage.html', label: '마일리지', emo: '🌙', page: 'mileage', feature: 'mileage' },
    { key: 'log', href: 'log.html', label: '서율로그', emo: '🪶', page: 'log', note: '한 달에 한 번 오는 편지' },
    { key: 'menu', href: 'menu.html', label: '메뉴판', emo: '📜', page: 'menu', note: '스푼 리액션과 룰렛 규칙' },
    { key: 'guide', href: 'guide.html', label: '✨처음 오셨나요?', short: '처음 오셨나요?', emo: '✨', page: 'guide', hi: true, note: '별을 켜며 2분 둘러보기' }
  ];
  const TABS = ['home', 'notice', 'mileage', 'log'];
  const MORE = ['menu', 'guide'];
  (function buildNav() {
    const items = NAV.filter(n => !n.feature || PF0[n.feature] === true);
    const tabs = TABS.map(k => items.find(n => n.key === k)).filter(Boolean);
    const more = MORE.map(k => items.find(n => n.key === k)).filter(Boolean);
    const attrs = (n, where) => `href="${n.href}" data-page="${n.page}" data-track="${where}-${n.key}"`;
    const header = document.getElementById('nav');
    if (header) header.innerHTML = '<div class="nav-in">'
      + '<a class="brand" href="index.html" data-track="nav-brand">서율 <b>FM</b> <span class="freq">23.0MHz</span></a>'
      + '<nav class="links" id="links" aria-label="메뉴">' + items.map(n => `<a ${attrs(n, 'nav')}${n.hi ? ' class="hi"' : ''}>${n.label}</a>`).join('') + '</nav>'
      + '</div><div class="nav-dial"></div>';
    const tab = document.getElementById('tabbar');
    if (tab) tab.innerHTML = tabs.map(n => `<a ${attrs(n, 'tab')}><span class="ti" aria-hidden="true">${n.emo}</span><span class="tl">${n.short || n.label}</span></a>`).join('')
      + `<button type="button" class="tab-more" id="tabMore" data-pages="${more.map(n => n.page).join(' ')}" aria-haspopup="dialog" aria-controls="moreSheet" data-track="tab-more"><span class="ti" aria-hidden="true">⋯</span><span class="tl">더보기</span></button>`;
    const foot = document.getElementById('footLinks');
    if (foot) foot.innerHTML = items.map(n => `<a href="${n.href}" data-track="footer-${n.key}">${n.short || n.label}</a>`).join('');
    if (tab) {
      // 더보기: 아래에서 올라오는 작은 창. 닫기 = ✕ · 바깥 · Esc · 메뉴를 고르면
      const sheet = document.createElement('div');
      sheet.className = 'more-sheet'; sheet.id = 'moreSheet'; sheet.hidden = true;
      sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'moreTitle');
      const row = (n, href, extra, track) => `<a href="${href}"${extra} data-track="${track}"${n.page === PAGE ? ' aria-current="page" class="on"' : ''}><span class="me" aria-hidden="true">${n.emo}</span><span class="mt"><b>${n.short || n.label}</b><small>${n.note || ''}</small></span><span class="mg" aria-hidden="true">${extra ? '↗' : '›'}</span></a>`;
      sheet.innerHTML = '<div class="more-box"><div class="more-hd"><b id="moreTitle">더보기</b><button type="button" class="more-x" data-close aria-label="닫기">✕</button></div>'
        + more.map(n => row(n, n.href, '', 'more-' + n.key)).join('') + '</div>';
      document.body.appendChild(sheet);
      const btn = document.getElementById('tabMore');
      // 열려 있는 동안 Tab · Shift+Tab 은 창 안(✕ · 메뉴)에서만 돌아요. Esc 로 닫아요.
      const key = (e) => {
        if (e.key === 'Escape') return close();
        if (e.key !== 'Tab') return;
        const f = [...sheet.querySelectorAll('.more-box a[href], .more-box button')];
        if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i < 0 || i === f.length - 1 ? 0 : i + 1)].focus();
      };
      function close() { if (sheet.hidden) return; sheet.hidden = true; document.removeEventListener('keydown', key); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', () => {
        if (!sheet.hidden) return close();
        sheet.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.addEventListener('keydown', key);
        const x = sheet.querySelector('.more-x'); if (x) x.focus();
      });
      sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('[data-close]') || e.target.closest('a')) close(); });
    }
  })();

  // 베타 기능(마일리지·제작 공방)은 컨트롤 센터 '공개 설정'에서 켠 것만 보여요. 플래그가 없으면 자리째 없애요(섹션 · 빠른 버튼 · 튜토리얼의 별).
  // 상점(#shop · [data-feature="shop"] 상점 보기 버튼)은 마일리지가 공개되면 남아요. 상점이 열리기 전(SHOP0 아님)에는 #shop 안을 '1월 공개' 안내로 바꿔요.
  (function hideBetaSections() {
    const ON = { mileage: PF0.mileage === true, workshop: PF0.workshop === true, shop: PF0.mileage === true };
    ['mileage', 'workshop', 'shop'].forEach((id) => {
      if (ON[id]) return;
      document.querySelectorAll('[data-feature="' + id + '"]').forEach(el => el.remove());
      const sec = document.getElementById(id);
      if (sec) sec.remove();
    });
    const shopSec = document.getElementById('shop');
    if (shopSec && !SHOP0) {
      // 잠긴 글처럼: 뒤에는 흐린 빈 줄(품목 이름 · 가격 없음, 상점 데이터는 사이트에 없어요), 위에는 자물쇠 + 안내 두 줄
      const ph = [62, 48, 70, 54, 40].map(w => `<li><span class="ph-name" style="width:${w}%"></span><span class="ph-chip"></span></li>`).join('');
      shopSec.innerHTML = '<div class="label">Shop</div><h2>마일리지 상점</h2>'
        + `<div class="mini mi-shop-card mi-shop-lock"><ul class="mi-shop mi-shop-ph" aria-hidden="true">${ph}</ul>`
        + '<div class="mi-lock-cover"><svg class="mi-lock-ic" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
        + '<p class="mi-lock-t">마일리지 상점은 1월에 공개될 예정이에요.</p><p class="mi-lock-s">모은 마일리지로 바꿀 수 있는 것들이 열려요.</p></div></div>';
    }
  })();

  const nav = document.getElementById('nav');
  const sections = [...document.querySelectorAll('main section')];
  // 지금 페이지의 메뉴를 빛나게(페이지마다 메뉴 하나). 더보기 안의 페이지면 '더보기' 탭이 빛나요.
  (function markNav() {
    document.querySelectorAll('#links a[data-page], #tabbar a[data-page]').forEach(a => {
      const on = a.dataset.page === PAGE;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page');
    });
    const more = document.getElementById('tabMore');
    if (more) more.classList.toggle('active', String(more.dataset.pages || '').split(' ').includes(PAGE));
  })();

  // 리빌(스르륵 등장)
  const ioReveal = new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ioReveal.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.reveal').forEach(s => ioReveal.observe(s));

  // 스크롤 위치로 현재 섹션 판정 → 메뉴/섹션 빛남 (바는 숨기지 않음)
  function onScroll() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 24);
    const line = y + 150;
    let cur = sections[0];
    for (const s of sections) { if (s.offsetTop <= line) cur = s; }
    sections.forEach(s => s.classList.toggle('active', s === cur));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('load', onScroll);
  onScroll();

  // ===== 컨트롤 센터 데이터 =====
  // data/site-data.js 가 window.SEOYUL 을 채웁니다. 없으면 아래 기본값으로 폴백합니다.
  const DATA = window.SEOYUL || {};
  const META = DATA.meta || {};
  // 2400일 카드가 켜져 있나(사이트 데이터 anniversary). 켜져 있으면 HOME 에서 처음 온 분 카드는 안 떠요(2026-12-22 DJ).
  // (율무가 HOME 에서 먼저 거는 튜토리얼 초대 말은 2026-12-23 DJ 결정으로 아예 없어졌어요.)
  const ANNIV_ON = PAGE === 'home' && !!(DATA.anniversary && typeof DATA.anniversary === 'object' && DATA.anniversary.title);
  // 카드가 오늘 방송 한 줄 자리를 차지하는 건 카드 날짜 당일(이 브라우저 날짜) + 결과가 아직 없을 때만(2026-12-23 DJ).
  // 다른 날이거나 결과가 공개되면 오늘 방송 한 줄은 그대로 보이고, 카드는 스푼 프로필 · 서율로그 버튼 아래로 가요.
  const ANNIV_IN_PILL = ANNIV_ON && (() => {
    const A = DATA.anniversary, R = (A.results && typeof A.results === 'object') ? A.results : {};
    const has = (arr) => Array.isArray(arr) && arr.some(x => x && (String(x.name || '').trim() || has(x.picks)));
    const n = new Date(), iso = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    return A.date === iso && !(has(R.exam) || has(R.awards) || has(R.draws));
  })();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const resolveUrl = (u) => (u === '@subscribeUrl')
    ? (META.subscribeUrl || 'https://www.spooncast.net/kr/channel/5894715/tab/home?plan=0')
    : (u || '');

  // ===== 공통 텍스트/링크 (meta) =====
  (function applyMeta() {
    const tag = document.getElementById('heroTag');
    if (tag && META.heroTag) tag.textContent = META.heroTag;
    const about = document.getElementById('heroAbout');
    if (about && META.heroAbout) about.innerHTML = META.heroAbout; // <br> 허용(관리 저장 시 안전화)
    const sp = document.getElementById('heroSpoonLink');
    if (sp && META.spoonProfileUrl) sp.href = META.spoonProfileUrl;
    const sub = document.getElementById('subscribeLink');
    if (sub && META.subscribeUrl) sub.href = META.subscribeUrl;
    const hl = document.getElementById('heroLogLink');
    if (hl) hl.href = MAILY;
    const asub = document.getElementById('archiveSubmit');
    if (asub) { if (META.archiveSubmitUrl) { asub.href = META.archiveSubmitUrl; asub.style.display = ''; } else { asub.style.display = 'none'; } }
  })();

  // ===== 설명서/리액션 북 공용 아코디언 헬퍼 =====
  const GCATS = { basic: { ko: '기본', emo: '📻' }, rule: { ko: '지켜주세요', emo: '🤍' }, benefit: { ko: '혜택·기준', emo: '🎁' } };
  const GCLASS = { basic: 'basic', rule: 'rule', benefit: 'benefit' };
  function gItemHtml(it) {
    const c = GCATS[it.category] || GCATS.basic;
    const cls = GCLASS[it.category] || 'basic';
    const pin = it.pinned ? '<span class="gpin">📌</span>' : '';
    const body = esc(it.body || '').replace(/\n/g, '<br>');
    return `<div class="gitem ${cls}">
        <button class="ghead">
          <span class="gcat ${cls}">${c.emo} ${c.ko}</span>
          ${pin}<span class="gtitle">${esc(it.title || '')}</span>
          <span class="gdate">${esc(it.date || '')}</span><span class="gchev">›</span>
        </button>
        <div class="gbody">${body}</div>
      </div>`;
  }
  // 고정(📌) 먼저, 그 안에서 날짜 최신순
  const gSort = (a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.date || '').localeCompare(String(a.date || ''));
  function gWire(container) {
    container.querySelectorAll('.ghead').forEach(h => h.addEventListener('click', () => h.parentNode.classList.toggle('open')));
  }

  // ===== 설명서 (카테고리 + 아코디언 + 필터) =====
  document.querySelectorAll('.gacc[data-cats]').forEach(function renderGuide(acc) {
    const all = (DATA.guide && DATA.guide.items) || [];
    // place === 'reactions' 항목은 설명서가 아니라 리액션 북에서 보여줘요.
    // data-cats 의 종류만: 공지사항 = basic,rule(함께하는 약속) + benefit(혜택 · 기준) · 처음 오셨나요? = basic,rule · 메뉴판 = benefit
    const cats = String(acc.dataset.cats || '').split(',').map(s => s.trim()).filter(Boolean);
    const guideItems = all.filter(it => it.place !== 'reactions' && (!cats.length || cats.includes(it.category || 'basic')));
    const hasRx = all.some(it => it.place === 'reactions');
    const draw = (filter) => {
      const list = guideItems.filter(it => filter === 'all' || it.category === filter).slice().sort(gSort);
      if (!list.length) { acc.innerHTML = '<p class="lead" style="opacity:.6">아직 등록된 내용이 없어요.</p>'; return; }
      acc.innerHTML = list.map(gItemHtml).join('');
      gWire(acc);
    };
    draw('all');
    const f = document.getElementById('gfilter');
    if (f) f.querySelectorAll('span').forEach(s => s.addEventListener('click', () => {
      f.querySelectorAll('span').forEach(x => x.classList.remove('on'));
      s.classList.add('on');
      draw(s.getAttribute('data-f'));
    }));
    // 리액션·실드·룰렛 규칙은 메뉴판 페이지에 있어요(처음 오셨나요? 페이지에서만 알려 줘요)
    if (hasRx && PAGE === 'guide') {
      const note = document.createElement('p');
      note.className = 'lead';
      note.style.marginTop = '14px';
      note.innerHTML = '🎲 스푼 메뉴 · 리액션 · 룰렛 규칙은 <a href="menu.html" data-track="guide-to-menu">메뉴판</a>에서 볼 수 있어요 →';
      acc.parentNode.appendChild(note);
    }
  });

  // ===== 리액션 북 — 명령어 안내 · 룰렛 메뉴판 (#menuboard) =====
  // 컨트롤 센터 '공개 설정'(SEOYUL.publicFeatures.menuBoard)이 켜졌을 때만 보여요. 꺼져 있으면(기본) 자리째 없애요.
  // SEOYUL.botGuide = { commands:[{group,items:[{cmd,desc}]}], roulette:['항목 이름', …], managers:[{cmd,desc}] } (봇 설정에서 자동으로 나와요. 확률은 없어요)
  // 명령어 안내 = 청취자 명령어 묶음들 → 👮 매니저만 사용 가능한 명령어 묶음(2026-12-21, managers 가 있을 때만)
  // 설명서 항목과 같은 모양으로 접혀 있고, 제목 줄(화살표)을 누르면 펼쳐져요. 내용이 없는 항목은 만들지 않아요.
  (function renderBotGuide() {
    const board = document.getElementById('menuboard');
    if (!board) return;
    const PF = DATA.publicFeatures || {};
    const G = DATA.botGuide || {};
    const groups = (Array.isArray(G.commands) ? G.commands : [])
      .map(g => ({ group: g && g.group, items: (g && Array.isArray(g.items) ? g.items : []).filter(it => it && it.cmd) }))
      .filter(g => g.items.length);
    const names = (Array.isArray(G.roulette) ? G.roulette : []).map(n => String(n == null ? '' : n).trim()).filter(Boolean);
    // G.managers = [{cmd,desc}] 권한이 매니저+DJ 인 명령어(봇 권한 표에서 자동, DJ만 · 신청곡 명령어는 안 와요).
    // 명령어 안내 안에서 청취자 명령어 묶음들 아래에 '👮 매니저만 사용 가능한 명령어' 묶음으로 바로 보여요(따로 접지 않아요)
    const mgrs = (Array.isArray(G.managers) ? G.managers : []).filter(it => it && it.cmd);
    if (mgrs.length) groups.push({ group: '👮 매니저만 사용 가능한 명령어', items: mgrs, mgr: true });
    if (PF.menuBoard !== true || (!groups.length && !names.length)) { board.remove(); return; }
    const item = (id, tag, title, body) => `<div class="gitem" id="${id}">
        <button class="ghead" data-track="menuboard-${id === 'gCmd' ? 'commands' : 'roulette'}">
          <span class="gcat info">${tag}</span>
          <span class="gtitle">${title}</span>
          <span class="gchev">›</span>
        </button>
        <div class="gbody">${body}</div>
      </div>`;
    const cmdHtml = '<div class="gcmd" id="gCmdList">' + groups.map(g => `<div class="gcmd-g${g.mgr ? ' gcmd-mgr" id="gMgrHead' : ''}">${esc(g.group)}</div>`
      + g.items.map(it => `<div class="gcmd-r"><b class="cmd">${esc(it.cmd)}</b><span class="desc">${esc(it.desc)}</span></div>`).join('')).join('') + '</div>';
    const rlHtml = '<ul class="groul" id="gRouletteList">' + names.map(n => `<li>${esc(n)}</li>`).join('') + '</ul>';
    board.innerHTML = (groups.length ? item('gCmd', '💬 명령어', '명령어 안내', cmdHtml) : '') + (names.length ? item('gRoulette', '🎰 룰렛', '룰렛 메뉴판', rlHtml) : '');
    board.style.display = '';
    gWire(board);
    // 명령어 안내가 보일 때만 첫 줄에 '채팅 명령어'를 적어요(꺼져 있으면 HTML 기본 글 그대로)
    const lead = document.getElementById('menuLead');
    if (lead) lead.innerHTML = '스푼으로 할 수 있는 것, 룰렛, 채팅 명령어를<br>한곳에 모았어요.';
  })();
  // 메뉴판 바로 가기 주소(스푼 라이브 스튜디오 명령어에 넣는 링크): menu.html#roulette · #commands 는 그 칸을 펼친 채로, #reactions 는 리액션 · 룰렛 규칙으로.
  // 명령어 안내 · 룰렛 메뉴판이 공개 전이면(칸이 없으면) 주소의 #칸을 지우고 메뉴판 맨 위에서 시작해요. 실제 스크롤은 아래 landOnHash 가 해요.
  const MENU_ANCHORS = { roulette: 'gRoulette', commands: 'gCmd', reactions: 'rx' };
  (function menuAnchors() {
    const id = location.hash.slice(1);
    if (PAGE !== 'menu' || !MENU_ANCHORS[id]) return;
    const el = document.getElementById(MENU_ANCHORS[id]);
    if (!el) { history.replaceState(null, '', location.pathname + location.search); scrollTo(0, 0); return; }
    if (el.classList.contains('gitem')) el.classList.add('open');
  })();
  // 처음 오셨나요?의 메뉴판 문: 명령어 안내를 공개했을 때만 '채팅 명령어'를 말해요
  (function menuDoorText() {
    const dd = document.querySelector('.door[data-track="door-menu"] .dd');
    if (dd && PF0.menuBoard === true) dd.innerHTML = '스푼으로 할 수 있는 것과<br>룰렛 · 채팅 명령어를 모았어요.';
  })();

  // ===== 리액션 북 — 규정 아코디언 (place:'reactions') =====
  (function renderReactionRules() {
    const acc = document.getElementById('rxacc');
    if (!acc) return;
    const all = (DATA.guide && DATA.guide.items) || [];
    const rx = all.filter(it => it.place === 'reactions').slice().sort(gSort);
    if (!rx.length) { acc.style.display = 'none'; return; }
    acc.innerHTML = rx.map(gItemHtml).join('');
    gWire(acc);
  })();

  // ===== 서율로그 페이지 (log.html: 소개 #log → 맛보기 글 #taste → 지난 호 #issues) =====
  // SEOYUL.log = { heading, body, url, excerpt?, excerptFrom? } (컨트롤 센터 › 🌐 웹페이지 › 서율로그). 맛보기 글이 비어 있으면 그 칸을 빼요.
  (function renderLog() {
    const L = DATA.log || {};
    const h = document.getElementById('logHeading');
    if (h && L.heading) h.textContent = L.heading;
    const b = document.getElementById('logBody');
    if (b && L.body) b.innerHTML = esc(L.body).replace(/\n/g, '<br>'); // 줄바꿈 보존
    const a = document.getElementById('logLink');
    const url = L.url || META.mailyUrl;
    if (a && url) a.href = url;
    const taste = document.getElementById('taste');
    if (taste) {
      const ex = String(L.excerpt == null ? '' : L.excerpt).trim();
      const from = String(L.excerptFrom == null ? '' : L.excerptFrom).trim();
      const q = document.getElementById('logExcerpt');
      if (!ex || !q) taste.remove();
      else {
        q.innerHTML = esc(ex).replace(/\n/g, '<br>');
        const f = document.getElementById('logExcerptFrom');
        if (f) { f.textContent = from; f.hidden = !from; }
      }
    }
  })();

  // ===== 서율 마일리지 / 밤 티어 =====
  // SEOYUL.mileage = { season:{id,number,beta,ship,emoji,name,label,accent,start,end,startAt,endAt,officialStart,betaServicePoints}, tiers:[{id,short,name,threshold,desc,image}], ranking:[{nickname,points,tier,title?}] (TOP 5, title = 이번 시즌에 산 칭호), shop:{status,open,items:[{name,price,desc}]} }
  // mileage.lookup = { '<sha256 hex of normKey(닉네임)>': [{tier,points,remaining,streak,rank,balance,title?}] } (내 점수 찾기, ID 없음. rank = 시즌 순위, balance = 상점에서 쓸 수 있는 마일리지)
  // mileage.updatedAt = 숫자를 만든 시각(ISO). 내 점수 찾기 결과에 'YYYY.MM.DD HH:mm 기준' 으로 보여요.
  // 키가 없으면 아래 기본값(봇 설정 기본과 동일)으로 폴백합니다. 시즌은 달력 기준 2달(1·3·5·7·9·11월 1일 00:00 KST, 방송 시작일 기준).
  (function renderMileage() {
    const FALLBACK_TIERS = [
      { id: 'first', short: '첫밤', name: '첫 밤',      threshold: 0,     desc: '서율의 밤에 처음 발을 들인 순간. 모든 밤은 여기서 시작돼요.' },
      { id: 'warm',  short: '따밤', name: '따뜻한 밤',   threshold: 500,   desc: '몇 번의 밤을 함께 보내며 온기가 스며들기 시작했어요.' },
      { id: 'cozy',  short: '포밤', name: '포근한 밤',   threshold: 2000,  desc: '익숙한 목소리, 편한 자리. 이제 이 방이 포근해요.' },
      { id: 'deep',  short: '달밤', name: '달 밝은 밤',  threshold: 5000,  desc: '달빛이 환한 밤. 늘 곁에서 서율의 밤을 함께 지키는 사람.' },
      { id: 'star',  short: '별밤', name: '별 헤는 밤',  threshold: 10000, desc: '별 하나하나 헤아려 온 밤들. 서율의 밤에서 가장 반짝이는 사람 ⭐' }
    ];
    const SEASON_FALLBACK = {
      ship: '서율', officialStart: '2027-01', dayStartHour: 0, betaServicePoints: 500,
      list: [
        { month: 1,  emoji: '❄️', name: '눈꽃 항해',   accent: '#9cc3ea' },
        { month: 3,  emoji: '🌸', name: '벚꽃 항해',   accent: '#f2a7c3' },
        { month: 5,  emoji: '🌿', name: '반딧불 항해', accent: '#a8d98a' },
        { month: 7,  emoji: '🌌', name: '은하수 항해', accent: '#7b8cf0' },
        { month: 9,  emoji: '🌕', name: '보름달 항해', accent: '#f0c96a' },
        { month: 11, emoji: '🌠', name: '별똥별 항해', accent: '#c49af0' }
      ]
    };
    // 시즌 ID 'YYYY-MM'(MM=01,03,05,07,09,11). 경계 = 해당 월 1일 h시 KST
    const seasonIdOf = (ms, h) => {
      const d = new Date(Number(ms) + (9 - h) * 3600000);
      const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, sm = m - ((m - 1) % 2);
      return y + '-' + String(sm).padStart(2, '0');
    };
    const seasonBoundsOf = (id, h) => {
      const [y, sm] = String(id).split('-').map(Number);
      return { startAt: Date.UTC(y, sm - 1, 1, h - 9), endAt: Date.UTC(y, sm + 1, 1, h - 9) };
    };
    const seasonEntryOf = (month) => SEASON_FALLBACK.list.find(e => e.month === month) || SEASON_FALLBACK.list[0];
    const seasonInfoOf = (id) => {
      const h = SEASON_FALLBACK.dayStartHour;
      const sm = Number(String(id).slice(5, 7));
      const ent = seasonEntryOf(sm);
      const b = seasonBoundsOf(id, h);
      const endDay = new Date(b.endAt + 9 * 3600000 - h * 3600000 - 1).toISOString().slice(0, 10);
      return {
        id: String(id), beta: String(id) < SEASON_FALLBACK.officialStart,
        ship: SEASON_FALLBACK.ship, emoji: ent.emoji, name: ent.name, accent: ent.accent,
        start: String(id) + '-01', end: endDay, startAt: b.startAt, endAt: b.endAt,
        officialStart: SEASON_FALLBACK.officialStart, betaServicePoints: SEASON_FALLBACK.betaServicePoints
      };
    };
    const FALLBACK_SHOP = {
      status: '1월 오픈 예정', subscriberDiscountPct: 20,
      items: [
        { name: '신청곡 우선권', price: 200 },
        { name: '입장 인사 커스텀', price: 1000, perSeason: true, subscriberFree: true },
        { name: '홈페이지 랭킹 칭호', price: 1500, perSeason: true },
        { name: '룰렛 1회권', price: 300 },
        { name: '좌석 업그레이드(TBD)', price: null, disabled: true }
      ]
    };
    const MI = DATA.mileage || null;
    // 마일리지 페이지: #miSeason · #miRankList 옆 내 점수 찾기 · #tierJourney(밤 단계 길) · 상점(#shop, 같은 페이지 아래)
    // 처음 오셨나요?: #tierJourney. 집계 기준은 버튼(.js-rules-open)을 누르면 뜨는 창이에요. 칸마다 있는 것만 그려요.
    const seasonEl = document.getElementById('miSeason');
    const journeyEl = document.getElementById('tierJourney');
    const rankEl = document.getElementById('miRankList');
    const shopListEl = document.getElementById('miShopList');
    const SHOP_NOTE_CLOSED = '마일리지로 서율의 밤에서 쓸 수 있는 것들. 1월 오픈 · 가격은 바뀔 수 있어요';
    if (!seasonEl && !journeyEl && !rankEl && !shopListEl && !document.querySelector('.js-rules-open')) return;
    const accentEl = document.getElementById('mileage') || document.getElementById('tiers');

    const fmtPt = (n) => Number(n || 0).toLocaleString() + 'pt';
    const mmdd = (key) => String(key || '').slice(5, 10).replace('-', '.');
    const HEX = /^#[0-9a-f]{6}$/i;

    // ===== 밤 단계 그림 =====
    // tiers[].image 가 있으면 그 그림 파일, 없으면 단계마다 다른 밤하늘을 코드로 그려요(그림 파일 없음).
    // 0 첫 밤: 해 질 녘 · 가는 초승달 · 별 하나 · 언덕 / 1 따뜻한 밤: 초승달 · 별 셋 · 불 켜진 창 / 2 포근한 밤: 구름 뒤 반달 · 별 여섯
    // 3 달 밝은 밤: 보름달과 달무리 · 물에 비친 달빛 / 4 별 헤는 밤: 은하수 · 별 여럿 · 별자리 · 별똥별
    let artSeq = 0;
    const crescent = (cx, cy, r, k, cls) => `<path class="${cls || 'moon'}" d="M${cx} ${cy - r}A${r} ${r} 0 0 0 ${cx} ${cy + r}A${(r * k).toFixed(2)} ${r} 0 0 1 ${cx} ${cy - r}Z" fill="#fff4d8"/>`;
    const stars = (list) => list.map(([x, y, r], j) => `<circle class="tw" cx="${x}" cy="${y}" r="${r}" fill="#fff" style="animation-delay:${((j * 0.7) % 3.2).toFixed(1)}s"/>`).join('');
    function tierArt(i, t) {
      if (t && t.image) return `<img src="${esc(t.image)}" alt="${esc(t.name)}">`;
      const u = 'ta' + (++artSeq);
      const sky = (a, b, c) => `<defs><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`
        + `<radialGradient id="${u}g"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs>`
        + `<rect width="200" height="120" fill="url(#${u}s)"/>`;
      const glow = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${u}g)"/>`;
      let g = '';
      switch (Math.min(i, 4)) {
        case 0:
          g = sky('#a996dc', '#e9c4d6', '#f8d2bd') + glow(128, 36, 24) + crescent(128, 36, 13, 0.78)
            + stars([[76, 28, 1.7]])
            + '<path d="M0 120V96C34 80 66 82 100 92S166 84 200 90V120Z" fill="#8c79b8" opacity=".55"/>'
            + '<path d="M0 120V104C44 96 84 100 120 108S176 102 200 104V120Z" fill="#6c5a9c" opacity=".8"/>';
          break;
        case 1:
          g = sky('#bfaef0', '#9a84dc', '#8a72cf') + glow(132, 30, 26) + crescent(132, 30, 13, 0.55)
            + stars([[56, 22, 1.4], [96, 16, 1.1], [150, 46, 1.3]])
            + '<path d="M0 120V98C40 84 90 86 130 96S180 92 200 94V120Z" fill="#5f4c96"/>'
            + '<circle cx="84" cy="88" r="14" fill="#ffd98a" opacity=".22"/>'
            + '<rect x="72" y="80" width="24" height="18" fill="#3f3274"/><path d="M68 81L84 68L100 81Z" fill="#33295f"/>'
            + '<rect class="win" x="80" y="85" width="8" height="8" rx="1" fill="#ffd98a"/>';
          break;
        case 2:
          g = sky('#8c74d4', '#6a51bb', '#5a43a8') + glow(118, 42, 30) + crescent(118, 42, 16, 0.02)
            + stars([[50, 20, 1.3], [62, 46, 1], [80, 18, 1.5], [150, 22, 1], [146, 76, 1.3], [64, 70, 1]])
            + '<g fill="#efe9fd" opacity=".92"><circle cx="104" cy="58" r="11"/><circle cx="122" cy="52" r="14"/><circle cx="140" cy="59" r="10"/><rect x="94" y="58" width="56" height="11" rx="5.5"/></g>'
            + '<g fill="#d9cff6" opacity=".55"><circle cx="40" cy="92" r="9"/><circle cx="54" cy="88" r="11"/><rect x="32" y="92" width="36" height="8" rx="4"/></g>';
          break;
        case 3:
          g = sky('#3c307e', '#2a2263', '#1d1848') + glow(100, 36, 34) + `<circle class="moon" cx="100" cy="36" r="16" fill="#fff6dc"/>`
            + '<circle cx="100" cy="36" r="24" fill="none" stroke="#fff6dc" stroke-opacity=".22" stroke-width="2"/>'
            + stars([[26, 20, 1.2], [56, 46, 1], [150, 18, 1.4], [176, 50, 1]])
            + '<rect y="84" width="200" height="36" fill="#151238" opacity=".78"/><rect y="84" width="200" height=".8" fill="#fff6dc" opacity=".35"/>'
            + '<g fill="#fff3c4"><rect x="88" y="89" width="24" height="2" rx="1" opacity=".55"/><rect x="92" y="95" width="16" height="2" rx="1" opacity=".45"/><rect x="85" y="101" width="30" height="1.6" rx=".8" opacity=".35"/><rect x="94" y="107" width="12" height="1.6" rx=".8" opacity=".3"/><rect x="90" y="113" width="20" height="1.4" rx=".7" opacity=".2"/></g>';
          break;
        default:
          g = sky('#171238', '#0d0b24', '#07061a')
            + `<ellipse cx="100" cy="60" rx="120" ry="16" fill="#b9a6f0" opacity=".16" transform="rotate(-18 100 60)"/><ellipse cx="100" cy="60" rx="90" ry="7" fill="#e8e0ff" opacity=".14" transform="rotate(-18 100 60)"/>`
            + stars([[12, 14, 1], [30, 40, 1.3], [44, 22, .9], [58, 70, 1], [76, 12, 1.2], [88, 52, .9], [112, 30, 1.1], [124, 78, 1], [138, 46, .9], [162, 64, 1.2], [176, 22, 1], [190, 84, .9], [20, 96, 1], [70, 100, .8]])
            + '<polyline points="104,26 120,38 136,32 150,48" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>'
            + stars([[104, 26, 1.8], [120, 38, 1.6], [136, 32, 1.9], [150, 48, 1.6]])
            + '<line class="shoot" x1="54" y1="18" x2="84" y2="32" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>';
      }
      return `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(t && t.name || '')}">${g}</svg>`;
    }

    // 봇이 보낸 시즌이 유효(현재 진행 중)하면 사용하고, 빈 칸은 달력 기본값으로 채움. 아니면 현재 시각으로 계산
    function resolveSeason(s) {
      const now = Date.now();
      if (s && s.id && Number.isFinite(Number(s.startAt)) && Number.isFinite(Number(s.endAt)) && now < Number(s.endAt)) {
        const base = seasonInfoOf(s.id);
        const off = String(s.officialStart || base.officialStart).slice(0, 7);
        return {
          id: String(s.id),
          beta: typeof s.beta === 'boolean' ? s.beta : String(s.id) < off,
          ship: s.ship || base.ship, emoji: s.emoji != null ? s.emoji : base.emoji, name: s.name || base.name,
          accent: HEX.test(String(s.accent || '')) ? s.accent : base.accent,
          start: s.start || base.start, end: s.end || base.end,
          startAt: Number(s.startAt), endAt: Number(s.endAt), officialStart: off,
          betaServicePoints: (s.betaServicePoints != null && s.betaServicePoints !== '' && Number.isFinite(Number(s.betaServicePoints))) ? Number(s.betaServicePoints) : base.betaServicePoints
        };
      }
      return seasonInfoOf(seasonIdOf(now, SEASON_FALLBACK.dayStartHour));
    }

    function draw(mi) {
      const tiers = (mi && Array.isArray(mi.tiers) && mi.tiers.length) ? mi.tiers : FALLBACK_TIERS;

      const sortedT = tiers.slice().sort((a, b) => Number(a.threshold || 0) - Number(b.threshold || 0));
      const thText = (t, i, unit) => i === 0 ? '시작' : Number(t.threshold || 0).toLocaleString() + 'pt' + (unit ? ' 부터' : '');

      // 밤 단계 길(처음 오셨나요?): 그림 + 점수 + 이름 + 한 줄. 컴퓨터에서는 계단, 휴대폰에서는 세로 길
      if (journeyEl) journeyEl.innerHTML = sortedT.map((t, i) => {
        return `<div class="tier t${i}" data-tier="${esc(t.id)}" style="--i:${i}"><div class="tier-art${t.image ? ' has-img' : ''}">${tierArt(i, t)}</div>`
          + `<div class="pad"><span class="tier-ms">${thText(t, i, true)}</span><div class="short">${esc(t.short)}</div><h3>${esc(t.name)}</h3><p class="desc">${esc(t.desc)}</p></div></div>`;
      }).join('');

      // 시즌 줄: 지금 공개 사이트와 같은 모양(서율 · 항해 이름 + 베타) / 🚀 진행 바
      const s = resolveSeason(mi && mi.season);
      if (seasonEl) {
        const span = s.endAt - s.startAt;
        const pct = span > 0 ? Math.min(100, Math.max(0, Math.round((Date.now() - s.startAt) / span * 100))) : 0;
        let html = `<div class="mi-ship"><span class="mi-ship-nm">${esc(s.ship)} · ${esc(s.emoji)} ${esc(s.name)}</span>${s.beta ? '<span class="badge mi-beta">베타</span>' : ''}</div>`
          + `<div class="mi-voyage"><span class="mi-dates">${esc(mmdd(s.start))} – ${esc(mmdd(s.end))}</span><span class="mi-track" style="--p:${pct}%"><span class="mi-prog"><i style="width:${pct}%"></i></span><b class="mi-rocket" aria-hidden="true">🚀</b></span><span class="mi-pct">${pct}%</span></div>`;
        // 베타 안내: 서율님이 정한 두 문장 그대로(달은 정식 시작 달에서 읽어요. 지금은 1월)
        if (s.beta) html += `<p class="mi-beta-note" id="miBetaNote">지금은 베타테스트 기간이에요. ${Number(s.officialStart.slice(5, 7))}월 1일부터 마일리지 쌓기가 본격적으로 열려요.</p>`;
        seasonEl.innerHTML = html;
      }
      if (accentEl) accentEl.style.setProperty('--season-accent', s.accent);

      // 시즌 랭킹 TOP 5 (칭호가 있으면 닉네임 뒤에 작은 글씨로)
      if (rankEl) {
        const shortOf = (id) => { const t = tiers.find(x => x.id === id); return t ? t.short : (tiers[0] ? tiers[0].short : ''); };
        const ranking = (mi && Array.isArray(mi.ranking)) ? mi.ranking.slice(0, 5) : [];
        const nameCell = (r) => r.title
          ? `<span class="nm has-title"><span class="nk">${esc(r.nickname)}</span><span class="mi-title">${esc(r.title)}</span></span>`
          : `<span class="nm">${esc(r.nickname)}</span>`;
        rankEl.innerHTML = ranking.length
          ? ranking.map((r, i) => `<li><span class="rk">${i + 1}</span>${nameCell(r)}<span class="mi-badge">${esc(shortOf(r.tier))}</span><span class="pt">${esc(fmtPt(r.points))}</span></li>`).join('')
          : '<li class="desc">아직 집계 전이에요. 방송에서 !체크인 하면 여기서 볼 수 있어요.</li>';
      }
      CUR = mi || null;
      rulesBtns.forEach(b => { b.style.display = rulesOf(CUR) ? '' : 'none'; });
      drawShop(CUR);
    }

    // ===== 마일리지 상점 (마일리지 페이지 아래 #shop, 따로 창 없음) =====
    // 사이트는 보기만 해요(발행할 때만 바뀌는 정적 페이지라 로그인 · 결제가 없어요). 바꾸기는 방송 채팅 !상점 항목.
    function drawShop(mi) {
      if (!shopListEl) return;
      const shop = (mi && mi.shop) || {};
      const useShop = (Array.isArray(shop.items) && shop.items.length) ? shop : FALLBACK_SHOP;
      const items = useShop.items;
      const shopOpen = shop.open === true;
      const status = shopOpen ? '교환 가능' : (shop.status || FALLBACK_SHOP.status);
      shopListEl.innerHTML = items.map(it => {
        const tag = it.perSeason ? '<span class="mi-tag">시즌당 1회</span>' : '';
        const pr = it.disabled ? '준비 중' : (it.price ? esc(fmtPt(it.price)) : '미정');
        return `<li><span>${esc(it.name)}${tag}</span><span class="pr">${pr}</span></li>`;
      }).join('');
      const pct = Number(useShop.subscriberDiscountPct) || 0;
      const free = items.find(it => it.subscriberFree && !it.disabled);
      const sub = pct > 0 ? `구독자 ${pct}% 할인` + (free ? ` · ${esc(free.name)}은 구독자 무료` : '') : '';
      const subEl = document.getElementById('miShopSub');
      if (subEl) { subEl.innerHTML = sub; subEl.hidden = !sub; }
      const st = document.getElementById('miShopStatus');
      if (st) { st.textContent = status; st.classList.toggle('g', shopOpen); }
      const ex = items.find(it => !it.disabled && it.price);
      const noteEl = document.getElementById('miShopNote');
      if (noteEl) noteEl.innerHTML = shopOpen
        ? `<p><b>바꾸기는 방송 채팅에서 해요.</b> 이 페이지에서는 바로 바꿀 수 없어요.</p>`
          + `<p>채팅에 <b class="mi-cmd">!상점 항목</b> 을 치면 돼요.${ex ? ` 예: <b class="mi-cmd">!상점 ${esc(ex.name)}</b>` : ''}</p>`
          + `<p>하루 한 번 바꿀 수 있어요. 내 잔액은 위 '내 점수 찾기'나 채팅 <b class="mi-cmd">!상점</b> 으로 볼 수 있어요.</p>`
          + `<p class="desc">가격은 바뀔 수 있어요.</p>`
        : `<p class="desc">${esc(SHOP_NOTE_CLOSED)}</p>`;
    }

    // ===== 마일리지는 어떤 기준으로 집계되나요? (같은 페이지에 뜨는 창, 주소는 그대로) =====
    // mileage.rules = { enabled, listenPerMinute, chatPoints, chatDailyCap, chatMinLength, chatRepeatSeconds, spoonPerSpoon, spoonDailyCap, likePoints, likeDailyCap,
    //   attendancePoints, welcomePoints, tutorialPoints(튜토리얼 비밀 단어 보상, 한 사람 한 번), streakBonuses:[{days,points}], subscriberBonus:[{plan,points}], seasonMonths, seasonReset:{points,tier,balance,streak} }
    // 봇 설정에서 자동으로 나오는 숫자예요. 여기에는 숫자를 적어 두지 않아요(규칙이 없으면 버튼을 숨겨요). 청취자 기록은 들어 있지 않아요.
    const rulesBtns = [...document.querySelectorAll('.js-rules-open')];
    let rulesOpener = null;
    const rulesOf = (mi) => (mi && mi.rules && typeof mi.rules === 'object' && mi.rules.enabled !== false) ? mi.rules : null;
    function rulesHtml(mi) {
      const r = rulesOf(mi);
      const N = (v) => Math.max(0, Number(v) || 0);
      const P = (v) => esc(fmtPt(N(v)));
      const C = (v) => esc(N(v).toLocaleString());
      const cap = (v) => `<span class="mi-rules-cap">하루 ${P(v)}까지</span>`;
      const tiers = ((mi && Array.isArray(mi.tiers) && mi.tiers.length) ? mi.tiers : FALLBACK_TIERS).slice().sort((a, b) => N(a.threshold) - N(b.threshold));

      // 점수가 쌓이는 길: 무엇을 하면 · 점수 · 하루 상한
      const rows = [];
      const row = (what, pts, limit) => rows.push(`<tr><td>${what}</td><td class="n">${pts}</td><td>${limit}</td></tr>`);
      if (N(r.listenPerMinute) > 0) row('방송 듣기', `1분에 ${P(r.listenPerMinute)}`, '상한 없음 (들은 시간만큼)');
      if (N(r.chatPoints) > 0) row('채팅', `1건에 ${P(r.chatPoints)}`, cap(r.chatDailyCap));
      if (N(r.spoonPerSpoon) > 0) row('스푼', `1스푼에 ${P(r.spoonPerSpoon)}`, cap(r.spoonDailyCap));
      if (N(r.likePoints) > 0) row('좋아요', `1개에 ${P(r.likePoints)}`, cap(r.likeDailyCap));
      if (N(r.attendancePoints) > 0) row('출석 (방송에 들어오기)', P(r.attendancePoints), '하루 한 번');
      if (N(r.welcomePoints) > 0) row('첫 체크인', P(r.welcomePoints), '처음 한 번');
      if (N(r.tutorialPoints) > 0) row('튜토리얼 완료', '+' + P(r.tutorialPoints), '처음 한 번');
      (Array.isArray(r.streakBonuses) ? r.streakBonuses : []).forEach(b => row(`연속 출석 ${C(b.days)}일째`, '+' + P(b.points), '그날 한 번'));
      (Array.isArray(r.subscriberBonus) ? r.subscriberBonus : []).forEach(b => row(`구독자 출석 보너스 (플랜 ${C(b.plan)})`, '+' + P(b.points), '하루 한 번'));

      // 하루 상한이 있는 것 + 스푼만으로는 상한을 넘을 수 없다는 말(창 맨 위에 나와요)
      const capped = [];
      if (N(r.chatPoints) > 0) capped.push(`채팅 ${P(r.chatDailyCap)}`);
      if (N(r.spoonPerSpoon) > 0) capped.push(`스푼 ${P(r.spoonDailyCap)}`);
      if (N(r.likePoints) > 0) capped.push(`좋아요 ${P(r.likeDailyCap)}`);
      const spoonKey = N(r.spoonPerSpoon) > 0
        ? `스푼은 아무리 많이 보내도, 스푼으로 쌓이는 마일리지는 하루 ${P(r.spoonDailyCap)}에서 멈춰요. 스푼만으로는 그 이상 올릴 수 없어요.`
        : '스푼으로는 마일리지가 쌓이지 않아요.';

      // 2시간 방송 한 번에 받을 수 있는 가장 많은 점수와, 그 안에서 차지하는 몫(%)
      const HOURS = 2;
      const parts = [
        { name: '방송 듣기', pts: N(r.listenPerMinute) * HOURS * 60, color: '#8b6fd1' },
        { name: '채팅', pts: N(r.chatPoints) > 0 ? N(r.chatDailyCap) : 0, color: '#6fc3c9' },
        { name: '스푼', pts: N(r.spoonPerSpoon) > 0 ? N(r.spoonDailyCap) : 0, color: '#e09ab7' },
        { name: '좋아요', pts: N(r.likePoints) > 0 ? N(r.likeDailyCap) : 0, color: '#f0c96a' },
        { name: '출석', pts: N(r.attendancePoints), color: '#9fd08a' }
      ].filter(p => p.pts > 0);
      const total = parts.reduce((a, p) => a + p.pts, 0);
      parts.forEach(p => { p.pct = total > 0 ? Math.round(p.pts / total * 100) : 0; });
      const spoonPart = parts.find(p => p.name === '스푼');
      const listenOnly = N(r.listenPerMinute) * HOURS * 60 + N(r.attendancePoints);
      const share = total > 0
        ? `<h4>${HOURS}시간 방송 한 번에 받을 수 있는 가장 많은 점수</h4>`
          + `<div class="mi-rules-bar" aria-hidden="true">${parts.map(p => `<i style="width:${p.pct}%;background:${p.color}"></i>`).join('')}</div>`
          + `<table class="mi-rules-tb" id="miRulesShare"><thead><tr><th>어디서</th><th class="n">가장 많이</th><th class="n">몫</th></tr></thead><tbody>`
          + parts.map(p => `<tr><td><span class="mi-rules-dot" style="background:${p.color}"></span>${p.name}</td><td class="n">${P(p.pts)}</td><td class="n">${p.pct}%</td></tr>`).join('')
          + `<tr class="sum"><td>합계</td><td class="n">${P(total)}</td><td class="n">100%</td></tr></tbody></table>`
          + `<p class="mi-rules-note">이렇게 계산했어요: ${HOURS}시간(${HOURS * 60}분) 방송을 처음부터 끝까지 듣고, 채팅 · 스푼 · 좋아요를 하루 상한까지 채웠을 때예요. 첫 체크인 · ${N(r.tutorialPoints) > 0 ? '튜토리얼 · ' : ''}연속 출석 · 구독자 보너스는 넣지 않았어요. 몫(%)은 반올림한 값이에요.</p>`
          + `<p>듣기만 해도 ${P(listenOnly)}${spoonPart ? `, 스푼이 차지할 수 있는 몫은 많아도 ${spoonPart.pct}%예요.` : '예요.'}</p>`
        : '';

      // 티어 기준 · 시즌이 바뀌면
      const tierRows = tiers.map((t, i) => `<tr><td>${esc(t.short)} · ${esc(t.name)}</td><td class="n">${i === 0 ? '시작' : P(t.threshold) + ' 부터'}</td></tr>`).join('');
      const months = [];
      const step = Math.max(1, Math.round(N(r.seasonMonths)) || 2);
      for (let m = 1; m <= 12; m += step) months.push(m);
      const sr = (r.seasonReset && typeof r.seasonReset === 'object') ? r.seasonReset : {};
      // 상점이 열리기 전에는 상점 이야기(잔액 · 상점에서 써도 줄지 않아요)를 빼요
      const shopOn = !!(mi && mi.shop && mi.shop.open === true);
      const RESET = [['points', '시즌 점수(랭킹)'], ['tier', '티어']].concat(shopOn ? [['balance', '상점에서 쓸 수 있는 마일리지']] : [], [['streak', '연속 출석 일수']]);
      const zero = RESET.filter(([k]) => sr[k] === true).map(([, n]) => n);
      const keep = RESET.filter(([k]) => sr[k] === false).map(([, n]) => n);
      const at = mi && mi.updatedAt ? new Date(mi.updatedAt) : null;
      const asOf = (at && !isNaN(at)) ? ` (${esc(new Date(at.getTime() + 9 * 3600000).toISOString().slice(0, 10).replace(/-/g, '.'))} 기준)` : '';

      return `<div class="mi-rules-box" role="document">`
        + `<button type="button" class="mi-rules-x" data-close aria-label="닫기">✕</button>`
        + `<h3 id="miRulesTitle">마일리지는 이렇게 집계돼요</h3>`
        + `<p>방송에서 !체크인 한 뒤부터 쌓여요. 아래 숫자는 지금 방송 봇에 설정된 값 그대로예요${asOf}.</p>`
        + `<h4>하루 상한이 있는 것</h4>`
        + (capped.length ? `<p>${capped.join(' · ')}. 상한에 닿으면 그날은 그 방법으로 더 오르지 않아요.</p>` : '<p>지금은 하루 상한이 있는 것이 없어요.</p>')
        + `<p class="mi-rules-key" id="miRulesSpoon">${spoonKey}</p>`
        + `<h4>점수가 쌓이는 길</h4>`
        + `<table class="mi-rules-tb" id="miRulesTable"><thead><tr><th>무엇을 하면</th><th class="n">점수</th><th>하루 상한</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
        + `<p class="mi-rules-note">하루 = 방송을 켠 날이에요. 자정을 넘긴 방송은 켠 날로 쳐요.`
        + (N(r.chatPoints) > 0 ? ` 채팅은 ${C(r.chatMinLength)}글자 이상만 세고, 바로 앞에 친 것과 같은 글을 ${C(r.chatRepeatSeconds)}초 안에 또 치면 한 번만 세요.` : '') + `</p>`
        + share
        + `<h4>티어 기준 (이번 시즌 점수)</h4>`
        + `<table class="mi-rules-tb" id="miRulesTiers"><tbody>${tierRows}</tbody></table>`
        + `<h4>시즌이 바뀌면</h4>`
        + `<p>시즌은 ${C(step)}달이에요 (${months.join(' · ')}월 1일에 시작).</p>`
        + (zero.length ? `<p>0에서 다시 시작하는 것: ${zero.join(' · ')}</p>` : '')
        + (keep.length ? `<p>이어지는 것: ${keep.join(' · ')}</p>` : '')
        + (shopOn ? `<p class="mi-rules-note">상점에서 마일리지를 써도 시즌 점수와 티어는 줄지 않아요.</p>` : '')
        + `<button type="button" class="btn p mi-rules-ok" data-close>닫기</button>`
        + `</div>`;
    }
    let rulesEl = null;
    const rulesKey = (e) => { if (e.key === 'Escape') closeRules(); };
    function closeRules() {
      if (!rulesEl) return;
      rulesEl.remove(); rulesEl = null;
      document.removeEventListener('keydown', rulesKey);
      if (rulesOpener && document.contains(rulesOpener)) rulesOpener.focus();
      rulesOpener = null;
    }
    function openRules(opener) {
      if (rulesEl || !rulesOf(CUR)) return;
      rulesOpener = opener || null;
      rulesEl = document.createElement('div');
      rulesEl.className = 'mi-rules'; rulesEl.id = 'miRules';
      rulesEl.setAttribute('role', 'dialog'); rulesEl.setAttribute('aria-modal', 'true'); rulesEl.setAttribute('aria-labelledby', 'miRulesTitle');
      rulesEl.innerHTML = rulesHtml(CUR);
      // 닫기: ✕ · 닫기 버튼 · 창 바깥(어두운 곳) · Esc
      rulesEl.addEventListener('click', (e) => { if (e.target === rulesEl || e.target.closest('[data-close]')) closeRules(); });
      document.body.appendChild(rulesEl);
      document.addEventListener('keydown', rulesKey);
      const x = rulesEl.querySelector('.mi-rules-x'); if (x) x.focus();
    }
    rulesBtns.forEach(b => b.addEventListener('click', () => openRules(b)));

    // ===== 내 점수 찾기 (닉네임 → SHA-256 → mileage.lookup) =====
    let CUR = MI;
    const normKey = (s) => String(s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
    async function sha256Hex(str) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    }
    const searchForm = document.getElementById('miSearch');
    const searchInput = document.getElementById('miSearchInput');
    const searchRes = document.getElementById('miSearchResult');
    let searchSeq = 0;
    if (searchForm && searchInput && searchRes) searchForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const seq = ++searchSeq;
      const msg = (t) => { searchRes.innerHTML = `<p class="desc">${esc(t)}</p>`; };
      const mi = CUR;
      const lookup = mi && mi.lookup && typeof mi.lookup === 'object' ? mi.lookup : null;
      if (!lookup) return msg('검색 준비 중이에요');
      if (!(window.crypto && crypto.subtle && window.TextEncoder)) return msg('이 브라우저에서는 검색할 수 없어요');
      const key = normKey(searchInput.value);
      if (!key) return msg('닉네임을 입력해 주세요');
      let hex;
      try { hex = await sha256Hex(key); } catch (e) { return msg('이 브라우저에서는 검색할 수 없어요'); }
      if (seq !== searchSeq) return;
      const hits = Array.isArray(lookup[hex]) ? lookup[hex] : [];
      if (!hits.length) return msg('찾을 수 없어요. 방송에서 !체크인 했는지 확인해 주세요');
      const tiers = (Array.isArray(mi.tiers) && mi.tiers.length) ? mi.tiers : FALLBACK_TIERS;
      const sorted = tiers.slice().sort((a, b) => Number(a.threshold || 0) - Number(b.threshold || 0));
      const shown = searchInput.value.trim();
      const shopOn = !!(mi.shop && mi.shop.open === true);
      let html = hits.length > 1 ? `<div class="mi-dup">같은 닉네임 ${hits.length}명</div>` : '';
      html += hits.map(h => {
        const i = sorted.findIndex(t => t.id === h.tier);
        const t = sorted[i] || sorted[0] || {};
        const next = i >= 0 ? sorted[i + 1] : null;
        const rem = Number(h.remaining);
        const toNext = (next && h.remaining != null && Number.isFinite(rem))
          ? `다음 단계 ${esc(next.name)}까지 ${esc(fmtPt(rem))}` : '가장 높은 단계예요 ⭐';
        const rankSt = (typeof h.rank === 'number' && Number.isFinite(h.rank)) ? `<span>시즌 ${esc(h.rank.toLocaleString())}위</span>` : '';
        // 상점 잔액: 상점에서 쓸 수 있는 마일리지(시즌 마일리지와 따로). 예전 데이터에 없으면 그 줄을 빼요
        // 상점이 열리기 전(shop.open 이 아님)에는 잔액 줄 · 설명을 빼요
        const bal = Number(h.balance);
        const balSt = (shopOn && h.balance != null && h.balance !== '' && Number.isFinite(bal)) ? `<span class="mi-bal">상점 잔액 <b>${esc(fmtPt(bal))}</b></span>` : '';
        const titleTag = h.title ? `<span class="mi-title">${esc(h.title)}</span>` : '';
        // 다음 단계까지 얼마나 왔는지(막대). 최고 단계면 가득
        const lo = Number(t.threshold || 0), hi = next ? Number(next.threshold || 0) : 0;
        const prog = next ? Math.max(0, Math.min(100, (Number(h.points || 0) - lo) / Math.max(1, hi - lo) * 100)) : 100;
        return `<div class="mi-card"><div class="tier-art mi-card-art${t.image ? ' has-img' : ''}">${tierArt(Math.max(0, i), t)}</div><div class="mi-card-main">`
          + `<div class="mi-card-hd"><span class="mi-badge">${esc(t.short)}</span><b>${esc(t.name)}</b><span class="mi-dup">${esc(shown)}</span>${titleTag}</div>`
          + `<div class="mi-card-st">${rankSt}<span>시즌 마일리지 <b>${esc(fmtPt(h.points))}</b></span><span>${toNext}</span>${balSt}<span>연속 출석 ${esc(Number(h.streak || 0).toLocaleString())}일</span></div>`
          + `<div class="mi-next" role="progressbar" aria-label="다음 단계까지" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(prog)}"><i style="width:${prog.toFixed(1)}%"></i></div></div></div>`;
      }).join('');
      // 숫자를 만든 때(사이트를 발행한 때). 한국 시각으로
      const at = mi.updatedAt ? new Date(mi.updatedAt) : null;
      const asOf = (at && !isNaN(at)) ? new Date(at.getTime() + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' ').replace(/-/g, '.') : '';
      const hasBal = shopOn && hits.some(h => h.balance != null && h.balance !== '');
      if (hasBal || asOf) html += `<p class="mi-asof" id="miAsOf">${hasBal ? '상점 잔액은 상점에서 쓸 수 있는 마일리지예요. 시즌 마일리지와는 따로 세요.' : ''}${hasBal && asOf ? '<br>' : ''}${asOf ? `${esc(asOf)} 기준이에요.` : ''}</p>`;
      searchRes.innerHTML = html;
      // 밤 단계 길에서 내 단계에 표시
      if (journeyEl) {
        journeyEl.querySelectorAll('.is-me').forEach(x => x.classList.remove('is-me'));
        const mine = [...journeyEl.querySelectorAll('[data-tier]')].find(x => x.dataset.tier === String(hits[0].tier));
        if (mine) mine.classList.add('is-me');
      }
    });

    window.__renderMileage = draw;
    draw(MI);
  })();

  // ===== 제작 공방 엿보기 =====
  // SEOYUL.workshop = { excuseLabel, counts:[{type,stage,count}], items:[{type,title,stage,dueText?,scheduleNote?,excuse?,nickname?,requestedText?}], deadlines?:[{date,type,title}] }
  // 공개 ON 항목만 들어와요. nickname 은 닉네임 표시 ON, excuse 는 변명 표시 ON, requestedText 는 컨트롤 센터에서 요청일 표시를 켰을 때만.
  // scheduleNote(일정 메모, 예: "1월 이후 제작 예정")가 있으면 마감 날짜 대신 그 글을 보여요. 단계 "제작 예정" = 아직 시작 전 + 일정 메모.
  // 같은 변명 글이 2건 이상이면 그 항목들을 한 묶음으로 모으고 말풍선은 묶음 아래에 한 번만 보여요.
  (function renderWorkshop() {
    const chipsEl = document.getElementById('wsChips');
    const listEl = document.getElementById('wsList');
    if (!chipsEl || !listEl) return;
    const STAGE_CLS = { '대기': 's0', '제작 예정': 's4', '작업 중': 's1', '완료': 's3', '녹음 중': 's1', '편집 중': 's2', '전달 완료': 's3' };
    const excuseOf = it => String(it.excuse == null ? '' : it.excuse).trim();
    // 종류·제목·단계 + 일정(일정 메모가 있으면 날짜 대신 그 글)·닉네임·요청일
    function body(it) {
      const meta = [];
      if (it.scheduleNote) meta.push(`<span class="ws-due ws-plan">🗓 ${esc(it.scheduleNote)}</span>`);
      else if (it.dueText) meta.push(`<span class="ws-due">⏰ ${esc(it.dueText)}</span>`);
      if (it.nickname) meta.push(`<span class="ws-nick"><span class="ws-nick-name">${esc(it.nickname)}</span> 님</span>`);
      if (it.requestedText) meta.push(`<span class="ws-req">${esc(it.requestedText)}</span>`);
      return `<div class="ws-top"><span class="ws-type">${esc(it.type)}</span><span class="ws-title">${esc(it.title || '')}</span><span class="ws-stage ${STAGE_CLS[it.stage] || 's0'}">${esc(it.stage)}</span></div>`
        + (meta.length ? `<div class="ws-meta">${meta.join('')}</div>` : '');
    }
    function bubble(text, label) {
      return `<div class="ws-excuse"><span class="ws-excuse-label">${esc(label)}</span>${esc(text)}</div>`;
    }
    function row(it, label) {
      const ex = excuseOf(it);
      return '<li class="ws-item">' + body(it) + (ex ? bubble(ex, label) : '') + '</li>';
    }
    // 같은 변명 글(앞뒤 공백 제외)이 2건 이상이면 첫 항목 자리에 한 묶음으로 모으고 말풍선은 묶음 아래에 한 번만
    function rows(items, label) {
      const count = new Map();
      items.forEach(it => { const k = excuseOf(it); if (k) count.set(k, (count.get(k) || 0) + 1); });
      const done = new Set();
      return items.map(it => {
        const k = excuseOf(it);
        if (!k || count.get(k) < 2) return row(it, label);
        if (done.has(k)) return '';
        done.add(k);
        return '<li class="ws-item ws-group"><ul class="ws-sub">'
          + items.filter(x => excuseOf(x) === k).map(x => '<li class="ws-item">' + body(x) + '</li>').join('')
          + '</ul>' + bubble(k, label) + '</li>';
      }).join('');
    }
    function draw(ws) {
      const counts = (ws && Array.isArray(ws.counts)) ? ws.counts.filter(c => c && Number(c.count) > 0) : [];
      const items = (ws && Array.isArray(ws.items)) ? ws.items.filter(Boolean) : [];
      chipsEl.innerHTML = counts.map(c => `<span class="ws-chip">${esc(c.type)} ${esc(Number(c.count))} · ${esc(c.stage)}</span>`).join('');
      listEl.innerHTML = items.length
        ? rows(items, (ws && ws.excuseLabel) || '🙈 서율의 변명')
        : '<li class="desc">아직 공개된 제작템이 없어요</li>';
    }
    window.__renderWorkshop = draw;
    draw(DATA.workshop || null);
  })();

  // ===== 서율로그 지난 호 목록 (최근 소식) =====
  (function renderLogList() {
    const box = document.getElementById('logList');
    if (!box) return;
    const list = DATA.latest || [];
    if (!list.length) { const sec = document.getElementById('issues'); if (sec) sec.remove(); else box.style.display = 'none'; return; }
    const maily = META.mailyUrl || 'https://maily.so/seoyullog';
    box.innerHTML = list.slice(0, 6).map(it => {
      const url = it.url || maily;
      return `<a href="${esc(url)}" target="_blank" rel="noopener"><span class="v">${esc(it.vol)}</span><span class="t">${esc(it.title)}</span></a>`;
    }).join('');
  })();

  // ===== 스케줄(당월 달력) =====
  // 생일: 한 번만 넣으면 매년 자동 표시 ({ month, day, name })
  const BIRTHDAYS = DATA.birthdays || [];
  // 기본 패턴(정규 요일/시간)을 깔고, 예외(휴방/이벤트/시간변경)만 덮어써요.
  // 공개 범위: 컨트롤 센터 "스케줄을 이 날짜까지 공개"(schedule.publicUntil)가 있으면 그날까지, 없으면 지금처럼 이번 주 토요일까지.
  // 그 뒤 날짜에는 정규 · 휴방 · 시간 변경을 그리지 않아요. 이벤트 · 생일 · 발행 예정 · 서율 이벤트(botEvents)는 범위와 상관없이 그 날에 보여요.
  const SCHED = DATA.schedule || {};
  const REGULAR = SCHED.regular || { weekdays: [0, 1, 2, 3, 4, 5, 6], time: '23:00', label: '정규' };
  const EVENTS = SCHED.events || {};
  const UNTIL = (typeof SCHED.publicUntil === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(SCHED.publicUntil)) ? SCHED.publicUntil : '';
  // 서율 이벤트: 채팅 !이벤트 로 넣은 날짜(컨트롤 센터가 날짜 · 이름만 넣어요) → 날짜별 이름 목록
  const BOT_EVENTS = {};
  (Array.isArray(DATA.botEvents) ? DATA.botEvents : []).forEach(x => { if (x && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && String(x.name || '').trim()) (BOT_EVENTS[x.date] = BOT_EVENTS[x.date] || []).push(String(x.name).trim()); });
  const isoOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  // 공개 범위 뒤 날짜에도 보이는 것: 종류가 "이벤트"인 예외만
  const eventOnly = ev => (ev && ev.type === 'event') ? ev : null;
  // 'YYYY-MM-DD' → "12월 24일"
  const mdKo = s => { const p = s.split('-'); return Number(p[1]) + '월 ' + Number(p[2]) + '일'; };
  (function renderMonth() {
    const cal = document.getElementById('cal');
    if (!cal) return;
    // 미리보기 모드: 주소 뒤에 ?nav=1 을 붙이면 ‹ › 로 다른 달(12월 등)을 전체로 볼 수 있어요(로컬 전용, 공개엔 영향 없음).
    const PREVIEW = new URLSearchParams(location.search).has('nav');
    const now = new Date();
    const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const tIso = iso(now);
    const wd = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    let dy = now.getFullYear(), dm = now.getMonth();
    let navLbl = null;
    // 제작 공방 "발행 예정": 공개 항목의 마감일. 제작 공방 공개 + 컨트롤 센터 "스케줄 달력에 발행 예정 표시"가 켜져 있을 때만 데이터가 있어요.
    const PUB = {};
    if (DATA.publicFeatures && DATA.publicFeatures.workshop === true && DATA.workshop && Array.isArray(DATA.workshop.deadlines)) {
      DATA.workshop.deadlines.forEach(x => { if (x && /^\d{4}-\d{2}-\d{2}$/.test(x.date)) (PUB[x.date] = PUB[x.date] || []).push(x); });
    }
    if (!Object.keys(PUB).length) { const lg = document.getElementById('legendPub'); if (lg) lg.remove(); }

    // 휴대폰처럼 칸이 좁을 때: 글자를 자르지 않아요. 칸에 안 들어가는 낱말만 차례로
    // ① 한글 낱말(4글자 이상)을 가운데에서 한 번 내리고 ② 글자를 9px 로 줄이고 ③ 그래도 넘치면 낱말 안에서 줄을 바꿔요.
    const over = c => c.scrollWidth > c.clientWidth + 1;
    const splitWords = s => esc(s).replace(/[\uac00-\ud7a3]{4,}/g, w => { const h = Math.ceil(w.length / 2); return w.slice(0, h) + '<wbr>' + w.slice(h); });
    function fitChips() {
      cal.querySelectorAll('.cal-ev').forEach(c => {
        if (c.dataset.full == null) { c.dataset.full = c.textContent; if (!c.title) c.title = c.textContent; }
        else c.textContent = c.dataset.full;
        c.style.fontSize = '';
        c.classList.remove('squeeze');
        if (!over(c)) return;
        c.innerHTML = splitWords(c.dataset.full);
        if (!over(c)) return;
        c.style.fontSize = '9px';
        if (!over(c)) return;
        c.classList.add('squeeze');
      });
    }
    // 칸을 누르면 달력 아래에 그날 글을 줄이지 않고 전부 보여 줘요. 같은 칸을 한 번 더 누르면 닫혀요.
    const wdKo = ['일', '월', '화', '수', '목', '금', '토'];
    const detail = document.createElement('p');
    detail.className = 'cal-detail';
    detail.id = 'calDetail';
    detail.setAttribute('aria-live', 'polite');
    detail.hidden = true;
    cal.parentNode.insertBefore(detail, cal.nextSibling);
    let selCell = null;
    function hideDetail() { detail.hidden = true; if (selCell) selCell.classList.remove('sel'); selCell = null; }
    cal.addEventListener('click', e => {
      const cell = e.target.closest('.cal-cell.has-ev');
      if (!cell || !cal.contains(cell)) return;
      if (cell === selCell) { hideDetail(); return; }
      hideDetail();
      const ds = cell.getAttribute('data-date');
      const p = ds.split('-').map(Number);
      const texts = [...cell.querySelectorAll('.cal-ev')].map(c => { const t = c.dataset.full || c.textContent, ti = c.getAttribute('title') || ''; return (ti && ti !== t) ? `${t} (${ti})` : t; });
      detail.innerHTML = `<span class="cdd">${mdKo(ds)} (${wdKo[new Date(p[0], p[1] - 1, p[2]).getDay()]})</span>${texts.map(esc).join(' · ')}`;
      detail.hidden = false;
      selCell = cell; cell.classList.add('sel');
    });
    let fitT = 0;
    window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitChips, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitChips);

    function draw() {
      const y = dy, m = dm;
      const isCurMonth = (y === now.getFullYear() && m === now.getMonth());
      let cutoff;
      if (UNTIL) {
        const p = UNTIL.split('-').map(Number);
        cutoff = new Date(p[0], p[1] - 1, p[2], 23, 59, 59, 999); // 공개 범위(미리보기에서도 같음)
      } else if (PREVIEW) {
        cutoff = new Date(y, m + 1, 0, 23, 59, 59, 999); // 미리보기: 그 달 전체 표시
      } else {
        const eow = new Date(now); eow.setDate(now.getDate() + (6 - now.getDay())); eow.setHours(23, 59, 59, 999);
        const monthEnd = new Date(y, m + 1, 0, 23, 59, 59, 999);
        cutoff = eow;
        if (monthEnd > eow && (monthEnd - eow) < 7 * 86400000) cutoff = monthEnd;
      }
      const startDow = new Date(y, m, 1).getDay();
      const dim = new Date(y, m + 1, 0).getDate();
      let html = wd.map((w, i) => `<div class="cal-head" style="color:${i === 0 ? '#d98aa0' : i === 6 ? '#8aa0e0' : 'var(--muted)'}">${w}</div>`).join('');
      for (let i = 0; i < startDow; i++) html += '<div class="cal-cell empty"></div>';
      for (let d = 1; d <= dim; d++) {
        const date = new Date(y, m, d);
        const diso = iso(date);
        const future = date > cutoff;
        const bday = BIRTHDAYS.find(b => b.month === m + 1 && b.day === d);
        let ev = future ? eventOnly(EVENTS[diso]) : (EVENTS[diso] || null);
        if (!ev && !future && REGULAR && Array.isArray(REGULAR.weekdays)) {
          if (REGULAR.weekdays.includes(date.getDay())) {
            ev = { type: 'reg', label: REGULAR.label || '정규', time: REGULAR.time || '23:00' };
          } else {
            ev = { type: 'off', label: '정기휴방' }; // 정규에서 끈 요일 = 정기휴방 (휴방과 동일 표시)
          }
        }
        let chips = '';
        if (ev) {
          const t = ev.time || (ev.type === 'reg' ? '23:00' : '');
          chips += `<div class="cal-ev ${ev.type}">${esc(ev.label)}${t ? ' ' + esc(t) : ''}</div>`;
        }
        (BOT_EVENTS[diso] || []).forEach(nm => { chips += `<div class="cal-ev event bot">${esc(nm)}</div>`; });
        if (bday) chips += `<div class="cal-ev bday">🎂 ${esc(bday.name || '생일')}</div>`;
        const pubs = PUB[diso]; // 예정이라 아직 공개 전인 날(흐린 칸)에도 표시
        if (pubs) chips += `<div class="cal-ev pub" title="${esc(pubs.map(p => p.title || p.type || '').filter(Boolean).join(', '))}">📮 발행 예정${pubs.length > 1 ? ' ' + pubs.length : ''}</div>`;
        html += `<div class="cal-cell${(isCurMonth && diso === tIso) ? ' now' : ''}${future ? ' future' : ''}${chips ? ' has-ev' : ''}" data-date="${diso}"><div class="cd">${d}</div>${chips}</div>`;
      }
      cal.innerHTML = html;
      hideDetail();
      fitChips();
      const title = document.getElementById('sch-title');
      if (title) title.textContent = `${m + 1}월 스케줄${(PREVIEW && !isCurMonth) ? ' (미리보기)' : ''}`;
      if (navLbl) navLbl.textContent = `${y}년 ${m + 1}월`;
    }

    if (PREVIEW) {
      const bar = document.createElement('div');
      bar.className = 'sch-nav';
      const prev = document.createElement('button'); prev.textContent = '‹';
      navLbl = document.createElement('span'); navLbl.className = 'sch-nav-lbl';
      const next = document.createElement('button'); next.textContent = '›';
      prev.addEventListener('click', () => { dm--; if (dm < 0) { dm = 11; dy--; } draw(); });
      next.addEventListener('click', () => { dm++; if (dm > 11) { dm = 0; dy++; } draw(); });
      bar.appendChild(prev); bar.appendChild(navLbl); bar.appendChild(next);
      cal.parentNode.insertBefore(bar, cal);
    }
    draw();
    // 달력 아래 안내: 공개 범위를 정했으면 "○월 ○일까지 · 그 다음 날 이후는 정해지는 대로"
    const range = document.getElementById('schRange');
    if (range && UNTIL) {
      const p = UNTIL.split('-').map(Number);
      range.textContent = `${mdKo(UNTIL)}까지의 스케줄이에요. ${mdKo(isoOf(new Date(p[0], p[1] - 1, p[2] + 1)))} 이후 일정은 정해지는 대로 알려 드릴게요.`;
    }
  })();

  // ===== 콘텐츠 카드 =====
  (function renderCards() {
    const reel = document.getElementById('reel');
    if (!reel) return;
    const cards = DATA.contentCards || [
      { emoji: '☁️', category: '정규 방송', title: '밤 열한 시', desc: '매일 밤 열한 시, 당신의 하루가 적정 온도로 저물기를.', url: '', badge: '' },
      { emoji: '✈️', category: '플랜 전용 라이브', title: 'Welcome Aboard', desc: '입장료를 지불하고 탑승하는 정규방송과는 사뭇 다른 분위기의 구독방송.', url: '@subscribeUrl', badge: '구독 전용' },
      { emoji: '🎬', category: '영화 리뷰', title: '서율 시네마', desc: '영화 몰아보기 뺨치는, 서율의 영화 읽어주기.', url: 'https://www.spooncast.net/kr/cast/2673410', badge: '' },
      { emoji: '📖', category: '오디오북', title: '책 읽어주는 밤', desc: '폭닥폭닥, 서율의 목소리로 듣는 책.', url: '', badge: '' }
    ];
    reel.innerHTML = cards.map(c => {
      const url = resolveUrl(c.url);
      const href = url ? esc(url) : '#';
      const tgt = url ? ' target="_blank"' : '';
      const badge = c.badge ? `<span class="badge">${esc(c.badge)}</span>` : '';
      return `<a class="ccard" href="${href}"${tgt}><div class="th">${esc(c.emoji)}</div><div class="cbody">
          <div class="cat">${esc(c.category)}</div><div class="ctitle">${esc(c.title)}</div>
          <div class="desc">${esc(c.desc)}</div>${badge}</div></a>`;
    }).join('');
  })();

  // ===== 구독 플랜 (실시간 환율 + 폴백) — 처음 오셨나요?의 구독 플랜 창(#plansPop) 안 =====
  (function renderPlans() {
    const grid = document.getElementById('planGrid');
    if (!grid) return;
    const plans = DATA.plans || { fxFallbackKrwPerUsd: 1450, note: '', items: [] };
    const items = plans.items || [];
    const note = document.getElementById('planNote');
    if (note) note.textContent = plans.note || '';
    const draw = (krwPerUsd) => {
      grid.innerHTML = items.map(p => {
        const usd = Number(p.usd) || 0;
        const krw = krwPerUsd ? `<small class="krw">약 ${Math.round(usd * krwPerUsd).toLocaleString('ko-KR')}원</small>` : '';
        const benefits = (p.benefits || []).map(b => `<li>${esc(b)}</li>`).join('');
        const reco = p.recommend ? ' reco' : '';
        const badge = p.recommend ? '<span class="reco-badge">주인장 추천!</span>' : '';
        return `<div class="card plan${reco}">${badge}<div class="pad">
          <span class="pn">${esc(p.pn)}</span><h3>${esc(p.title)}</h3>
          <div class="price">$${usd.toFixed(2)}<small> /월</small>${krw}</div>
          <div class="pdesc">${esc(p.desc)}</div>
          <ul>${benefits}</ul>
        </div></div>`;
      }).join('');
    };
    draw(plans.fxFallbackKrwPerUsd || 1450); // 먼저 폴백 환율로 표시
    // 실시간 환율 시도(공개 사이트에서만 동작, 실패 시 폴백 유지)
    fetch('https://open.er-api.com/v6/latest/USD')
      .then(r => r.ok ? r.json() : null)
      .then(j => { const rate = j && j.rates && j.rates.KRW; if (rate) draw(rate); })
      .catch(() => {});
  })();

  // ===== 구독 플랜 창 (처음 오셨나요? › 더 즐기기 › 구독 문, 마일리지 집계 기준 창과 같은 모양) =====
  // 플랜 카드 · 구독하러 가기는 페이지를 열 때 위 renderPlans 가 #plansPop 안에 그려 두고, 문을 누르면 창만 보여요. 주소는 그대로예요.
  (function plansPopup() {
    const pop = document.getElementById('plansPop');
    if (!pop) return;
    let opener = null;
    const key = (e) => { if (e.key === 'Escape') close(); };
    function close() {
      if (pop.hidden) return;
      pop.hidden = true;
      document.removeEventListener('keydown', key);
      if (opener && document.contains(opener)) opener.focus();
      opener = null;
    }
    function open(btn) {
      opener = btn || null;
      pop.hidden = false;
      document.addEventListener('keydown', key);
      const x = pop.querySelector('.mi-rules-x'); if (x) x.focus();
    }
    // 닫기: ✕ · 닫기 버튼 · 창 바깥(어두운 곳) · Esc
    pop.addEventListener('click', (e) => { if (e.target === pop || e.target.closest('[data-close]')) close(); });
    document.querySelectorAll('.js-plans-open').forEach(b => b.addEventListener('click', () => open(b)));
  })();

  // ===== 오늘의 MVP (당월 달력, MVP인 날에 이름 표시) =====
  (function renderMVP() {
    const cal = document.getElementById('mvpCal');
    const spot = document.getElementById('mvpSpot');
    const tabsEl = document.getElementById('mvpTabs');
    if (!cal) return;
    const M = DATA.mvp || {};
    const sets = { spoon: M.spoon || M.entries || {}, heart: M.heart || {} };
    const DEFEMO = { spoon: '🥄', heart: '🩷' };
    const KLABEL = { spoon: '스푼', heart: '하트' };
    let kind = 'spoon';
    const now = new Date();
    const realY = now.getFullYear(), realM = now.getMonth(), realD = now.getDate();
    let vy = realY, vm = realM;            // 보고 있는 달 (기본: 이번 달)
    let navLbl = null;
    const pad = n => String(n).padStart(2, '0');
    const isoOf = (yy, mm, dd) => yy + '-' + pad(mm + 1) + '-' + pad(dd);
    const todayISO = isoOf(realY, realM, realD);
    const wd = ['일', '월', '화', '수', '목', '금', '토'];
    const fmt = k => { const p = k.split('-'); return p[0] + '.' + p[1] + '.' + p[2]; };
    const SPARK = '<div class="spot-spark" aria-hidden="true">'
      + '<i style="left:12%;top:20%"></i><i style="left:83%;top:16%;animation-delay:.6s"></i>'
      + '<i style="left:18%;top:78%;animation-delay:1.1s"></i><i style="left:86%;top:72%;animation-delay:1.6s"></i>'
      + '<i style="left:50%;top:9%;background:var(--purple);animation-delay:.9s"></i></div>';

    function buildCal() {
      const entries = sets[kind];
      const isCur = (vy === realY && vm === realM);
      const startDow = new Date(vy, vm, 1).getDay();
      const dim = new Date(vy, vm + 1, 0).getDate();
      let html = wd.map(w => `<div class="h">${w}</div>`).join('');
      for (let i = 0; i < startDow; i++) html += '<div class="c empty"></div>';
      for (let d = 1; d <= dim; d++) {
        const key = isoOf(vy, vm, d);
        const e = entries[key];
        let cls = 'c clk' + ((isCur && d === realD) ? ' today' : '');
        let nm = '';
        if (e) {
          if (e.name) { cls += ' win'; nm = `<span class="nm" title="${esc(e.name)}">${esc(e.name)}</span>`; }
          else if (e.status === 'off') { cls += ' off'; nm = '<span class="nm">휴방</span>'; }
          else if (e.status === 'none') { cls += ' none'; nm = '<span class="nm">🙅🏻‍♀️</span>'; }
        }
        html += `<div class="${cls}" data-date="${key}"><span class="dd">${d}</span>${nm}</div>`;
      }
      cal.className = 'mvp-cal ' + kind;
      cal.innerHTML = html;
      [...cal.querySelectorAll('.c.clk')].forEach(c => c.addEventListener('click', () => showSpot(c.getAttribute('data-date'))));
      if (navLbl) navLbl.textContent = `${vy}년 ${vm + 1}월`;
    }

    function showSpot(key) {
      if (!spot) return;
      const e = sets[kind][key];
      let inner, hasLetter = false;
      if (e && e.name) {
        const medal = e.image
          ? `<img src="${esc(e.image)}" alt="${esc(e.name)}">`
          : `<span class="emo">${esc(e.emoji || DEFEMO[kind])}</span>`;
        const tag = e.tag ? `<div class="spot-tag">${esc(e.tag)}</div>` : '';
        const note = e.note ? `<div class="spot-letter">${esc(e.note).replace(/\n/g, '<br>')}</div>` : '';
        hasLetter = !!(e.note || e.tag);
        inner = `${SPARK}<div class="spot-date">${fmt(key)} · ${KLABEL[kind]} MVP</div>`
          + `<div class="spot-body"><div class="medal"><div class="ring"></div>${medal}</div>`
          + `<div class="spot-text"><div class="spot-name">${esc(e.name)}</div>${tag}${note}</div></div>`;
      } else {
        let msg;
        if (e && e.status === 'off') msg = '이 날은 휴방이었어요 🌙';
        else if (e && e.status === 'none') msg = '이 날은 MVP가 없었어요';
        else if (key === todayISO) msg = '오늘은 아직 MVP가 없어요';
        else msg = '이 날은 MVP가 없어요';
        inner = `<div class="spot-date">${fmt(key)}</div><div class="spot-empty">${msg}</div>`;
      }
      spot.className = 'mvp-spot ' + kind + (hasLetter ? ' has-letter' : '');
      void spot.offsetWidth; spot.innerHTML = inner; spot.classList.add('in');
      [...cal.querySelectorAll('.c')].forEach(c => c.classList.toggle('sel', c.getAttribute('data-date') === key));
    }

    function defaultKey() {
      if (vy === realY && vm === realM) return todayISO;
      const prefix = vy + '-' + pad(vm + 1) + '-';
      const winDays = Object.keys(sets[kind])
        .filter(k => k.indexOf(prefix) === 0 && sets[kind][k] && sets[kind][k].name)
        .map(k => +k.split('-')[2]);
      return isoOf(vy, vm, winDays.length ? Math.max(...winDays) : 1);
    }

    if (tabsEl) {
      [...tabsEl.children].forEach(t => t.addEventListener('click', () => {
        kind = t.getAttribute('data-k');
        [...tabsEl.children].forEach(x => x.classList.toggle('on', x === t));
        buildCal(); showSpot(defaultKey());
      }));
    }

    // 월 이동 내비게이션 (스케줄 달력과 동일한 .sch-nav 스타일 재사용)
    const navBar = document.createElement('div');
    navBar.className = 'sch-nav';
    const prevBtn = document.createElement('button'); prevBtn.textContent = '‹'; prevBtn.setAttribute('aria-label', '이전 달');
    navLbl = document.createElement('span'); navLbl.className = 'sch-nav-lbl';
    const nextBtn = document.createElement('button'); nextBtn.textContent = '›'; nextBtn.setAttribute('aria-label', '다음 달');
    prevBtn.addEventListener('click', () => { vm--; if (vm < 0) { vm = 11; vy--; } buildCal(); showSpot(defaultKey()); });
    nextBtn.addEventListener('click', () => { vm++; if (vm > 11) { vm = 0; vy++; } buildCal(); showSpot(defaultKey()); });
    navBar.appendChild(prevBtn); navBar.appendChild(navLbl); navBar.appendChild(nextBtn);
    cal.parentNode.insertBefore(navBar, cal);

    buildCal();
    showSpot(defaultKey());
  })();

  // ===== 첫 스푼의 주인공 (박제판 · 시즌 이미지) =====
  (function renderFirstSpoon() {
    const card = document.getElementById('firstSpoonCard');
    if (!card) return;
    const tabs = card.querySelector('.tabs');
    const hall = card.querySelector('.hall');
    // 최근 업로드가 맨 앞(기본 선택)으로 오도록 정렬: 이미지 파일명의 날짜(YYYY-MM-DD) 내림차순,
    // 날짜가 같거나 없으면 데이터 배열의 뒤쪽(최근 추가분)이 먼저 오도록 원래 순서 역순.
    const firstSpoonKey = (s) => {
      const m = String((s && s.image) || '').match(/(\d{4})-(\d{2})-(\d{2})/);
      return m ? (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]) : -1;
    };
    const seasons = ((DATA.firstSpoon && DATA.firstSpoon.seasons) || [])
      .map((s, i) => ({ s, i }))
      .sort((a, b) => (firstSpoonKey(b.s) - firstSpoonKey(a.s)) || (b.i - a.i))
      .map(o => o.s);
    if (!seasons.length) {
      if (tabs) tabs.innerHTML = '';
      if (hall) hall.innerHTML = '<div class="sp" style="grid-column:1/-1;opacity:.6"><div class="a">아직 등록된 박제가 없어요</div></div>';
      return;
    }
    const show = (i) => {
      if (tabs) [...tabs.children].forEach((el, k) => el.classList.toggle('on', k === i));
      if (hall) {
        const s = seasons[i] || {};
        hall.innerHTML = s.image
          ? `<img src="${esc(s.image)}" alt="${esc(s.season || '')}" style="grid-column:1/-1;width:100%;border-radius:12px;display:block">`
          : '<div class="sp" style="grid-column:1/-1;opacity:.6"><div class="a">이미지 없음</div></div>';
      }
    };
    if (tabs) {
      tabs.innerHTML = seasons.map((s, i) => `<span${i === 0 ? ' class="on"' : ''} data-i="${i}">${esc(s.season || '')}</span>`).join('');
      [...tabs.children].forEach((el, i) => el.addEventListener('click', () => show(i)));
    }
    show(0);
  })();

  // ===== 아카이브 (사진) — 라벨의 날짜(M/D [HH:MM])를 읽어 최신순 정렬 =====
  function archiveKey(label) {
    const m = String(label || '').match(/(\d{1,2})\s*\/\s*(\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?/);
    if (!m) return -1;
    return (+m[1]) * 1000000 + (+m[2]) * 10000 + (m[3] ? +m[3] : 0) * 100 + (m[4] ? +m[4] : 0);
  }
  // 아카이브 자동 스크롤(컨베이어) 일시정지 제어(지정 시간 후 자동 재개).
  // 컨베이어가 시작되기 전엔 no-op. hover/touch 일시정지는 컨베이어 내부에서
  // 독립적으로 처리되므로 이 헬퍼와 무관하게 항상 동작한다.
  let archivePauseAutoFor = function (ms) {};

  (function renderArchive() {
    const reel = document.querySelector('#archive .reel');
    if (!reel) return;
    const items = (DATA.archive || []).slice().sort((a, b) => archiveKey(b.label) - archiveKey(a.label));
    if (!items.length) {
      reel.innerHTML = '<div class="m" style="opacity:.5">아직 사진이 없어요</div>';
      return;
    }
    // 오늘(KST) 기준 최근 3일(오늘·전날·전전날) 이내에 '기록된' 항목에 'New' 배지.
    // 날짜 신호는 라벨의 M/D(올해 기준, 그 사진이 실제로 기록된 날)를 우선 사용한다.
    // 이미지 파일명의 날짜는 '업로드한 날'이라 실제 기록일과 다를 수 있으므로,
    // 라벨에 날짜가 없을 때만 파일명 'YYYY-MM-DD'로 보조 판단한다.
    const KST_TODAY = (function () {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      const [y, m, d] = p.split('-').map(Number);
      return { y: y, utc: Date.UTC(y, m - 1, d) };
    })();
    const archiveIsNew = (it) => {
      let y, m, d;
      const lm = String(it.label || '').match(/(\d{1,2})\s*\/\s*(\d{1,2})/);
      if (lm) { y = KST_TODAY.y; m = +lm[1]; d = +lm[2]; }
      else {
        const fm = String(it.image || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (!fm) return false;
        y = +fm[1]; m = +fm[2]; d = +fm[3];
      }
      const diff = Math.round((KST_TODAY.utc - Date.UTC(y, m - 1, d)) / 86400000);
      return diff >= 0 && diff <= 2;
    };
    const cards = items.map(it => {
      const bg = it.image
        ? `background-image:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(0,0,0,.4)),url('${esc(it.image)}');background-size:cover;background-position:center;`
        : '';
      const dataAttr = it.image ? ` data-img="${esc(it.image)}" data-label="${esc(it.label || '')}"` : '';
      const cur = it.image ? 'cursor:pointer;' : '';
      const nb = archiveIsNew(it) ? '<span class="new-badge">New</span>' : '';
      return `<div class="m"${dataAttr} style="${bg}${cur}">${nb}${esc(it.label || '')}</div>`;
    }).join('');

    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // 먼저 한 벌만 렌더해서 실제로 가로로 넘치는지(overflow) 측정한다.
    reel.innerHTML = cards;

    // 자동 이동 조건: reduced-motion 아님 + 사진 2장 이상 + 한 벌이 가로로 넘칠 때만.
    const canAnimate = !reduce && items.length >= 2 && reel.scrollWidth > reel.clientWidth + 4;

    if (canAnimate) {
      // 끊김 없는 반복을 위해 같은 목록을 한 벌 더 붙인다(seamless wrap).
      reel.innerHTML = cards + cards;
      // 애니메이션 시작은 독립적으로 try/catch — 여기서 실패해도
      // 아래 라이트박스 클릭과 화살표 연결은 그대로 유지된다.
      try { startArchiveConveyor(reel, items.length); } catch (e) {}
    }

    // 사진 클릭 → 라이트박스(최종 DOM 기준으로 연결)
    reel.querySelectorAll('.m[data-img]').forEach(m => m.addEventListener('click', () => openLightbox(m.getAttribute('data-img'), m.getAttribute('data-label'))));
  })();

  // 아카이브 컨베이어: 위치를 JS 실수(pos)로 누적해 scrollLeft 반올림(디바이스 픽셀)에
  // 막히지 않게 하고, 사용자가 만지는 동안엔 멈춰 네이티브 스크롤/화살표와 충돌하지 않게 한다.
  function startArchiveConveyor(reel, n) {
    reel.style.scrollSnapType = 'none'; // 스냅은 연속 이동과 충돌하므로 끈다
    let copyWidth = 0;
    const measure = () => {
      const kids = reel.children;
      const w = (kids[n] && kids[0]) ? (kids[n].offsetLeft - kids[0].offsetLeft) : 0;
      if (w > 0) copyWidth = w; // 0이면(레이아웃 미완성 등) 이전 값 유지
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure); // 이미지 로드 후 폭이 바뀌면 재측정

    let hovering = false, pressing = false, resumeAt = 0, wasPaused = true;
    let pos = reel.scrollLeft || 0, last = 0;
    const SPEED = 28; // px/초 — 느린 컨베이어 속도

    // 화살표 등에서 쓰는 일시정지(지정 시간 후 자동 재개)
    archivePauseAutoFor = function (ms) { resumeAt = performance.now() + (ms || 800); };

    const tick = (now) => {
      try {
        if (copyWidth <= 0) measure();
        const paused = hovering || pressing || now < resumeAt;
        if (paused) {
          wasPaused = true;
        } else if (copyWidth > 0) {
          if (wasPaused) { pos = reel.scrollLeft; last = now; wasPaused = false; } // 재개 시 현재 위치로 동기화
          const dt = Math.min((now - last) / 1000, 0.05); // 탭 비활성 복귀 시 큰 점프 방지
          last = now;
          pos += SPEED * dt;
          if (pos >= copyWidth) pos -= copyWidth;      // 두 번째 사본이 동일 → 눈에 안 보이는 wrap
          else if (pos < 0) pos += copyWidth;
          reel.scrollLeft = pos;
        }
      } catch (e) { /* 한 프레임의 오류가 루프 전체를 죽이지 않도록 */ }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    // 상호작용 중엔 멈춤(사진 감상/수동 스크롤), 떼면 재개
    reel.addEventListener('mouseenter', () => { hovering = true; });
    reel.addEventListener('mouseleave', () => { hovering = false; });
    reel.addEventListener('pointerdown', () => { pressing = true; });
    window.addEventListener('pointerup', () => { pressing = false; });
    reel.addEventListener('touchstart', () => { pressing = true; }, { passive: true });
    reel.addEventListener('touchend', () => { pressing = false; });
    reel.addEventListener('touchcancel', () => { pressing = false; });
    reel.addEventListener('wheel', () => { resumeAt = performance.now() + 1200; }, { passive: true });
  }

  // 아카이브 라이트박스(팝업 크게보기)
  function openLightbox(src, cap) {
    const lb = document.getElementById('lightbox'); if (!lb) return;
    document.getElementById('lbImg').src = src;
    document.getElementById('lbCap').textContent = cap || '';
    lb.classList.add('on');
  }
  function closeLightbox() {
    const lb = document.getElementById('lightbox'); if (!lb) return;
    lb.classList.remove('on'); document.getElementById('lbImg').src = '';
  }
  (function () {
    const lb = document.getElementById('lightbox'); if (!lb) return;
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.id === 'lbClose') closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
  })();

  // ===== 방송 시간 말로 (23:00 → 밤 11시) =====
  function timeKo(hhmm) {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return String(hhmm || '');
    const h = Number(m[1]), mm = Number(m[2]);
    const part = h >= 18 ? `밤 ${h - 12}시` : h >= 12 ? `낮 ${h === 12 ? 12 : h - 12}시` : `${h}시`;
    return part + (mm ? ` ${mm}분` : '');
  }

  // ===== 오늘 방송 한 줄 (HOME #todayLine) =====
  // 스케줄 달력과 같은 방법으로 오늘을 정해요: 그날 이벤트(휴방 · 시간 변경 포함) → 없으면 정규 요일이면 정규, 아니면 휴방
  // 2400일 카드 날짜 당일(결과 공개 전, ANNIV_IN_PILL)에는 한 줄은 숨기고, 같은 내용을 짧게(이벤트 이름 없이, 예: '오늘 밤 11시, 정규 방송') 카드 안에 넣어요(TODAY_SHORT)
  let TODAY_SHORT = '';
  (function renderTodayLine() {
    const el = document.getElementById('todayLine');
    if (!el) return;
    const now = new Date();
    const diso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    // 공개 범위(UNTIL)가 오늘보다 앞이면 정규 · 휴방이라고 말하지 않아요(이벤트만)
    const unpublished = !!UNTIL && diso > UNTIL;
    let ev = unpublished ? eventOnly(EVENTS[diso]) : (EVENTS[diso] || null);
    if (!ev && !unpublished && REGULAR && Array.isArray(REGULAR.weekdays)) {
      ev = REGULAR.weekdays.includes(now.getDay()) ? { type: 'reg', label: REGULAR.label || '정규', time: REGULAR.time || '23:00' } : { type: 'off', label: '정기휴방' };
    }
    const bday = BIRTHDAYS.find(b => b.month === now.getMonth() + 1 && b.day === now.getDate());
    const botEv = (BOT_EVENTS[diso] || []).join(', ');
    let text = '';
    if (ev && ev.type === 'reg') text = `오늘 ${timeKo(ev.time || '23:00')}, 정규 방송이 있어요`;
    else if (ev && ev.type === 'off') text = '오늘은 쉬어 가요 (휴방)';
    else if (ev && /미정/.test(String(ev.label || ''))) text = '오늘 방송은 아직 정해지지 않았어요. 스푼 공지를 봐 주세요';
    else if (ev) text = `오늘은 ${ev.label || '이벤트'}${ev.time ? ' · ' + timeKo(ev.time) : ''}`;
    let short = (ev && ev.type === 'reg') ? `오늘 ${timeKo(ev.time || '23:00')}, 정규 방송` : text;
    if (botEv) text = text ? `${text} · ${botEv}` : `오늘은 ${botEv}`;
    else if (!text && unpublished) text = '오늘 방송은 아직 정해지지 않았어요. 스푼 공지를 봐 주세요';
    if (!short && unpublished) short = '오늘 방송은 아직 정해지지 않았어요. 스푼 공지를 봐 주세요';
    if (bday) { text += (text ? ' · ' : '') + `${bday.name || ''} 생일이에요`; short += (short ? ' · ' : '') + `${bday.name || ''} 생일이에요`; }
    if (ANNIV_IN_PILL) { TODAY_SHORT = short; el.remove(); return; }
    if (!text) { el.remove(); return; }
    el.innerHTML = `<span aria-hidden="true">${bday ? '🎂' : '🌙'}</span> ${esc(text)}`;
  })();

  // ===== 2400일 카드 (HOME #anniv, 2026-12-22 방송) =====
  // 컨트롤 센터 🌐 웹페이지 › 2400일 카드에서 '홈에 2400일 카드 보이기'를 켰을 때만 사이트 데이터에 anniversary 가 있어요. 없으면 자리째 없애요.
  // 자리: 카드 날짜 당일(결과 공개 전, ANNIV_IN_PILL)에는 오늘 방송 한 줄(#todayLine) 자리(index.html 에서 스푼 프로필 · 서율로그 버튼 위). 한 줄은 숨기고 그 내용을 날짜 옆 작은 글로 넣어요.
  //   그 밖에는(다음 날 · 결과 공개 뒤) 오늘 방송 한 줄은 그대로 두고 카드를 버튼 아래로 옮겨요. 결과가 공개되면 덕력고사 버튼 · 마감 글 · 오늘 방송 글 없이 날짜 · 제목 · 결과만.
  // 위: 날짜 · 오늘 방송 · 제목 · 서율 덕력고사 링크 버튼(새 창) + 마감 글(예 '오늘 19시 마감'). 링크 · 마감은 컨트롤 센터에서 고쳐요(quiz).
  //   마감 시각(quiz.deadlineAt, 한국 시간 기준 ms)이 지나면(이 브라우저 시계) 버튼은 링크 없는 '덕력고사 마감' + '결과는 오늘 방송에서 함께 열어봐요'.
  //   열어 둔 채 마감 시각이 되면 그때 바뀌어요. (2026-12-22 DJ: 이미지 게임 · 어워즈 칩은 빼고, 폼 링크를 넣음)
  // 아래 결과(서율 덕력고사 1~3등 · 오늘의 수상자 · 추첨)는 '결과 공개'를 켜고 적은 것만 와요(이름만, 숫자 · 고유닉 없음). 결과가 있으면 '결과는 …' 글은 빼요.
  // 마일리지가 비공개면 연속 출석왕(출석 = 마일리지 기능)은 데이터에도 없지만, 여기서도 한 번 더 빼요.
  (function renderAnniversary() {
    const el = document.getElementById('anniv');
    if (!el) return;
    const A = DATA.anniversary;
    if (!A || typeof A !== 'object' || !A.title) { el.remove(); return; }
    const MILEAGE_AWARDS = ['streak'];
    const dm = String(A.date || '').match(/^\d{4}-(\d{2})-(\d{2})$/);
    const Q = (A.quiz && typeof A.quiz === 'object') ? A.quiz : null;
    const qUrl = Q && /^https:\/\//i.test(String(Q.url || '')) ? String(Q.url) : '';
    const qAt = Q && Number(Q.deadlineAt) > 0 ? Number(Q.deadlineAt) : 0;
    const R = (A.results && typeof A.results === 'object') ? A.results : {};
    const named = (arr) => (Array.isArray(arr) ? arr : []).filter(x => x && String(x.name || '').trim());
    const exam = named(R.exam);
    const awards = named(R.awards).filter(a => PF0.mileage === true || !MILEAGE_AWARDS.includes(a.id));
    const draws = (Array.isArray(R.draws) ? R.draws : []).map(d => ({ label: d && d.label, picks: named(d && d.picks) })).filter(d => d.label && d.picks.length);
    const row = (k, name) => `<li><span class="anv-k">${esc(k)}</span><b class="anv-n">${esc(name)}</b></li>`;
    const group = (title, rows, cls) => `<div class="anv-g${cls ? ' ' + cls : ''}"><div class="anv-gh">${esc(title)}</div><ul>${rows.join('')}</ul></div>`;
    const groups = [];
    if (exam.length) groups.push(group('서율 덕력고사', exam.map(e => row(e.rank + '등', e.name))));
    if (awards.length) groups.push(group('오늘의 수상자', awards.map(a => row(a.label, a.name))));
    draws.forEach(d => groups.push(group(d.label, d.picks.map(p => row(p.item, p.name)), 'anv-draw')));
    // 제목 뒤 🎉 하나(2026-12-22 DJ). 마지막 낱말과 🎉 는 한 덩어리(줄바꿈 안 함)라 휴대폰에서도 같은 줄에 붙어요
    const tw = String(A.title).trim(), ti = tw.lastIndexOf(' ');
    const titleHtml = (ti > 0 ? esc(tw.slice(0, ti)) + ' ' : '') + `<span class="anv-nw">${esc(ti > 0 ? tw.slice(ti + 1) : tw)} 🎉</span>`;
    // 결과가 공개되면(2026-12-23) 덕력고사 버튼 · 마감 글 · 오늘 방송 글은 빼고 날짜 · 제목 · 결과만 보여요(다음 날 봐도 '오늘'이 안 나와요)
    const done = groups.length > 0;
    const draw = () => {
      const closed = !!qAt && Date.now() >= qAt;
      const label = Q ? String(Q.label || '서율 덕력고사') : '';
      const quiz = (!Q || done) ? ''
        : (!closed && qUrl)
          ? `<div class="anv-quiz"><a class="anv-btn" href="${esc(qUrl)}" target="_blank" rel="noopener" data-track="anniv-quiz">${esc(label)} <span aria-hidden="true">↗</span></a>${Q.deadlineText ? `<span class="anv-dl">${esc(Q.deadlineText)}</span>` : ''}</div>`
          : `<div class="anv-quiz"><span class="anv-btn off">덕력고사 마감</span></div>${groups.length || !ANNIV_IN_PILL ? '' : '<p class="anv-after">결과는 오늘 방송에서 함께 열어봐요</p>'}`;
      el.innerHTML = `<div class="anv-top">${dm ? `<span class="anv-date">${Number(dm[1])}월 ${Number(dm[2])}일</span>` : ''}${TODAY_SHORT && !done ? `<span class="anv-today">${esc(TODAY_SHORT)}</span>` : ''}</div>`
        + `<h3 class="anv-title">${titleHtml}</h3>`
        + quiz
        + (groups.length ? `<div class="anv-res">${groups.join('')}</div>` : '');
      return closed;
    };
    // 결과 줄 맞춤(2026-12-23 DJ, 휴대폰에서 '1등' · '연속 출석왕' · 선물 이름이 두 줄로 나뉘던 것):
    // 이름(등수 · 상 · 선물)은 줄바꿈 없이 한 줄. 네 묶음 모두 같은 이름 칸 너비(--anv-kw)라 닉네임이 같은 세로줄에 서요.
    // 다 한 줄에 들어가면 가장 긴 이름에 맞추고, 안 들어가면 긴 이름부터 한 줄을 통째로 쓰고(anv-st) 닉네임은 다음 줄 같은 세로줄로 내려가요.
    const fit = () => {
      const res = el.querySelector('.anv-res');
      if (!res) return;
      const lis = [...res.querySelectorAll('li')];
      lis.forEach(li => li.classList.remove('anv-st'));
      const W = Math.min(...[...res.querySelectorAll('.anv-g ul')].map(u => u.clientWidth));
      res.classList.add('anv-ms');
      const wOf = (x) => { const r = document.createRange(); r.selectNodeContents(x); return Math.ceil(r.getBoundingClientRect().width); };
      const rows = lis.map(li => ({ li, k: wOf(li.querySelector('.anv-k')), n: wOf(li.querySelector('.anv-n')) }));
      res.classList.remove('anv-ms');
      const GAP = 10;
      let keep = rows.slice().sort((a, b) => b.k - a.k);
      while (keep.length > 1 && keep[0].k + GAP + Math.max(...keep.map(r => r.n)) > W) keep[0].li.classList.add('anv-st'), keep.shift();
      res.style.setProperty('--anv-kw', (keep.length ? keep[0].k : 0) + 'px');
    };
    const closed = draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    let fitRaf = 0;
    window.addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fit); });
    // 카드 날짜 당일(결과 공개 전)이 아니면 오늘 방송 한 줄이 제자리에 보이고, 카드는 스푼 프로필 · 서율로그 버튼 아래로 가요
    if (!ANNIV_IN_PILL) { const cta = el.parentNode && el.parentNode.querySelector('.cta'); if (cta) cta.after(el); }
    el.hidden = false;
    fit();
    // 열어 둔 채 마감 시각이 되면 다시 그려요(하루 안일 때만)
    if (!closed && qAt && qAt - Date.now() < 86400000) setTimeout(() => { draw(); fit(); }, Math.max(0, qAt - Date.now()) + 500);
  })();

  // ===== 업데이트 소식 창 (모든 페이지) =====
  // 목록은 data/updates.js 의 window.SEOYUL_UPDATES([{ id, date, text }]). 컨트롤 센터가 덮어쓰는 site-data.js 와 따로예요. 파일이 없으면 아무것도 안 떠요.
  // 이 브라우저가 아직 못 본 항목만 최신 날짜부터 한 줄씩 보여 주고, 확인 · Esc · 창 바깥을 누르면 본 것으로 기억해요(seoyul.updatesSeen).
  // 처음 온 분(위 RETURNING 이 아님)에게는 지난 소식을 띄우지 않고 지금 목록을 본 것으로만 적어 둬요. 다음 소식부터 보여요.
  (function updatesPopup() {
    const KEY = 'seoyul.updatesSeen';
    const all = (Array.isArray(window.SEOYUL_UPDATES) ? window.SEOYUL_UPDATES : [])
      .filter(u => u && typeof u.id === 'string' && u.id && typeof u.text === 'string' && u.text.trim());
    if (!all.length) return;
    let seen = null;
    try { seen = JSON.parse(LS.get(KEY) || 'null'); } catch (e) { seen = null; }
    const had = Array.isArray(seen);
    seen = had ? seen.filter(x => typeof x === 'string') : [];
    const remember = (ids) => LS.set(KEY, JSON.stringify([...new Set(seen.concat(ids))]));
    if (!had && !RETURNING) { remember(all.map(u => u.id)); return; }
    // 날짜가 늦은 것부터, 같은 날이면 파일에 적힌 순서대로
    const fresh = all.map((u, i) => ({ u, i })).filter(o => !seen.includes(o.u.id))
      .sort((a, b) => String(b.u.date || '').localeCompare(String(a.u.date || '')) || a.i - b.i).map(o => o.u);
    if (!fresh.length) return;
    const short = (d) => { const m = /^\d{4}-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? `${Number(m[1])}.${Number(m[2])}` : ''; };
    const pop = document.createElement('div');
    pop.className = 'up-pop'; pop.id = 'updatePop';
    pop.innerHTML = '<div class="up-box" role="dialog" aria-modal="true" aria-labelledby="upTitle">'
      + '<h3 class="up-h" id="upTitle">업데이트 소식</h3><ul class="up-list">'
      + fresh.map(u => `<li>${short(u.date) ? `<span class="up-d">${short(u.date)}</span>` : ''}<span class="up-t">${esc(u.text.trim())}</span></li>`).join('')
      + '</ul><button type="button" class="btn p up-ok" data-track="update-ok">확인</button></div>';
    const ok = pop.querySelector('.up-ok');
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { e.preventDefault(); ok.focus(); } // 버튼이 하나라 포커스는 확인에 머물러요
    };
    function close() {
      if (!UPD_OPEN) return;
      UPD_OPEN = false;
      remember(fresh.map(u => u.id));
      pop.remove();
      document.removeEventListener('keydown', key, true);
      document.dispatchEvent(new CustomEvent('seoyul:updates-closed'));
    }
    pop.addEventListener('click', (e) => { if (e.target === pop || e.target === ok) close(); });
    UPD_OPEN = true;
    document.body.appendChild(pop);
    document.addEventListener('keydown', key, true);
    ok.focus({ preventScroll: true });
  })();

  // ===== 처음 온 분 카드 (HOME, 처음 한 번만) =====
  // 닫거나 처음 오셨나요? 페이지에 다녀오면 이 브라우저에서는 다시 안 떠요.
  (function firstVisit() {
    if (PAGE === 'guide') LS.set('seoyul.seenGuide', '1');
    const card = document.getElementById('firstVisit');
    if (!card) return;
    if (ANNIV_ON) { card.hidden = true; return; } // 2400일 카드가 켜져 있는 동안은 안 띄워요(본 것으로 적지도 않아요: 카드를 끄면 다시 떠요)
    const show = (on) => { card.hidden = !on; };
    show(LS.get('seoyul.seenGuide') !== '1');
    card.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { LS.set('seoyul.seenGuide', '1'); show(false); }));
  })();

  // ===== 튜토리얼 (처음 오셨나요? 페이지) =====
  // 멈춤 칸(main [data-stop])마다 별 하나. 그 칸이 화면 가운데를 지나가면 별이 켜지고, 켠 별은 이 브라우저에 기억돼요.
  (function explore() {
    if (PAGE !== 'guide') return;
    const mapEl = document.getElementById('exploreMap');
    const barEl = document.getElementById('exploreBar');
    const endEl = document.getElementById('exploreEnd');
    const stops = [...document.querySelectorAll('main [data-stop]')];
    const N = stops.length;
    if (!mapEl || !N) return;
    const KEY = 'seoyul.explore';
    let seen = [];
    try { seen = JSON.parse(LS.get(KEY) || '[]'); } catch (e) { seen = []; }
    const visited = new Set((Array.isArray(seen) ? seen : []).filter(id => stops.some(s => s.id === id)));
    const go = (s) => s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // 별자리: 완만한 지그재그 위의 점들
    const pts = stops.map((s, i) => [N === 1 ? 50 : Math.round(10 + i * 80 / (N - 1)), i % 2 ? 30 : 64]);
    mapEl.innerHTML = `<svg class="explore-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map(p => p.join(',')).join(' ')}" vector-effect="non-scaling-stroke"/></svg>`
      + stops.map((s, i) => `<button type="button" class="star" style="left:${pts[i][0]}%;top:${pts[i][1]}%" data-go="${s.id}" data-track="explore-star-${s.id}">`
        + `<span class="sx" aria-hidden="true">${esc(s.dataset.stop || '★')}</span><span class="sl">${esc(s.dataset.label || '')}</span></button>`).join('');
    mapEl.querySelectorAll('.star').forEach(b => b.addEventListener('click', () => go(document.getElementById(b.dataset.go))));
    if (barEl) barEl.innerHTML = `<span class="eb-stars">${stops.map(s => `<button type="button" class="eb-s" data-go="${s.id}" aria-label="${esc(s.dataset.label || '')}">☆</button>`).join('')}</span><span class="eb-count" id="exploreCount">0/${N}</span>`;
    if (barEl) barEl.querySelectorAll('.eb-s').forEach(b => b.addEventListener('click', () => go(document.getElementById(b.dataset.go))));
    // 다음 별로 → (마지막 칸 빼고)
    stops.forEach((s, i) => {
      const next = stops[i + 1];
      if (!next) return;
      const row = document.createElement('div');
      row.className = 'next-row';
      row.innerHTML = `<button type="button" class="next-stop" data-track="explore-next">다음 별로 →</button>`;
      row.firstChild.addEventListener('click', () => go(next));
      s.appendChild(row);
    });
    function update() {
      stops.forEach(s => {
        const on = visited.has(s.id);
        const st = mapEl.querySelector(`.star[data-go="${s.id}"]`); if (st) st.classList.toggle('lit', on);
        const b = barEl && barEl.querySelector(`.eb-s[data-go="${s.id}"]`); if (b) { b.textContent = on ? '★' : '☆'; b.classList.toggle('lit', on); }
      });
      const cnt = document.getElementById('exploreCount');
      if (cnt) cnt.textContent = `${visited.size}/${N}`;
      const done = visited.size === N;
      if (endEl) endEl.classList.toggle('done', done);
      if (done) LS.set('seoyul.tutorialDone', '1');
    }
    // 튜토리얼 비밀 단어는 끝 상자에 없어요(2026-12-18 서율님). 율무 완료 말에서만 알려 줘요(아래 yulmuGuide).
    // 율무를 숨겨 둔 분은 끝 상자에 '🌱 율무 부르기'가 생기고, 누르면 율무가 와서 단어를 말해요.
    function mark(id) {
      if (visited.has(id)) return;
      visited.add(id);
      LS.set(KEY, JSON.stringify([...visited]));
      update();
      // 이 페이지에서 막 다 켰을 때 한 번(율무 안내가 들어요)
      if (visited.size === N) document.dispatchEvent(new CustomEvent('seoyul:tutorial-done'));
    }
    update();
    if ('IntersectionObserver' in window) {
      // 화면 가운데에 잠깐(0.7초) 머물러야 켜져요. 별을 눌러 스르륵 지나가는 칸은 켜지지 않아요.
      const timers = {};
      const io = new IntersectionObserver((es) => es.forEach(e => {
        const id = e.target.id;
        clearTimeout(timers[id]);
        if (e.isIntersecting) timers[id] = setTimeout(() => mark(id), 700);
      }), { rootMargin: '-40% 0px -40% 0px', threshold: 0 });
      stops.forEach(s => io.observe(s));
    } else stops.forEach(s => mark(s.id));
  })();

  // ===== 율무 그림 (안내 캐릭터) =====
  // 서율님이 고른 그림(2026-12-18 미리보기 7차, .agents/tasks/tutorial-yulmu/art/yulmu-art.js)을 그대로 옮겼어요. 원본 그림 파일은 사이트에 없어요.
  // YULMU.make(모습, 이름표) → <svg> 글. 모습 = base(HOME, 작은 헤드폰) · megaphone(공지사항) · basket(마일리지) · postman(서율로그) · roulette(메뉴판) · fairy(처음 오셨나요?)
  // 움직이는 곳(site.css): .ym-wing 날갯짓 · .ym-spark 반짝 · .ym-sprout 새싹 살랑 · .ym-eyes 눈 꼭 · .ym-cheek 볼 발그레
  const YULMU = (function () {
    var C = {
      line: '#6e4c36', eye: '#4a3226', cheek: '#f2a7a0', blush: '#e2867e',
      leafLine: '#6f7c3c', stem: '#878d48', phoneDark: '#38363a',
      gold: '#f6e4a8', goldLine: '#cdb070', starLine: '#bf9a52'
    };
    var BODY_D = 'M60 33 C71 33 79 38.5 84 47 C89 55.5 93.5 65 93.5 78 C93.5 94 82 104.5 60 104.5 C38 104.5 26.5 94 26.5 78 C26.5 65 31 55.5 36 47 C41 38.5 49 33 60 33 Z';
    function n(v) { return Math.round(v * 10) / 10; }
    function lin(id, stops, x2, y2) {
      return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 1 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops + '</linearGradient>';
    }
    function st(o, c, a) { return '<stop offset="' + o + '" stop-color="' + c + '"' + (a != null ? ' stop-opacity="' + a + '"' : '') + '/>'; }
    function defs(u) {
      return '<defs>' +
        '<radialGradient id="ymBody' + u + '" cx=".42" cy=".36" r=".8">' + st(0, '#fffcf5') + st(.6, '#faf2e0') + st(1, '#f3e8d0') + '</radialGradient>' +
        '<radialGradient id="ymWing' + u + '" cx=".55" cy=".5" r=".6">' + st(0, '#ffffff', .95) + st(.6, '#d9cff4', .8) + st(1, '#bdaeea', .75) + '</radialGradient>' +
        lin('ymPhone' + u, st(0, '#9a979c') + st(.5, '#706d73') + st(1, '#555358')) +
        lin('ymLeafA' + u, st(0, '#d0d38f') + st(1, '#a9b163')) +
        lin('ymLeafB' + u, st(0, '#c3c97f') + st(1, '#96a052')) +
        lin('ymStar' + u, st(0, '#fff5d2') + st(1, '#edcd78'), 0, 1) +
        lin('ymMega' + u, st(0, '#f8d3c6') + st(1, '#e3a08e')) +
        lin('ymBasket' + u, st(0, '#e6bd86') + st(1, '#b78246'), 0, 1) +
        lin('ymCap' + u, st(0, '#aab2e0') + st(1, '#7b84c0'), 0, 1) +
        lin('ymBag' + u, st(0, '#dcb48a') + st(1, '#b08458'), 0, 1) +
        lin('ymLetter' + u, st(0, '#fffdf7') + st(1, '#eee3cc'), 0, 1) +
        '<filter id="ymP' + u + '" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="w"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="w" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
        '</filter>' +
        '<clipPath id="ymClip' + u + '"><path d="' + BODY_D + '"/></clipPath>' +
        '<filter id="ymS2' + u + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
        '<radialGradient id="ymShell' + u + '" cx=".34" cy=".28" r=".85">' + st(0, '#b8b5bb') + st(.45, '#807d83') + st(1, '#525055') + '</radialGradient>' +
        '<radialGradient id="ymCush' + u + '" cx=".42" cy=".38" r=".7">' + st(0, '#aeabb1') + st(.55, '#7c797f') + st(1, '#59575c') + '</radialGradient>' +
        lin('ymBand' + u, st(0, '#99969c') + st(1, '#5f5c62'), 0, 1) +
        '<filter id="ymS' + u + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
        '<filter id="ymC' + u + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation=".7"/></filter>' +
        '</defs>';
    }
    function star(cx, cy, r, u) {
      var p = [];
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.5 : r;
        p.push(n(cx + rr * Math.cos(a)) + ' ' + n(cy + rr * Math.sin(a)));
      }
      return '<path d="M' + p.join(' L') + ' Z" fill="url(#ymStar' + u + ')" stroke="' + C.starLine + '" stroke-width="1.2"/>' +
        '<path d="M' + n(cx - r * 0.25) + ' ' + n(cy - r * 0.1) + ' L' + n(cx - r * 0.05) + ' ' + n(cy - r * 0.45) + '" stroke="#fffbe6" stroke-width="1" opacity=".9"/>';
    }
    function sparkle(cx, cy, r) {
      var q = n(r * 0.2);
      return '<path class="ym-spark" d="M' + cx + ' ' + n(cy - r) +
        ' Q' + n(cx + q) + ' ' + n(cy - q) + ' ' + n(cx + r) + ' ' + cy +
        ' Q' + n(cx + q) + ' ' + n(cy + q) + ' ' + cx + ' ' + n(cy + r) +
        ' Q' + n(cx - q) + ' ' + n(cy + q) + ' ' + n(cx - r) + ' ' + cy +
        ' Q' + n(cx - q) + ' ' + n(cy - q) + ' ' + cx + ' ' + n(cy - r) + ' Z" fill="' + C.gold + '" stroke="' + C.goldLine + '" stroke-width=".8"/>';
    }
    function arm(cx, cy, rot, u) {
      return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="6" ry="4.2" transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')" fill="url(#ymBody' + u + ')" stroke="' + C.line + '" stroke-width="1.6"/>';
    }
    // 날개(반투명, 몸 뒤)
    var WING_UP = 'M44 58 C34 38 16 34 15 48 C14 60 30 67 44 63 Z';
    var WING_LO = 'M44 68 C33 69 22 78 27 87 C32 94 42 84 45 72 Z';
    var VEIN = '<path d="M42 60 C34 52 25 47 19 48 M43 70 C37 75 32 81 30 86" fill="none" stroke="#fff" stroke-width="1" opacity=".9"/>';
    function wings(u, scale) {
      var one = '<path d="' + WING_UP + '"/><path d="' + WING_LO + '"/>';
      var g = '<g class="ym-wing"><g fill="url(#ymWing' + u + ')" fill-opacity=".72" stroke="#a797d8" stroke-width="1" stroke-opacity=".75">' +
        one + '<g transform="matrix(-1 0 0 1 120 0)">' + one + '</g></g>' +
        VEIN + '<g transform="matrix(-1 0 0 1 120 0)">' + VEIN + '</g></g>';
      return '<g transform="translate(60 62) scale(' + (scale || 1.1) + ') translate(-60 -62)">' + g + '</g>';
    }
    // 몸(아이보리 알갱이): 고른 그러데이션 + 밝은 하이라이트 + 아래쪽 옅은 그림자
    function body(u) {
      return '<ellipse cx="60" cy="108.6" rx="27" ry="3.6" fill="#7d6f9a" opacity=".18" filter="url(#ymS' + u + ')"/>' +
        '<ellipse cx="48" cy="103.6" rx="7.5" ry="4.6" transform="rotate(-8 48 103.6)" fill="url(#ymBody' + u + ')" stroke="' + C.line + '" stroke-width="1.6"/>' +
        '<ellipse cx="71" cy="104" rx="7.5" ry="4.6" transform="rotate(8 71 104)" fill="url(#ymBody' + u + ')" stroke="' + C.line + '" stroke-width="1.6"/>' +
        '<path d="' + BODY_D + '" fill="url(#ymBody' + u + ')"/>' +
        '<g clip-path="url(#ymClip' + u + ')">' +
        '<ellipse cx="60" cy="107" rx="34" ry="8" fill="#e3d5b8" opacity=".45" filter="url(#ymS2' + u + ')"/>' +
        '<ellipse cx="50" cy="56" rx="16" ry="14" fill="#fffdf8" opacity=".6" filter="url(#ymS2' + u + ')"/></g>' +
        '<ellipse cx="44.6" cy="49" rx="3" ry="5.6" transform="rotate(34 44.6 49)" fill="#fff" opacity=".9"/>' +
        '<ellipse cx="39.6" cy="57.4" rx="1.3" ry="2" transform="rotate(24 39.6 57.4)" fill="#fff" opacity=".8"/>' +
        '<path d="' + BODY_D + '" fill="none" stroke="' + C.line + '" stroke-width="1.8"/>' +
        '<path d="' + BODY_D + '" fill="none" stroke="' + C.line + '" stroke-width=".9" stroke-opacity=".28" transform="translate(.7 .5)"/>' +
        '<path d="M54 36.2 C56.6 33.8 62 33.6 66 35.4 C63 38.2 57.6 38.6 54 36.2 Z" fill="#c9a27c" opacity=".75"/>' +
        '<path d="M55 35.8 Q60 38.4 65 35.4" fill="none" stroke="' + C.line + '" stroke-width="1.3"/>';
    }
    function sprout(u) {
      return '<g class="ym-sprout">' +
        '<path d="M59.6 36.6 C58.4 29 59 22 61 15" fill="none" stroke="' + C.stem + '" stroke-width="1.8"/>' +
        '<path d="M60 21 C55 13.5 46 12 42.5 15 C45.5 21.5 53 23.6 60 21 Z" fill="url(#ymLeafA' + u + ')" stroke="' + C.leafLine + '" stroke-width="1.2"/>' +
        '<path d="M61 16 C64.5 8 76 4.5 82.5 8.5 C78.5 17 69 20.5 61 16 Z" fill="url(#ymLeafB' + u + ')" stroke="' + C.leafLine + '" stroke-width="1.2"/>' +
        '<path d="M59 20.4 C54 17.4 49 16 44.5 15.6 M52 18.4 L50.6 15.6 M55.6 19.6 L54.6 16.4 M61.8 15.6 C67 12.4 74 9.4 81 8.8 M68 12.6 L67.4 9.2 M73.6 10.6 L73.4 7.6 M67 13 L70 15.8" fill="none" stroke="' + C.stem + '" stroke-width=".8" opacity=".85"/></g>';
    }
    // HOME 만: 폭신한 작은 헤드폰(서율님이 고른 B 크기). 얇은 밴드는 새싹 뒤 머리 위에 붙고, 컵은 작게 기울어 머리 옆 아래쪽에
    var HP_B = { cx: 27.6, cy: 65.2, rx: 6.6, ry: 10.8, rot: 10, lx: 27.8, ly: 55.2, ty: 28.4, bw: 5.2 };
    function hp(u, P) {
      var cx = P.cx, cy = P.cy, rx = P.rx, ry = P.ry;
      var cup = '<g transform="rotate(' + P.rot + ' ' + cx + ' ' + cy + ')">' +
        '<ellipse cx="' + n(cx + rx * 0.62) + '" cy="' + cy + '" rx="' + n(rx * 0.54) + '" ry="' + n(ry * 0.93) + '" fill="url(#ymCush' + u + ')" stroke="' + C.phoneDark + '" stroke-width=".9"/>' +
        '<ellipse cx="' + n(cx + rx * 0.66) + '" cy="' + n(cy - ry * 0.32) + '" rx="' + n(rx * 0.16) + '" ry="' + n(ry * 0.26) + '" fill="#fff" opacity=".35" filter="url(#ymC' + u + ')"/>' +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#ymShell' + u + ')" stroke="' + C.phoneDark + '" stroke-width="1.1"/>' +
        '<ellipse cx="' + n(cx + rx * 0.05) + '" cy="' + cy + '" rx="' + n(rx * 0.68) + '" ry="' + n(ry * 0.76) + '" fill="#6d6a70" fill-opacity=".28" stroke="#47454a" stroke-width=".8" stroke-opacity=".5"/>' +
        '<ellipse cx="' + n(cx - rx * 0.36) + '" cy="' + n(cy - ry * 0.36) + '" rx="' + n(rx * 0.24) + '" ry="' + n(ry * 0.3) + '" fill="#fff" opacity=".5" filter="url(#ymC' + u + ')"/>' +
        '<path d="M' + n(cx - rx * 0.72) + ' ' + n(cy - ry * 0.2) + ' Q' + n(cx - rx * 0.86) + ' ' + cy + ' ' + n(cx - rx * 0.72) + ' ' + n(cy + ry * 0.3) + '" fill="none" stroke="#d2cfd5" stroke-width=".8" opacity=".7"/></g>' +
        '<rect x="' + n(P.lx - 1.6) + '" y="' + n(P.ly - 2.6) + '" width="3.2" height="4.4" rx="1.2" fill="#625f65" stroke="' + C.phoneDark + '" stroke-width=".8"/>';
      var lx = P.lx, ly = P.ly, ty = P.ty, rlx = n(120 - lx);
      var BAND = 'M' + lx + ' ' + ly + ' C' + n(lx - 1) + ' ' + n(ly - 11.5) + ' ' + n(lx + 5.4) + ' ' + n(ty + 7.6) + ' ' + n(lx + 13.4) + ' ' + n(ty + 3.6) +
        ' C' + n(lx + 19.4) + ' ' + n(ty + 0.6) + ' 53 ' + ty + ' 60 ' + ty +
        ' C67 ' + ty + ' ' + n(120 - lx - 19.4) + ' ' + n(ty + 0.6) + ' ' + n(120 - lx - 13.4) + ' ' + n(ty + 3.6) +
        ' C' + n(120 - lx - 5.4) + ' ' + n(ty + 7.6) + ' ' + n(120 - lx + 1) + ' ' + n(ly - 11.5) + ' ' + rlx + ' ' + ly;
      return '<g class="ym-phones">' +
        '<path d="' + BAND + '" fill="none" stroke="' + C.phoneDark + '" stroke-width="' + P.bw + '"/>' +
        '<path d="' + BAND + '" fill="none" stroke="url(#ymBand' + u + ')" stroke-width="' + n(P.bw - 1.8) + '"/>' +
        '<path d="' + BAND + '" fill="none" stroke="#fff" stroke-width=".7" opacity=".3" transform="translate(0 -.5)"/>' +
        cup + '<g transform="matrix(-1 0 0 1 120 0)">' + cup + '</g></g>';
    }
    var EYES = '<g class="ym-eyes"><path d="M46.2 68 Q48.8 64.6 51.4 67.8" fill="none" stroke="' + C.eye + '" stroke-width="2.6"/>' +
      '<path d="M65.6 67.8 Q68.2 64.6 70.8 68" fill="none" stroke="' + C.eye + '" stroke-width="2.6"/></g>';
    function cheeks(u) {
      var h = function (x) { return 'M' + n(x - 2.6) + ' 76.6 l1.2 -1.8 M' + n(x - 0.4) + ' 76.8 l1.2 -1.8 M' + n(x + 1.8) + ' 76.6 l1.2 -1.8'; };
      return '<g class="ym-cheek"><ellipse cx="41.6" cy="75" rx="4.8" ry="3" fill="' + C.cheek + '" opacity=".78" filter="url(#ymC' + u + ')"/>' +
        '<ellipse cx="75.4" cy="75" rx="5" ry="3.2" fill="' + C.cheek + '" opacity=".78" filter="url(#ymC' + u + ')"/>' +
        '<path d="' + h(41.6) + ' ' + h(75.4) + '" fill="none" stroke="' + C.blush + '" stroke-width=".8"/></g>';
    }
    function face(u) {
      return '<g class="ym-face">' + EYES + cheeks(u) +
        '<path d="M55.2 72.6 Q58.6 76.2 62 72.4" fill="none" stroke="' + C.eye + '" stroke-width="1.8"/></g>';
    }
    function faceShout(u) {
      return '<g class="ym-face">' + EYES + cheeks(u) +
        '<path d="M54.4 71.8 Q58.6 71 62.8 71.8 Q62.4 79.2 58.6 79.2 Q54.8 79.2 54.4 71.8 Z" fill="#b85c50" stroke="' + C.eye + '" stroke-width="1.4"/>' +
        '<path d="M56.2 76.8 Q58.6 75.2 61 76.8 Q60.2 78.6 58.6 78.6 Q57 78.6 56.2 76.8 Z" fill="#f09a9a"/></g>';
    }
    // 그리는 순서: 뒤 · 날개 | 몸 · 모자 · 헤드폰 · 새싹 · 얼굴 · 든 것 · 팔 · 앞 | 반짝이
    function grain(u, o) {
      o = o || {};
      var arms = o.arms || [[28, 92, -35], [92, 92, 35]];
      var p = body(u) + (o.cap || '') + (o.phones ? hp(u, o.phones) : '') + sprout(u) + (o.shout ? faceShout(u) : face(u)) + (o.held || '');
      for (var i = 0; i < arms.length; i++) p += arm(arms[i][0], arms[i][1], arms[i][2], u);
      p += o.over || '';
      var s = (o.back || '') + wings(u, o.wingScale) + '<g filter="url(#ymP' + u + ')">' +
        (o.tilt ? '<g transform="rotate(' + o.tilt + ' 60 104)">' + p + '</g>' : p) + '</g>' + (o.fx || '');
      return o.shift ? '<g transform="translate(' + o.shift + ' 0)">' + s + '</g>' : s;
    }
    function wheel(cx, cy, r) {
      var cols = ['#c9bbf3', '#a8e4d2', '#e0d6fb', '#8fd6c0', '#c9bbf3', '#cdeee3'];
      var s = '<g class="ym-wheel">';
      for (var i = 0; i < 6; i++) {
        var a1 = -Math.PI / 2 + i * Math.PI / 3, a2 = a1 + Math.PI / 3;
        s += '<path d="M' + cx + ' ' + cy + ' L' + n(cx + r * Math.cos(a1)) + ' ' + n(cy + r * Math.sin(a1)) +
          ' A' + r + ' ' + r + ' 0 0 1 ' + n(cx + r * Math.cos(a2)) + ' ' + n(cy + r * Math.sin(a2)) + ' Z" fill="' + cols[i] + '" stroke="#8b7bb8" stroke-width=".7"/>';
      }
      return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#6a5a9a" stroke-width="1.8"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="2.8" fill="#fffaf0" stroke="#6a5a9a" stroke-width="1.4"/></g>';
    }
    var LOOKS = {
      base: function (u) {
        return grain(u, { phones: HP_B, tilt: 4, fx: sparkle(101, 28, 5.5) + sparkle(108, 40, 3) });
      },
      fairy: function (u) {
        return grain(u, {
          wingScale: 1.35,
          arms: [[28, 92, -35], [93, 81, -25]],
          held: '<path d="M93 81 L104 59" stroke="' + C.line + '" stroke-width="3.4"/><path d="M93 81 L104 59" stroke="#c49a6c" stroke-width="1.8"/>',
          over: star(105, 54.5, 8.5, u),
          fx: sparkle(115, 39, 4.5) + sparkle(91, 42, 3) + sparkle(13, 26, 5) + sparkle(111, 71, 3)
        });
      },
      megaphone: function (u) {
        return grain(u, {
          shout: true,
          arms: [[28, 92, -35], [93, 87, 20]],
          held: '<g transform="translate(5 0) rotate(-12 84 77)">' +
            '<path d="M84 71 L104 61 Q109 76.5 104 92 L84 82 Z" fill="url(#ymMega' + u + ')" stroke="' + C.line + '" stroke-width="1.5"/>' +
            '<path d="M87 73 L102 65.4" stroke="#fde3d8" stroke-width="1.3" opacity=".9"/>' +
            '<ellipse cx="104" cy="76.5" rx="4" ry="15.5" fill="#efb3a3" stroke="' + C.line + '" stroke-width="1.5"/>' +
            '<ellipse cx="104.6" cy="76.5" rx="2.2" ry="11.6" fill="#d4877a" opacity=".55"/>' +
            '<rect x="80" y="73" width="6" height="8" rx="2" fill="#c9705a" stroke="' + C.line + '" stroke-width="1.2"/>' +
            '<path d="M91 82 L89.4 89" stroke="' + C.line + '" stroke-width="3.2"/><path d="M91 82 L89.4 89" stroke="#c9705a" stroke-width="1.6"/></g>',
          fx: '<g stroke="#df9a88" stroke-width="2" fill="none" opacity=".9">' +
            '<path d="M110 49 L115.5 43.5"/><path d="M114 66 L119.5 64"/><path d="M113 86 L118.6 89.6"/></g>'
        });
      },
      basket: function (u) {
        return grain(u, {
          arms: [[33, 89, -20], [93, 82, -25]],
          held: '<ellipse cx="22" cy="86" rx="17" ry="4.5" fill="#b98147" stroke="' + C.line + '" stroke-width="1.5"/>' +
            star(20, 73.5, 6, u) + star(13, 81, 6.5, u) + star(28.5, 79.5, 7, u) +
            '<path d="M5 86 L39 86 L35 107 L9 107 Z" fill="url(#ymBasket' + u + ')" stroke="' + C.line + '" stroke-width="1.5"/>' +
            '<path d="M7.4 93 L36.8 93 M8.6 100 L35.6 100 M15.6 87.4 L16.6 106 M22 87.6 L22 106.4 M28.4 87.4 L27.4 106" fill="none" stroke="#94643a" stroke-width=".9" opacity=".75"/>' +
            '<path d="M5 86 Q22 91 39 86" fill="none" stroke="' + C.line + '" stroke-width="1.5"/>',
          over: star(102, 72, 7.5, u) + star(108, 106, 4.5, u),
          fx: sparkle(113, 60, 4) + sparkle(115, 96, 2.8)
        });
      },
      postman: function (u) {
        return grain(u, {
          arms: [[33, 90, -20], [92, 90, 25]],
          cap: '<path d="M40 48 C40 37.6 49 32.2 60 32.2 C71 32.2 80 37.6 80 48 Z" fill="url(#ymCap' + u + ')" stroke="' + C.line + '" stroke-width="1.5"/>' +
            '<path d="M47 39.6 C50 36.2 54 34.8 58 34.6" fill="none" stroke="#c3ceee" stroke-width="1.2" opacity=".9"/>' +
            '<path d="M37 48 Q60 54.6 83 48 Q83.6 51.4 82 52.2 Q60 58.4 38 52.2 Q36.4 51.4 37 48 Z" fill="#6a72ac" stroke="' + C.line + '" stroke-width="1.3"/>' +
            '<circle cx="60" cy="41.4" r="2.8" fill="url(#ymStar' + u + ')" stroke="' + C.starLine + '" stroke-width="1"/>',
          held: '<g transform="rotate(-10 22 90)">' +
            '<rect x="9" y="80" width="26" height="18" rx="2" fill="url(#ymLetter' + u + ')" stroke="' + C.line + '" stroke-width="1.4"/>' +
            '<path d="M9.8 81.4 L22 90.4 L34.2 81.4 M9.8 97 L18.6 88.4 M34.2 97 L25.4 88.4" fill="none" stroke="' + C.line + '" stroke-width="1" opacity=".8"/>' +
            '<circle cx="22" cy="90.4" r="2.6" fill="#f08a8a" stroke="#c4605e" stroke-width=".8"/></g>' +
            '<path d="M84 56 C95 64 100 77 99 88" fill="none" stroke="' + C.line + '" stroke-width="3.4"/>' +
            '<path d="M84 56 C95 64 100 77 99 88" fill="none" stroke="#a8743f" stroke-width="1.8"/>' +
            '<rect x="90" y="86" width="23" height="18" rx="4" fill="url(#ymBag' + u + ')" stroke="' + C.line + '" stroke-width="1.5"/>' +
            '<path d="M90.4 91 Q101.5 98 112.6 91" fill="none" stroke="' + C.line + '" stroke-width="1.3"/>' +
            '<rect x="99.5" y="93" width="4" height="4" rx="1" fill="url(#ymStar' + u + ')" stroke="' + C.starLine + '" stroke-width=".8"/>'
        });
      },
      roulette: function (u) {
        return '<g filter="url(#ymP' + u + ')">' +
          '<path d="M103 89 L96.5 108 M103 89 L109.5 108 M92.5 108 L113.5 108" fill="none" stroke="#6a5a9a" stroke-width="2.2"/>' +
          wheel(103, 74, 15.5) +
          '<path d="M103 63 L98.6 54.4 L107.4 54.4 Z" fill="#eea79a" stroke="' + C.line + '" stroke-width="1.3"/></g>' +
          grain(u, { shift: -14, arms: [[28, 92, -35], [93, 80, -35]] }) + sparkle(115, 47, 4) + sparkle(88, 50, 2.6);
      }
    };
    function make(look, uid) {
      var u = uid ? String(uid).replace(/[^A-Za-z0-9_-]/g, '') : '';
      var f = LOOKS[look] || LOOKS.base;
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" class="ym-svg" data-look="' + (LOOKS[look] ? look : 'base') +
        '" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">' + defs(u) + f(u) + '</svg>';
    }
    return { make: make, looks: Object.keys(LOOKS) };
  })();

  // ===== 율무 안내 캐릭터 (여섯 페이지 공통, 화면 오른쪽 아래) =====
  // 나비처럼 날갯짓하며 둥실 떠 있고, 스크롤하면 살짝 늦게 따라와요. 페이지를 넘겨도 같은 자리에 날아와요. 크기는 PC 104px(761~1199px 는 80px) · 휴대폰 52px(site.css).
  // 튜토리얼 전: 기본 율무(처음 오셨나요?에서는 요정). HOME 이 아닌 페이지에서 누르면 튜토리얼로 초대해요. HOME 에서는 먼저 말을 걸지 않아요(2026-12-23 DJ, 아래 HOME 바로 가기).
  // 튜토리얼 중(처음 오셨나요?): 화면 가운데 칸마다 한마디(6초 뒤 닫혀요). 별을 다 모으면 축하 + 이번 주 비밀 단어(마일리지 공개 + 단어가 있을 때만). 비밀 단어는 이 완료 말에서만 알려 줘요.
  // 튜토리얼 뒤(seoyul.tutorialDone = 1): 페이지마다 다른 모습. 누르면 그 페이지에서 자주 묻는 질문(2~4개)이 뜨고, 질문을 누르면 한두 문장 답 + 갈 곳이 있으면 '보러 가기'.
  //   질문 · 답은 서율님이 확인한 글(2026-12-18, spoon-bot/.agents/tasks/yulmu-faq/faq-draft.md) 그대로예요. 꺼진 기능 · 없는 칸 · 없는 공지의 질문은 안 보여요.
  // HOME 은 질문 대신 바로 가기(2026-12-19 서율님, 2026-12-23 부터 튜토리얼 전에도): 누르면 말풍선 없이 율무 바로 위에 작은 버튼(스케줄 · 오늘의 MVP · 제작 공방 · 아카이브)만 세로로 떠요.
  //   버튼을 누르면 그 칸으로 가서 잠깐 빛나고 버튼이 닫혀요. 율무를 다시 누르거나 바깥을 눌러도 닫혀요. 안 보이는 칸(예: 제작 공방 비공개)의 버튼은 없어요.
  //   맨 위 작은 '×'(율무 숨기기)가 다른 페이지의 '숨기기'와 같아요.
  // PC(761px 이상): 말 없이 페이지를 열고 2.6초 뒤, 그 뒤 45초마다 한 번 폴짝(페이지마다 최대 세 번). 말풍선이 열려 있으면 건너뛰고, '움직임 줄이기' 설정이면 안 움직여요.
  // 숨기기 → 이 브라우저에 기억(seoyul.yulmu = off)하고 페이지 맨 아래에 '🌱 율무 부르기' 버튼. 누르면 다시 와요(seoyul.yulmu = on).
  //   처음 오셨나요?에서 별을 다 모았고 단어가 있으면 끝 상자(HOME으로 위)에도 '🌱 율무 부르기'가 생겨요. 누르면 율무가 와서 바로 완료 말(단어)을 해요.
  (function yulmuGuide() {
    const KEY = 'seoyul.yulmu';
    const LATER = 'seoyul.yulmuLater';
    const SS = {
      get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
      set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* 기억 못 해도 괜찮아요 */ } }
    };
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const isPC = () => !!(window.matchMedia && matchMedia('(min-width:761px)').matches);
    const LOOK_OF = { home: 'base', notice: 'megaphone', mileage: 'basket', log: 'postman', menu: 'roulette', guide: 'fairy' };
    const isDone = () => LS.get('seoyul.tutorialDone') === '1';
    const lookNow = () => isDone() ? (LOOK_OF[PAGE] || 'base') : (PAGE === 'guide' ? 'fairy' : 'base');
    const byId = (id) => document.getElementById(id);
    const shown = (el) => !!el && el.getClientRects().length > 0;
    // 튜토리얼 비밀 단어: 마일리지 공개 + 단어 글자 + 점수 > 0 일 때만. 아니면 단어 · 점수 이야기 없이 축하만 해요.
    function tutWord() {
      const T = DATA.tutorial;
      const w = PF0.mileage === true && T && typeof T.word === 'string' ? T.word.trim() : '';
      return w && Number(T.points) > 0 ? w : '';
    }
    // 단어 끝에 받침이 있으면 『단어』이에요 · !튜토리얼 단어 이라고, 없으면 예요 · 라고
    const jong = (w) => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
    const wordHtml = (w) => `『<b class="ym-word">${esc(w)}</b>』${jong(w) ? '이에요' : '예요'}`;
    const cmdHtml = (w) => `<b class="ym-cmd">!튜토리얼 ${esc(w)}</b> ${jong(w) ? '이라고' : '라고'}`;
    const ptsOf = () => esc(Number(DATA.tutorial.points).toLocaleString() + 'pt');
    const cmd = (c) => `<b class="ym-cmd">${c}</b>`;
    const INVITE = { lines: ['안녕하세요, 율무예요.', '튜토리얼로 넘어가볼까요?'], acts: ['start', 'later', 'hide'] };
    const STOP_LINES = {
      about: '편하게 들으면 돼요. 의무감은 내려놓아요 📻',
      rules: '함께하는 약속이에요. 한 번만 읽어 주세요 🤍',
      checkin: '채팅에 !체크인 한 줄이면 마일리지가 쌓이기 시작해요 ✅',
      tiers: '점수가 모이면 티어가 올라가요. 집계 기준도 여기서 봐요',
      more: '구독하면 율무가 돼요 💜'
    };
    let curStop = '';
    const heroLine = () => tutWord() ? '별을 전부 모으면 작은 선물이 있어요 ✨' : '별을 전부 모아 볼까요? ✨';
    function completionHtml() {
      const w = tutWord();
      if (!w) return '<p class="ym-t">별을 모두 모았어요! 튜토리얼 완료예요 🌱</p>';
      return `<p class="ym-t">별을 모두 모았어요! 이번 주 비밀 단어는 ${wordHtml(w)}.<br>방송 채팅에 ${cmdHtml(w)} 치면 마일리지 ${ptsOf()}를 받아요 🌱`
        + '<span class="ym-note">체크인한 분만, 한 번만 받을 수 있어요.</span></p>';
    }

    // ----- 튜토리얼 뒤: 페이지마다 자주 묻는 질문 -----
    // q 질문 · a 답(HTML: 고정 글 + esc 한 데이터) · show 보일 때 · to 보러 가기로 갈 칸(open 이면 그 칸을 펼쳐요) · act 창 열기(rules 집계 기준 · plans 구독 플랜) · focus 커서 둘 칸
    // 공지사항: 서율님 공지는 율무가 요약하지 않아요. 제목에 낱말이 든 공지를 찾아 그 제목을 읽고, 보러 가기로 그 공지만 펼쳐요(없으면 질문이 안 보여요).
    const MI = DATA.mileage || null;
    const RULES = (MI && MI.rules && typeof MI.rules === 'object' && MI.rules.enabled !== false) ? MI.rules : null;
    const NOTICE_BOXES = ['noticeRules', 'noticeBenefit'];
    function notice(key) {
      for (const id of NOTICE_BOXES) {
        const box = byId(id);
        if (!box) continue;
        for (const g of box.querySelectorAll('.gitem')) {
          const t = g.querySelector('.gtitle');
          if (t && t.textContent.includes(key)) return { el: g, title: t.textContent.trim() };
        }
      }
      return null;
    }
    // 율무가 공지를 펼칠 때만: 펼쳐져 있던 다른 공지를 먼저 접어요(방문자가 직접 누를 때는 gWire 그대로 따로따로 열고 닫혀요)
    function openNotice(el) {
      NOTICE_BOXES.forEach(id => { const box = byId(id); if (box) box.querySelectorAll('.gitem.open').forEach(g => { if (g !== el) g.classList.remove('open'); }); });
      el.classList.add('open');
      return el;
    }
    // 시즌 답은 봇이 보낸 규칙(시즌 달 수 · 무엇이 0이 되는지)으로 만들어요. 상점 잔액은 상점이 열렸을 때만 말해요.
    function seasonLine() {
      const step = Math.max(1, Math.round(Number(RULES.seasonMonths)) || 2);
      const sr = (RULES.seasonReset && typeof RULES.seasonReset === 'object') ? RULES.seasonReset : {};
      const names = [['points', '시즌 점수'], ['tier', '티어']].concat(SHOP0 ? [['balance', '상점 잔액']] : [], [['streak', '연속 출석 일수']]);
      const eun = (arr) => arr.slice(0, -1).concat([arr[arr.length - 1] + (jong(arr[arr.length - 1]) ? '은' : '는')]).join(' · ');
      const zero = names.filter(([k]) => sr[k] === true).map(([, n]) => n);
      const keep = names.filter(([k]) => sr[k] === false).map(([, n]) => n);
      let s = `시즌은 ${step}달마다 바뀌어요.`;
      if (zero.length && keep.length) s += ` 바뀌면 ${eun(zero)} 0에서 다시 시작하고, ${eun(keep)} 이어져요.`;
      else if (zero.length) s += ` 바뀌면 ${eun(zero)} 0에서 다시 시작해요.`;
      else if (keep.length) s += ` 바뀌어도 ${eun(keep)} 이어져요.`;
      return esc(s);
    }
    const always = () => true;
    const rulesShown = () => !!RULES && shown(byId('miRulesOpen'));
    const noticeQ = (key, q, a) => ({ q, a: () => a(esc(notice(key).title)), show: () => !!notice(key), to: () => { const n = notice(key); return n && n.el; }, open: 'notice' });
    // HOME 은 FAQ 대신 바로 가기(JUMPS, 아래 showJump)
    const FAQ = {
      notice: [
        noticeQ('캡처', '캡처해도 돼요?', (t) => `캡처와 사진 기준은 「${t}」에 있어요. 보러 가기를 누르면 펼쳐 드릴게요.`),
        noticeQ('손그림', '손그림 프로필은 어떻게 받아요?', (t) => `조건과 지급 제한은 「${t}」에 있어요. 보러 가기를 누르면 펼쳐 드릴게요.`),
        noticeQ('박제', '박제는 몇 스푼부터예요?', (t) => `박제와 연장권 기준은 「${t}」에 모여 있어요. 보러 가기를 누르면 펼쳐 드릴게요.`),
        noticeQ('채팅', '채팅은 어떻게 하면 좋아요?', (t) => `채팅할 때 서율의 부탁은 「${t}」에 있어요. 보러 가기를 누르면 펼쳐 드릴게요.`)
      ],
      mileage: [
        { q: '마일리지는 어떻게 쌓여요?', a: `방송 채팅에 ${cmd('!체크인')} 한 뒤부터 쌓여요. 무엇으로 몇 점인지는 집계 기준 창에 있어요.`, show: rulesShown, act: 'rules' },
        { q: '내 점수는 어디서 봐요?', a: `닉네임으로 찾으면 시즌 점수와 다음 단계까지 남은 점수가 나와요. 방송 중에는 채팅 ${cmd('!내정보')} 로도 볼 수 있어요 ⭐`, show: () => shown(byId('miSearch')), to: () => byId('miSearch'), focus: 'miSearchInput' },
        { q: '상점은 언제 열려요?', a: '마일리지 상점은 1월에 공개될 예정이에요. 모은 마일리지로 바꿀 수 있는 것들이 열려요.', show: () => !SHOP0 && shown(byId('shop')), to: () => byId('shop') },
        { q: '상점은 어떻게 써요?', a: `바꾸기는 방송 채팅 ${cmd('!상점 항목')} 으로 해요. 하루 한 번 바꿀 수 있고, 써도 시즌 점수와 티어는 줄지 않아요.`, show: () => SHOP0 && shown(byId('shop')), to: () => byId('shop') },
        { q: '시즌이 바뀌면 점수는 어떻게 돼요?', a: seasonLine, show: rulesShown, act: 'rules' }
      ],
      log: [
        { q: '서율로그는 어떻게 받아요?', a: '메일리(Maily)에서 메일 주소를 적어 두면 한 달에 한 번 메일로 와요. 받아 보는 곳은 여기예요 🪶', show: always, to: () => byId('logLink') },
        { q: '개인정보는 뭘 적어요?', a: '메일 주소와 정해 주신 닉네임만 받아요. 그 밖의 개인정보는 받지 않아요.', show: always, to: () => byId('logMailyNote') },
        { q: '지난 호도 볼 수 있어요?', a: '지난 호 목록을 누르면 메일리에서 열려요.', show: () => shown(byId('issues')), to: () => byId('issues') }
      ],
      menu: [
        { q: '룰렛에 뭐가 나와요?', a: `룰렛 메뉴판에 나오는 항목이 모두 있어요. 방송 채팅 ${cmd('!룰렛메뉴')} 로도 이 주소를 받을 수 있어요 🎰`, show: () => PF0.menuBoard === true && shown(byId('gRoulette')), to: () => byId('gRoulette'), open: 'item' },
        { q: '실드는 뭐예요?', a: `리액션을 막는 방패예요. 채팅에 ${cmd('!실드')} 를 치면 지금 개수를 볼 수 있어요.`, show: always, to: () => byId('rx') },
        { q: '킵은 어떻게 써요?', a: `룰렛에서 당첨된 건 킵에 보관돼요. 채팅에 ${cmd('!킵')} 으로 번호를 보고 ${cmd('!킵사용 번호')} 로 써요.`, show: always, to: () => byId('words') },
        { q: '연장권은 어떻게 받아요?', a: `깃발(그날 목표 스푼)을 마지막에 채운 분이 1장, 한 방송에 3,000스푼 이상 보낸 분이 2장 받아요. 쓸 때는 채팅에 ${cmd('!연장 개수')} 를 쳐요.`, show: always, to: () => byId('words') }
      ],
      guide: [
        { q: '이번 주 비밀 단어가 뭐예요?', a: () => { const w = tutWord(); return `이번 주 비밀 단어는 ${wordHtml(w)}. 방송 채팅에 ${cmdHtml(w)} 치면 마일리지 ${ptsOf()}를 받아요 🌱`; }, show: () => !!tutWord() },
        { q: '누구나 받을 수 있어요?', a: '체크인한 분만, 한 사람 한 번만 받을 수 있어요. 단어는 매주 월요일에 바뀌어요.', show: () => !!tutWord(), to: () => byId('checkin') },
        { q: '구독하면 뭐가 달라요?', a: '정규 방송과는 다른 분위기의 구독 방송이 열려요. 플랜마다 혜택은 구독 플랜 창에 있어요 💜', show: () => !!document.querySelector('.js-plans-open'), act: 'plans' },
        { q: '약속을 다시 보고 싶어요', a: '함께하는 약속은 이 페이지의 약속 칸과 공지사항에 있어요 🤍', show: always, to: () => byId('rules') }
      ]
    };
    let faqNow = [];
    const faqList = () => (FAQ[PAGE] || []).filter(f => { try { return f.show(); } catch (e) { return false; } }).slice(0, 4);
    const hasGo = (f) => !!f.act || (!!f.to && shown(f.to()));

    const ACTS = {
      start: '<a class="pl" href="guide.html" data-a="start" data-track="yulmu-start">좋아요</a>',
      later: '<button type="button" data-a="later" data-track="yulmu-later">다음에</button>',
      go: '<button type="button" class="pl" data-a="go" data-track="yulmu-go">보러 가기</button>',
      back: '<button type="button" data-a="back" data-track="yulmu-faq-back">다른 질문</button>',
      hide: '<button type="button" class="ghost" data-a="hide" data-track="yulmu-hide">숨기기</button>'
    };
    const actsHtml = (acts) => `<div class="ym-acts">${acts.map(a => ACTS[a]).join('')}</div>`;
    const linesHtml = (lines) => `<p class="ym-t">${lines.map(esc).join('<br>')}</p>`;

    let wrap = null, fly = null, btn = null, bub = null, hideT = 0, faqCur = null, donePending = false, doneShown = false;
    function close() {
      clearTimeout(hideT);
      doneShown = false;
      if (!wrap) return;
      wrap.classList.remove('open', 'ym-chips');
      btn.setAttribute('aria-expanded', 'false');
    }
    // auto = 저절로 뜬 말(6초 뒤 닫혀요). 누르거나 축하 말은 닫을 때까지 있어요.
    function sayHtml(html, auto) {
      if (!wrap) return;
      clearTimeout(hideT);
      doneShown = false;
      bub.innerHTML = html;
      wrap.classList.remove('ym-chips');
      wrap.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      if (auto) hideT = setTimeout(close, 6000);
    }
    const say = (msg, auto) => sayHtml(linesHtml(msg.lines) + actsHtml(msg.acts), auto);
    function showFaq() {
      faqNow = faqList();
      faqCur = null;
      if (!faqNow.length) return say({ lines: [INVITE.lines[0]], acts: ['hide'] });
      sayHtml('<p class="ym-t">무엇이 궁금해요?</p><div class="ym-qs">'
        + faqNow.map((f, i) => `<button type="button" data-a="q" data-i="${i}" data-track="yulmu-faq-${PAGE}-${i + 1}">${esc(f.q)}</button>`).join('')
        + '</div>' + actsHtml(['hide']));
    }
    // ----- HOME 바로 가기(튜토리얼 뒤): [칸 id, 버튼 글]. 칸이 안 보이면(제작 공방 비공개 등) 버튼도 없어요. 말풍선 모양 없이 버튼만(.ym-chips) -----
    const JUMPS = [['schedule', '스케줄'], ['mvp', '오늘의 MVP'], ['workshop', '제작 공방'], ['archive', '아카이브']];
    function showJump() {
      const list = JUMPS.filter(([id]) => (id !== 'workshop' || PF0.workshop === true) && shown(byId(id)));
      if (!list.length) return say({ lines: [INVITE.lines[0]], acts: ['hide'] });
      sayHtml('<div class="ym-chip"><button type="button" class="ym-x" data-a="hide" data-track="yulmu-hide" aria-label="율무 숨기기" title="율무 숨기기">×</button>'
        + list.map(([id, t]) => `<button type="button" data-a="jump" data-to="${id}" data-track="yulmu-jump-${id}">${t}</button>`).join('')
        + '</div>');
      wrap.classList.add('ym-chips');
    }
    function showAnswer(i) {
      const f = faqNow[i];
      if (!f) return showFaq();
      faqCur = f;
      sayHtml(`<p class="ym-q">${esc(f.q)}</p><p class="ym-t">${typeof f.a === 'function' ? f.a() : f.a}</p>` + actsHtml((hasGo(f) ? ['go'] : []).concat(['back', 'hide'])));
    }
    function tap() {
      if (PAGE === 'guide' && !isDone()) return say({ lines: [STOP_LINES[curStop] || heroLine()], acts: ['hide'] });
      if (PAGE === 'home') return showJump(); // HOME 은 튜토리얼 전이어도 바로 가기(2026-12-23 DJ)
      if (!isDone()) return say(INVITE);
      donePending = false;
      showFaq();
    }
    function hop() {
      if (RM || !fly) return;
      fly.classList.remove('ym-in', 'ym-hi'); void fly.offsetWidth; fly.classList.add('ym-hi');
    }
    // 보러 가기: 그 칸으로 스크롤하고 잠깐 빛나게. 키가 큰 칸(펼친 공지 등)은 제목이 메뉴 바로 아래에 오게 해요.
    function goTo() {
      const f = faqCur;
      close();
      if (!f) return;
      // 이 누름이 끝난 다음 차례에 창을 열어요(바깥 누름 닫기와 겹치지 않게)
      if (f.act) { setTimeout(() => { const o = f.act === 'rules' ? byId('miRulesOpen') : document.querySelector('.js-plans-open'); if (o) o.click(); }, 0); return; }
      const el = f.to && f.to();
      if (!shown(el)) return;
      if (f.open === 'notice') openNotice(el); else if (f.open) el.classList.add('open');
      spot(el);
      const fo = f.focus && byId(f.focus);
      if (fo) setTimeout(() => fo.focus({ preventScroll: true }), RM ? 0 : 500);
    }
    // HOME 바로 가기 버튼: 그 칸으로 가서 잠깐 빛나게
    function jump(id) {
      close();
      const el = byId(id);
      if (shown(el)) spot(el);
    }
    function spot(el) {
      const r = el.getBoundingClientRect();
      const navH = (() => { const n = byId('nav'); return n ? n.getBoundingClientRect().bottom : 0; })();
      if (r.height > innerHeight * 0.6) scrollTo({ top: r.top + scrollY - navH - 16, behavior: RM ? 'auto' : 'smooth' });
      else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
      el.classList.remove('ym-spot'); void el.offsetWidth; el.classList.add('ym-spot');
      setTimeout(() => el.classList.remove('ym-spot'), 1600);
    }

    // ----- 처음 오셨나요? 완료 말(비밀 단어) -----
    // 휴대폰에서는 말풍선이 별 막대(#exploreBar)나 끝 상자(#exploreEnd)를 가리지 않게 해요.
    //   별 막대를 가리면(페이지 맨 위) 조금 내려서 별 막대가 위에 붙을 때 말해요. 끝 상자를 가리면 끝 상자가 말풍선 위에 오도록 페이지를 올려요.
    //   PC 에서는 말풍선이 끝 상자와 가로로 겹칠 때(좁은 PC, 1199px 이하)만 끝 상자 쪽을 똑같이 해요. 넓은 PC 는 그대로예요.
    const hit = (a, b) => !!a && !!b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const rectOf = (el) => shown(el) ? el.getBoundingClientRect() : null;
    // 말풍선 자리는 움직임(스크롤 따라오기 · 폴짝 · 나타나기)을 빼고 재요
    function bubRect() {
      const cs = getComputedStyle(wrap), de = document.documentElement;
      const top = de.clientHeight - parseFloat(cs.bottom) - wrap.offsetHeight + bub.offsetTop;
      const left = de.clientWidth - parseFloat(cs.right) - wrap.offsetWidth + bub.offsetLeft;
      return { top, left, bottom: top + bub.offsetHeight, right: left + bub.offsetWidth };
    }
    function sayDone() {
      if (!wrap) return;
      donePending = false;
      sayHtml(completionHtml() + actsHtml(['hide']));
      doneShown = true;
      if (PAGE !== 'guide') return;
      const pc = isPC();
      const de = document.documentElement;
      const br = bubRect();
      if (!pc && hit(br, rectOf(byId('exploreBar')))) { close(); donePending = true; return; }
      const end = byId('exploreEnd'), er = rectOf(end);
      if (!er) return;
      if (pc && !(br.left < er.right && br.right > er.left)) return;
      // 맨 아래까지 내려도 끝 상자가 말풍선 위에 오도록 끝 상자 아래 여백을 늘려요(말풍선 위 12px 띄움)
      const below = de.scrollHeight - (er.bottom + scrollY);
      const want = Math.ceil(de.clientHeight - br.top + 12);
      if (below < want) end.style.marginBottom = (parseFloat(getComputedStyle(end).marginBottom) + want - below) + 'px';
      // 지금 끝 상자를 가리고 있으면 끝 상자가 말풍선 위로 오게 페이지를 올려요
      if (hit(br, er)) scrollBy({ top: Math.ceil(er.bottom - br.top + 12), behavior: RM ? 'auto' : 'smooth' });
    }
    // 휴대폰: 완료 말이 떠 있는 채로 맨 위로 올라가 별 막대를 가리게 되면 잠깐 접고, 다시 내려가면 또 말해요
    if (PAGE === 'guide') {
      let raf = 0;
      addEventListener('scroll', () => {
        if (raf || !wrap || isPC() || !(donePending || doneShown)) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          if (!wrap) return;
          const open = wrap.classList.contains('open');
          if (donePending && !open) sayDone();
          else if (doneShown && open && hit(bubRect(), rectOf(byId('exploreBar')))) { close(); donePending = true; }
        });
      }, { passive: true });
    }

    function build() {
      const look = lookNow();
      wrap = document.createElement('div');
      wrap.className = 'ym'; wrap.id = 'yulmu'; wrap.dataset.look = look;
      wrap.innerHTML = `<div class="ym-fly${RM ? '' : ' ym-in'}"><button type="button" class="ym-btn" aria-label="율무 안내" aria-expanded="false" aria-controls="yulmuBub" data-track="yulmu-tap"><span class="ym-fig">${YULMU.make(look, 'w')}</span></button></div>`
        + '<div class="ym-bub" id="yulmuBub" role="status" aria-live="polite"></div>';
      fly = wrap.querySelector('.ym-fly'); btn = wrap.querySelector('.ym-btn'); bub = wrap.querySelector('.ym-bub');
      btn.addEventListener('click', () => { if (wrap.classList.contains('open')) close(); else tap(); });
      bub.addEventListener('click', (e) => {
        const a = e.target.closest('[data-a]');
        if (!a) return;
        const act = a.dataset.a;
        if (act === 'later') { SS.set(LATER, '1'); close(); } else if (act === 'hide') hide(); else if (act === 'go') goTo();
        else if (act === 'q') showAnswer(Number(a.dataset.i)); else if (act === 'back') showFaq(); else if (act === 'jump') jump(a.dataset.to);
        // start 는 그냥 링크(guide.html)라 따로 할 일이 없어요
      });
      document.body.appendChild(wrap);
    }
    function comeBack() {
      LS.set(KEY, 'on');
      document.querySelectorAll('.ym-call-row, .ym-end-call').forEach(r => r.remove());
      build();
    }
    function callRow() {
      const foot = document.querySelector('footer');
      if (!foot || foot.querySelector('.ym-call')) return;
      const row = document.createElement('div');
      row.className = 'ym-call-row';
      row.innerHTML = '<button type="button" class="ym-call" data-track="yulmu-call">🌱 율무 부르기</button>';
      row.firstChild.addEventListener('click', () => {
        comeBack();
        // 이 누름이 바깥 누름으로 잡혀 말풍선이 바로 닫히지 않게 다음 차례에 말해요
        setTimeout(() => { hop(); say({ lines: ['다시 왔어요!'], acts: ['hide'] }); btn.focus({ preventScroll: true }); }, 0);
      });
      foot.appendChild(row);
    }
    // 끝 상자의 '율무 부르기': 율무를 숨겨 둔 분도 비밀 단어를 받을 수 있게(별을 다 모았고 단어가 있을 때만)
    function endCall() {
      const msg = document.querySelector('#exploreEnd .done-msg');
      if (PAGE !== 'guide' || !msg || wrap || !isDone() || !tutWord() || msg.querySelector('.ym-end-call')) return;
      const row = document.createElement('div');
      row.className = 'ym-end-call';
      row.innerHTML = '<button type="button" class="ym-call" data-track="yulmu-end-call">🌱 율무 부르기</button>';
      row.firstChild.addEventListener('click', () => {
        comeBack();
        setTimeout(() => { hop(); sayDone(); btn.focus({ preventScroll: true }); }, 0);
      });
      msg.appendChild(row);
    }
    function hide() {
      LS.set(KEY, 'off');
      close();
      donePending = false;
      if (wrap) { wrap.remove(); wrap = fly = btn = bub = null; }
      callRow();
      endCall();
    }

    if (LS.get(KEY) === 'off') { callRow(); endCall(); } else build();
    // 말풍선 닫기: Esc · 율무 바깥을 누르면(말풍선 안 버튼이 글을 바꿔도 바깥으로 치지 않아요)
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && wrap && wrap.classList.contains('open')) close(); });
    document.addEventListener('click', (e) => { if (wrap && wrap.classList.contains('open') && !e.composedPath().includes(wrap)) close(); });
    // 스크롤을 따라 살짝 늦게(최대 10px) 따라오다 제자리로
    if (!RM) {
      let off = 0, lastY = scrollY, raf = 0;
      const tick = () => {
        off *= 0.86;
        const done = Math.abs(off) <= 0.1;
        if (wrap) wrap.style.transform = done ? '' : `translateY(${off.toFixed(2)}px)`;
        raf = done ? 0 : requestAnimationFrame(tick);
      };
      addEventListener('scroll', () => {
        const y = scrollY, d = y - lastY; lastY = y;
        off = Math.max(-10, Math.min(10, off + d * 0.25));
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
      // PC 눈길: 2.6초 뒤 한 번, 그 뒤 45초마다(최대 세 번). 말풍선이 열려 있거나 휴대폰 너비면 그 차례는 건너뛰어요.
      let cues = 0;
      const cue = () => {
        cues++;
        if (isPC() && wrap && !wrap.classList.contains('open')) hop();
        if (cues < 3) setTimeout(cue, 45000);
      };
      setTimeout(cue, 2600);
    }

    // 업데이트 소식 창이 떠 있으면 저절로 뜨는 말은 창을 닫은 뒤에 시작해요(창 위에 겹치지 않게)
    const afterUpdates = (fn) => { if (UPD_OPEN) document.addEventListener('seoyul:updates-closed', fn, { once: true }); else fn(); };
    // HOME 에서 먼저 거는 튜토리얼 초대 말은 없어요(2026-12-23 DJ: 누구에게나, 카드와 상관없이). 튜토리얼은 위 메뉴의 처음 오셨나요?에서
    if (PAGE === 'guide') {
      // 별을 다 모으면(이 페이지에서 막 끝났을 때) 축하 + 단어. 율무를 숨겨 두었으면 끝 상자에 '율무 부르기'
      document.addEventListener('seoyul:tutorial-done', () => { if (wrap) { hop(); sayDone(); } else endCall(); });
      const stops = [...document.querySelectorAll('main [data-stop]')];
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((es) => es.forEach(e => {
          if (!e.isIntersecting || isDone() || e.target.id === curStop || UPD_OPEN) return;
          curStop = e.target.id;
          if (STOP_LINES[curStop]) say({ lines: [STOP_LINES[curStop]], acts: ['hide'] }, true);
        }), { rootMargin: '-40% 0px -40% 0px', threshold: 0 });
        stops.forEach(s => io.observe(s));
      }
      afterUpdates(() => setTimeout(() => {
        if (!wrap || wrap.classList.contains('open')) return;
        if (isDone()) sayDone();
        else if (!curStop) say({ lines: [heroLine()], acts: ['hide'] }, true);
      }, 1200));
    }
  })();

  // ===== 주소의 #칸으로 다시 맞추기 =====
  // 달력 · 카드는 이 파일이 그려서, 그리기 전에 브라우저가 먼저 #칸으로 옮기면 칸보다 위에 멈출 때가 있어요.
  // 다 그린 뒤 한 번, 페이지가 다 열린 뒤(그 사이 화면을 움직이지 않았으면) 한 번 더 맞춰요.
  (function landOnHash() {
    let el = null;
    try {
      const h = location.hash.length > 1 ? decodeURIComponent(location.hash.slice(1)) : '';
      el = h ? document.getElementById((PAGE === 'menu' && MENU_ANCHORS[h]) || h) : null;
    } catch (e) { el = null; }
    if (!el) return;
    el.scrollIntoView({ behavior: 'instant', block: 'start' });
    // 그 사이 방문자가 직접 움직였는지는 스크롤 위치가 아니라 손 · 휠 · 키 입력으로 봐요(사진 · 글꼴이 늦게 와서 위치가 밀려도 다시 맞출 수 있게)
    let moved = false;
    const mark = () => { moved = true; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => addEventListener(t, mark, { once: true, passive: true }));
    // 휴대폰에서는 다 열린 직후에 브라우저가 한 번 더 위치를 옮길 때가 있어서, 조금 뒤(0.6초)에도 한 번 더 맞춰요
    const again = () => { if (!moved) el.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    addEventListener('load', () => { again(); setTimeout(again, 600); }, { once: true });
  })();


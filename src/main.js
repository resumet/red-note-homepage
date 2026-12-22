import './style.css';
import { CONTACT_URL, services, plan, kpi, packages, faq, applySteps, cases, wallCaptions } from './data.js';

/*
 * 성능 원칙
 *  - 외부 애니메이션 라이브러리 없음 (GSAP 제거). 모든 모션은 CSS transition/animation (GPU 합성: transform·opacity만)
 *  - JS는 IntersectionObserver로 클래스(.in)만 붙이고, 스크롤 핸들러는 rAF 1회로 묶음
 *  - 영상 없음: WebP 이미지 + loading="lazy"
 */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = (name, cls = '') => `<img ${cls ? `class="${cls}" ` : ''}src="img/${name}.webp" alt="" width="480" height="854" loading="lazy" decoding="async" />`;

/* ───────── 아래 섹션 콘텐츠 렌더 ───────── */
function render() {
  $('#svc').innerHTML = services.map((s, i) => `
    <article class="svc__card reveal-card" style="--i:${i % 3}">
      <span class="svc__no">0${i + 1}</span><span class="svc__tag">${s[0]}</span>
      <h3>${s[1]}</h3><p>${s[2]}</p>
    </article>`).join('');

  $('#plan').innerHTML = plan.map((p, i) => `
    <div class="prow"><b>${p[0]}<small>${p[1]}</small></b>
      <div class="ptrack"><div class="pfill ${p[4] ? 'pfill--l' : ''}" style="--i:${i};left:${(p[2] / 12) * 100}%;width:${((p[3] - p[2]) / 12) * 100}%"><span>${p[3] - p[2]}주</span></div></div>
    </div>`).join('') +
    `<div class="weeks"><span></span><div><span>시작</span><span>4주</span><span>8주</span><span>12주</span></div></div>`;

  $('#kpi').innerHTML = kpi.map((k, i) => `<div class="reveal-card" style="--i:${i}"><i>KPI ${i + 1}</i><b>${k[0]}</b><p>${k[1]}</p></div>`).join('');

  $('#pk').innerHTML = packages.map((p, i) => `
    <article class="pkg ${p.on ? 'pkg--on' : ''} reveal-card" style="--i:${i}">
      ${p.on ? '<span class="pkg__tag">추천 구성</span>' : ''}
      <p class="pkg__en">${p.en}</p><h3>${p.n}</h3><p class="pkg__who">${p.who}</p>
      <div class="pkg__num"><strong>인플루언서 <b class="count" data-to="${p.ppl}">0</b>명</strong><span>매장 방문 총 ${p.ppl}회 · 영상 총 ${p.ppl}건</span></div>
      <dl>${p.rows.map((r) => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
      <a href="#apply" class="btn ${p.on ? 'btn--white' : 'btn--line'} btn--block"><span>상담 신청</span><i>→</i></a>
    </article>`).join('');

  $('#qa').innerHTML = faq.map((q) => `
    <details class="qa reveal"><summary>${q[0]}<i></i></summary><div class="qa__a"><p>${q[1]}</p></div></details>`).join('');

  $('#apsteps').innerHTML = applySteps.map((s, i) => `
    <li class="reveal-card ${i === applySteps.length - 1 ? 'last' : ''}" style="--i:${i}"><span>${i + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('');

  const pair = (a) => `<p class="cn">${a[0]}</p><p class="kr">${a[1]}</p>`;
  $('#cases').innerHTML = cases.map((k) => `
    <article class="case reveal-card">
      <div class="case__phone">
        <div class="phone">
          <div class="phone__notch"></div>
          ${img(k.vid, 'phone__img')}
          <div class="phone__ui">
            <div class="phone__top"><span>关注</span><b>发现</b><span>附近</span></div>
            <div class="phone__side"><span>♡<small>${k.st[0][0]}</small></span><span>☆<small>${k.st[1][0]}</small></span><span>💬<small>${k.st[2][0]}</small></span></div>
            <div class="phone__cap"><b>${k.who}</b><p>${k.t[0]}</p></div>
          </div>
          <div class="phone__float" aria-hidden="true"><i>❤</i><i>❤</i><i>⭐</i><i>❤</i><i>❤</i></div>
        </div>
        <div class="stats">${k.st.map((s) => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>
      </div>
      <div class="case__body">
        <p class="ct">제목</p><div class="ttl">${pair(k.t)}</div>
        <p class="ct">본문</p>${pair(k.b)}<p class="tags">${k.tags}</p>
        <p class="ct">댓글 <span class="ct__live"><i></i>실시간 반응</span></p>
        <div class="cmts">${k.c.map((c, i) => `
          <div class="cmt ${c[5] ? 'cmt--rep' : ''}" style="--i:${i}"><u style="background:${c[0]}"></u>
            <div><small>${c[3]}</small><p class="cn">${c[1]}</p><p class="kr">${c[2]}</p></div>
            ${c[4] ? `<span class="chip">${c[4]}</span>` : '<span></span>'}
          </div>`).join('')}
        </div>
      </div>
    </article>`).join('');

  // 이미지 월 (샤오홍슈 피드처럼 흐르는 배경) — CSS 애니메이션만 사용
  const vids = ['v-1', 'v-2', 'v-3', 'v-4', 'v-5', 'v-6', 'v-7', 'v-8', 'v-9', 'v-10'];
  const cols = innerWidth < 700 ? 3 : 5;
  const per = 4;
  let k = 0;
  const html = [];
  for (let c = 0; c < cols; c++) {
    const items = [];
    for (let r = 0; r < per; r++) {
      const v = vids[(c * 3 + r * 7) % vids.length];
      const cap = wallCaptions[k++ % wallCaptions.length];
      const likes = ((((c + 1) * 37 + r * 53) % 90) / 10 + 0.8).toFixed(1);
      items.push(`<figure class="wcard">${img(v)}<figcaption>${cap}<span>♡ ${likes}万</span></figcaption></figure>`);
    }
    html.push(`<div class="vwall__col ${c % 2 ? 'down' : 'up'}" style="--d:${40 + c * 6}s"><div class="vwall__inner">${items.join('')}${items.join('')}</div></div>`);
  }
  $('#vwall').innerHTML = html.join('');

  if (CONTACT_URL && CONTACT_URL !== '#apply') {
    const btn = $('#contactBtn');
    btn.href = CONTACT_URL;
    btn.target = '_blank';
    btn.rel = 'noopener';
  }
}

/* ───────── 단어 분할 (헤딩 리빌용) ───────── */
function splitWords(el) {
  let n = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((t) => {
      if (t.nodeType === 3) {
        const frag = document.createDocumentFragment();
        t.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.append(' '); return; }
          const o = document.createElement('span'); o.className = 'w';
          const i = document.createElement('span'); i.className = 'wi'; i.textContent = w; i.style.setProperty('--i', n++);
          o.append(i); frag.append(o);
        });
        t.replaceWith(frag);
      } else if (t.nodeType === 1) walk(t);
    });
  };
  walk(el);
}

/* ───────── 숫자 카운터 ───────── */
function countUp(el) {
  const to = +el.dataset.to;
  const fmt = (v) => (el.dataset.comma ? Math.round(v).toLocaleString('ko-KR') : Math.round(v));
  if (reduce) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const dur = 900;
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ───────── 스크롤 리빌: 화면에 들어오면 .in 추가 (한 번만) ───────── */
function reveals() {
  $$('.words').forEach(splitWords);
  splitWords($('#scrub'));
  const targets = $$('.reveal, .reveal-card, .words, #bars, #plan, .case, .big, .scrub, .fig');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('in'));
    $$('.count').forEach(countUp);
    return;
  }
  document.documentElement.classList.add('js-reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('.count', e.target).forEach(countUp);
      if (e.target.classList.contains('count')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  targets.forEach((t) => io.observe(t));
  // 카운터가 리빌 대상 밖에 있는 경우
  $$('.count').forEach((c) => { if (!c.closest('.reveal, .reveal-card, #bars, .big, .fig')) io.observe(c); });
}

/* ───────── 스크롤 연동 (rAF 하나로 처리) ───────── */
function scrollFx() {
  const nav = $('#nav');
  const prog = $('#progress');
  const hero = $('#hero');
  const heroInner = $('.hero__inner');
  const journey = $('#journey');
  const rail = $('#rail');
  const desktop = matchMedia('(min-width: 901px)');
  let lastY = scrollY;
  let ticking = false;
  let railDist = 0;

  const measure = () => {
    if (desktop.matches && !reduce) {
      railDist = Math.max(0, rail.scrollWidth - innerWidth + 80);
      journey.style.height = `${innerHeight + railDist}px`;
      journey.classList.add('is-sticky');
    } else {
      journey.style.height = '';
      journey.classList.remove('is-sticky');
      rail.style.transform = '';
    }
  };

  const update = () => {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('nav--solid', y > 60);
    nav.classList.toggle('nav--hide', y > lastY && y > 600 && !document.body.classList.contains('menu-open'));
    lastY = y;

    // 히어로 이탈 패럴랙스 (화면 안일 때만)
    if (!reduce && y < hero.offsetHeight) {
      const p = y / hero.offsetHeight;
      heroInner.style.transform = `translate3d(0, ${-p * 120}px, 0)`;
      heroInner.style.opacity = String(1 - p * 1.2);
    }

    // 구매 여정 가로 스크롤 (데스크톱)
    if (railDist) {
      const top = journey.offsetTop;
      const p = Math.min(1, Math.max(0, (y - top) / railDist));
      rail.style.transform = `translate3d(${-p * railDist}px, 0, 0)`;
    }
  };

  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); update(); }, { passive: true });
  document.fonts?.ready.then(() => { measure(); update(); });
  measure();
  update();
}

/* ───────── 내비 · 모바일 메뉴 · 활성 링크 ───────── */
function nav() {
  const burger = $('#burger');
  const close = () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#mmenu a').forEach((a) => a.addEventListener('click', close));

  const links = $$('.nav__links a');
  const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const a = map.get(e.target.id);
      if (a) links.forEach((l) => l.classList.toggle('on', l === a));
    });
  }, { rootMargin: '-50% 0px -50% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* ───────── 히어로 클릭 하트 (DOM 몇 개, CSS 애니메이션) ───────── */
function heartBurst() {
  if (reduce) return;
  $('#hero').addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    for (let i = 0; i < 8; i++) {
      const h = document.createElement('i');
      h.className = 'burst';
      h.textContent = '♥';
      h.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${(Math.random() - 0.5) * 160}px;--dy:${-60 - Math.random() * 140}px`;
      document.body.append(h);
      h.addEventListener('animationend', () => h.remove(), { once: true });
    }
  });
}

/* ───────── 실행 ───────── */
// 첫 화면(히어로)은 정적 HTML + CSS라 JS 없이 바로 그려짐.
// 아래 섹션 생성·관찰자 설정은 첫 페인트 다음 프레임으로 미룸.
heartBurst();
requestAnimationFrame(() => setTimeout(() => {
  render();
  reveals();
  nav();
  scrollFx();
}, 0));

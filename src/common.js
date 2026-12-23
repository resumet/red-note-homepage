/* 두 페이지(index.html, stay.html)가 함께 쓰는 리빌·카운터·내비 로직 */

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────── 단어 분할 (헤딩 리빌용) ───────── */
export function splitWords(el) {
  if (!el) return;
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
export function countUp(el) {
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
const TARGETS = '.reveal, .reveal-card, .words, #bars, #plan, .case, .big, .scrub, .fig, .vs, .flow';
export function reveals() {
  $$('.words').forEach(splitWords);
  $$('.scrub').forEach(splitWords);
  const targets = $$(TARGETS);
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
  $$('.count').forEach((c) => { if (!c.closest(TARGETS)) io.observe(c); });
}

/* ───────── 내비 · 모바일 메뉴 · 활성 링크 ───────── */
export function nav() {
  const burger = $('#burger');
  const close = () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#mmenu a').forEach((a) => a.addEventListener('click', close));

  const links = $$('.nav__links a[href^="#"]');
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

/* ───────── 공통 스크롤: 진행바 · 내비 배경/숨김 · 히어로 패럴랙스. extra(y)로 페이지별 처리 추가 ───────── */
export function scrollBase(extra) {
  const nav = $('#nav');
  const prog = $('#progress');
  const hero = $('#hero');
  const heroInner = $('.hero__inner');
  let lastY = scrollY;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('nav--solid', y > 60);
    nav.classList.toggle('nav--hide', y > lastY && y > 600 && !document.body.classList.contains('menu-open'));
    lastY = y;
    if (!reduce && hero && y < hero.offsetHeight) {
      const p = y / hero.offsetHeight;
      heroInner.style.transform = `translate3d(0, ${-p * 120}px, 0)`;
      heroInner.style.opacity = String(1 - p * 1.2);
    }
    extra?.(y);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  return update;
}

/* ───────── 히어로 클릭 하트 ───────── */
export function heartBurst(sym = '♥') {
  if (reduce) return;
  $('#hero').addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    for (let i = 0; i < 8; i++) {
      const h = document.createElement('i');
      h.className = 'burst';
      h.textContent = sym;
      h.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--dx:${(Math.random() - 0.5) * 160}px;--dy:${-60 - Math.random() * 140}px`;
      document.body.append(h);
      h.addEventListener('animationend', () => h.remove(), { once: true });
    }
  });
}

import './style.css';
import './stay.css';
import { CONTACT_URL } from './data.js';
import { $, reveals, nav, scrollBase, heartBurst } from './common.js';

/* 숙박업 페이지: 콘텐츠는 정적 HTML, JS는 리빌·내비·스크롤만 담당 */

if (CONTACT_URL && CONTACT_URL !== '#apply') {
  const btn = $('#contactBtn');
  btn.href = CONTACT_URL;
  btn.target = '_blank';
  btn.rel = 'noopener';
}

heartBurst();
requestAnimationFrame(() => setTimeout(() => {
  reveals();
  nav();
  const update = scrollBase();
  addEventListener('resize', update, { passive: true });
  update();
}, 0));

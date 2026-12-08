/** 치과 용어 퀴즈 화면(브라우저). 답은 이 기기 안에서만 다루고 어디로도 보내지 않아요. */
import { pickRound, type QuizPool } from '../lib/termQuiz.ts';

const root = document.getElementById('quiz-root');
const dataEl = document.getElementById('quiz-data');
if (root && dataEl) {
  const pool: QuizPool = JSON.parse(dataEl.textContent || '{}');
  const ROUNDS = 10;
  type Round = ReturnType<typeof pickRound>[number];
  const emit = (name: string, detail?: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));

  const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const BTN = 'w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-base font-medium transition-colors';
  const PRIMARY = 'inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-brand text-white font-bold hover:bg-brand-dark transition-colors';
  const SECOND = 'inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-white text-gray-700 font-bold border border-gray-200 hover:border-brand hover:text-brand transition-colors';

  let rounds: Round[] = [];
  let picked: string[] = [];
  let idx = 0;

  const show = (...nodes: HTMLElement[]) => { root.replaceChildren(...nodes); };

  function intro() {
    const p = h('p', 'text-gray-600 mb-6 leading-relaxed', `뜻을 보고 알맞은 치과 용어를 고르는 ${ROUNDS}문제예요.`);
    const b = h('button', PRIMARY, '시작하기');
    b.type = 'button';
    b.addEventListener('click', start);
    show(p, b);
  }

  function start() {
    rounds = pickRound(pool, Math.random, ROUNDS);
    picked = [];
    idx = 0;
    emit('quiz:start');
    question();
  }

  function question() {
    const r = rounds[idx];
    const prog = h('p', 'text-sm text-gray-500 mb-2', `${idx + 1} / ${rounds.length}`);
    const q = h('p', 'text-lg font-semibold text-gray-900 leading-relaxed mb-5', r.text);
    const list = h('div', 'grid gap-3');
    let done = false;
    const next = h('button', PRIMARY + ' mt-5', idx + 1 === rounds.length ? '결과 보기' : '다음 문제');
    next.type = 'button';
    next.style.display = 'none'; // inline-flex 클래스가 hidden 속성을 이겨서 style로 숨겨요
    next.addEventListener('click', () => { idx++; idx < rounds.length ? question() : result(); });
    r.options.forEach((o) => {
      const b = h('button', BTN + ' border-gray-200 bg-white text-gray-800 hover:border-brand', o.n);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (done) return;
        done = true;
        picked[idx] = o.s;
        list.querySelectorAll('button').forEach((x, i) => {
          const opt = r.options[i];
          (x as HTMLButtonElement).disabled = true;
          if (opt.s === r.answer) x.className = BTN + ' border-brand bg-brand-bg text-gray-900';
          else if (opt.s === o.s) x.className = BTN + ' border-gray-300 bg-gray-50 text-gray-500 line-through';
          else x.className = BTN + ' border-gray-100 bg-white text-gray-400';
          if (opt.s === r.answer) x.append(' (정답)');
          else if (opt.s === o.s) x.append(' (내 선택)');
        });
        next.style.display = '';
        next.focus();
      });
      list.append(b);
    });
    show(prog, q, list, next);
  }

  function result() {
    const score = rounds.filter((r, i) => picked[i] === r.answer).length;
    emit('quiz:complete', { score });
    const head = h('p', 'text-2xl font-extrabold text-gray-900 mb-6', `${rounds.length}문제 중 ${score}개`);
    const ul = h('ul', 'space-y-4 mb-8');
    rounds.forEach((r, i) => {
      const li = h('li', 'rounded-xl border border-gray-100 p-4');
      li.append(h('p', 'text-sm text-gray-600 leading-relaxed mb-2', `${i + 1}. ${r.text}`));
      const a = h('a', 'font-semibold text-brand hover:underline', r.options.find((o) => o.s === r.answer)!.n);
      a.href = `/terms/${r.answer}/`;
      const ok = picked[i] === r.answer;
      li.append(h('span', 'text-sm text-gray-500 mr-2', ok ? '맞혔어요' : '아쉬워요'), a);
      ul.append(li);
    });
    const end = h('p', 'text-gray-600 mb-6', '더 궁금한 용어는 사전에서 읽어 보세요.');
    const row = h('div', 'flex flex-col sm:flex-row gap-3');
    const again = h('button', PRIMARY, '다시 풀기');
    again.type = 'button';
    again.addEventListener('click', start);
    const share = h('button', SECOND, '공유하기');
    share.type = 'button';
    const note = h('p', 'text-sm text-gray-500 mt-3');
    note.setAttribute('role', 'status');
    share.addEventListener('click', async () => {
      const url = location.origin + '/quiz/';
      const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
      try {
        if (typeof nav.share === 'function') await nav.share({ title: '치과 용어 퀴즈', url });
        else { await navigator.clipboard.writeText(url); note.textContent = '주소를 복사했어요.'; }
      } catch { /* 공유를 닫은 경우 */ }
    });
    row.append(again, share);
    show(head, ul, end, row, note);
    root.scrollIntoView({ block: 'start' });
  }

  intro();
}

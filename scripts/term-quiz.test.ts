/** 치과 용어 퀴즈 문항 만들기·거르기 시험 + 퀴즈 GA 이벤트 시험. `npm run test-term-quiz` */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import vm from 'node:vm';
import matter from 'gray-matter';
import { termCategoryBySlug } from '../src/data/termCategories.ts';
import { buildQuestion, buildQuizPool, maskDefinition, pickRound, MASK, type QuizTerm } from '../src/lib/termQuiz.ts';

const mk = (slug: string, name: string, definition: string, extra: Partial<QuizTerm> = {}): QuizTerm => ({ slug, name, definition, category: 'c', ...extra });
const DEF = '는 빠진 치아 자리를 양옆 치아에 고정된 인공치로 메우는 보철이에요.';
const fillers = ['가', '나', '다', '라'].map((s) => mk('f' + s, '용어' + s + s, '이 용어는 다른 내용을 설명하는 충분히 긴 글이에요 ' + s));

test('이름과 aliases를 「이것」으로 가리고 조사를 맞춰요', () => {
  assert.equal(maskDefinition('브릿지는 빠진 자리를 메워요', ['브릿지']), '이것은 빠진 자리를 메워요');
  assert.equal(maskDefinition('Bridge 와 브릿지가 있어요', ['브릿지', 'bridge']), '이것 와 이것이 있어요');
  assert.equal(maskDefinition('임플란트 주위염은 임플란트를 둘러싼 염증이에요', ['임플란트 주위염', '임플란트']), '이것은 이것을 둘러싼 염증이에요');
});

test('정답이 가려진 문항을 만들어요', () => {
  const t = mk('bridge', '브릿지', '브릿지' + DEF, { extraNames: ['bridge'] });
  const q = buildQuestion(t, [t, ...fillers])!;
  assert.ok(q);
  assert.ok(q.text.startsWith('이것은'));
  assert.ok(!q.text.includes('브릿지'));
  assert.equal(q.distractors.length, 4);
  assert.ok(!q.distractors.includes('bridge'));
});

test('거르기: 정의가 20자 미만', () => {
  const t = mk('a', '짧은말', '짧은말은 짧아요.');
  assert.equal(buildQuestion(t, [t, ...fillers]), null);
});

test('거르기: 가린 뒤에도 이름·alias가 남음(띄어쓰기·대소문자 달라도)', () => {
  const t = mk('a', '치근단염', '치근단 염증이 있는 상태를 말하며 신경치료가 필요할 수 있어요 치근단염 이라고도 불러요', { extraNames: ['치근 단 염증'] });
  assert.equal(buildQuestion(t, [t, ...fillers]), null);
  const t2 = mk('b', '크라운', '치아를 덮는 모자 모양 보철물 이에요. CROWN 이라고도 해요 충분히 긴 글', { extraNames: ['Crown'] });
  const q2 = buildQuestion(t2, [t2, ...fillers]);
  // Crown은 가려지고(영문 대소문자 무시), 이름 「크라운」도 가려지므로 한 번만 남는 문항이 아니면 null
  assert.ok(q2 === null || !/crown|크라운/i.test(q2.text));
});

test('거르기: 정답 이름이 문제 글에 없으면 문항이 안 돼요', () => {
  const t = mk('a', '전혀다른이름', '치아 뿌리 끝에 생긴 염증을 가라앉히는 치료 방법을 설명하는 글이에요');
  assert.equal(buildQuestion(t, [t, ...fillers]), null);
});

test('거르기: 오답 보기 이름이 문제 글에 나오면 그 용어는 오답에서 빠져요', () => {
  const t = mk('a', '브릿지', '브릿지는 임플란트와 달리 양옆 치아를 깎는 보철이에요 설명이 충분히 길어요');
  const imp = mk('imp', '임플란트', '임플란트 정의가 충분히 길게 적혀 있는 글이에요 하나둘셋');
  const q = buildQuestion(t, [t, imp, ...fillers])!;
  assert.ok(q);
  assert.ok(!q.distractors.includes('imp'));
});

test('거르기: 오답 후보가 3개 미만이면 문항 제외, 이름이 서로 포함되면 오답 제외', () => {
  const t = mk('a', '브릿지', '브릿지' + DEF);
  assert.equal(buildQuestion(t, [t, fillers[0], fillers[1]]), null);
  const sub = mk('sub', '브릿지 수명', '긴 정의 글이에요 충분히 길어서 스무 글자를 넘어요 정말로');
  const q = buildQuestion(t, [t, sub, ...fillers])!;
  assert.ok(!q.distractors.includes('sub'));
});

test('같은 분야 용어를 먼저 오답으로 써요', () => {
  const t = mk('a', '브릿지', '브릿지' + DEF, { category: 'X' });
  const same = ['가', '나', '다'].map((s) => mk('s' + s, '같은분야' + s + s, '충분히 긴 정의 글이에요 같은 분야 ' + s, { category: 'X' }));
  const q = buildQuestion(t, [t, ...fillers, ...same])!;
  assert.deepEqual([...q.distractors.slice(0, 3)].sort(), same.map((s) => s.slug).sort());
});

test('뽑기: 10문항, 보기 4개, 중복 없음, 정답 포함', () => {
  const ts = Array.from({ length: 30 }, (_, i) => mk('t' + i, '용어이름' + String.fromCharCode(0xac00 + i * 7) + String.fromCharCode(0xac00 + i * 13), `용어이름${String.fromCharCode(0xac00 + i * 7) + String.fromCharCode(0xac00 + i * 13)}는 서로 다른 설명 ${i}번 이에요 충분히 길게 적었어요`));
  const pool = buildQuizPool(ts);
  assert.ok(pool.qs.length >= 20);
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const round = pickRound(pool, rand);
  assert.equal(round.length, 10);
  assert.equal(new Set(round.map((r) => r.text)).size, 10);
  for (const r of round) {
    assert.equal(r.options.length, 4);
    assert.equal(new Set(r.options.map((o) => o.s)).size, 4);
    assert.ok(r.options.some((o) => o.s === r.answer));
  }
});

test('실제 용어 332개: 후보 수·누출 없음', () => {
  const dir = new URL('../src/content/terms/', import.meta.url).pathname;
  const terms: QuizTerm[] = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const d = matter(fs.readFileSync(dir + f, 'utf8')).data;
    return { slug: d.termSlug, name: d.name, definition: d.definition,
      extraNames: [d.officialName, d.en, ...(d.aliases ?? []), ...(d.synonyms ?? [])].filter(Boolean), category: termCategoryBySlug[d.termSlug] };
  });
  const pool = buildQuizPool(terms);
  console.log(`용어 ${terms.length}개 → 문항 후보 ${pool.qs.length}개`);
  assert.ok(pool.qs.length >= 40, '후보 40개 이상');
  for (const q of pool.qs) {
    const a = terms.find((t) => t.slug === pool.terms[q.a].s)!;
    assert.ok(q.t.length >= 20);
    assert.ok(q.t.includes(MASK));
    assert.ok(!q.t.replace(/\s+/g, '').toLowerCase().includes(a.name.replace(/\s+/g, '').toLowerCase()), a.slug);
    assert.ok(q.d.length >= 3);
    const mt = q.t.replace(/\s+/g, '').toLowerCase();
    for (const i of q.d) assert.ok(!mt.includes(pool.terms[i].n.replace(/\s+/g, '').toLowerCase()), `${a.slug} 오답 ${pool.terms[i].n}`);
  }
});

// ── 퀴즈 GA 이벤트 ──
const GA = fs.readFileSync(new URL('../src/scripts/ga-quiz-events.js', import.meta.url), 'utf8');
function gaSetup(gtag = true) {
  const calls: [string, unknown][] = [];
  const h: Record<string, ((e?: unknown) => void)[]> = {};
  const win: Record<string, unknown> = {};
  if (gtag) win.gtag = (_e: string, n: string, p: unknown) => calls.push([n, JSON.parse(JSON.stringify(p))]);
  vm.runInNewContext(GA, { window: win, document: { addEventListener: (t: string, f: (e?: unknown) => void) => (h[t] ??= []).push(f) } });
  return { calls, fire: (t: string, e?: unknown) => h[t].forEach((f) => f(e)) };
}
test('quiz_start·quiz_complete 두 이벤트만, 맞힌 수만 보내요', () => {
  const g = gaSetup();
  g.fire('quiz:start');
  g.fire('quiz:complete', { detail: { score: 7, answers: ['x'], term: 'bridge' } });
  assert.deepEqual(g.calls, [['quiz_start', {}], ['quiz_complete', { score: 7 }]]);
});
test('이상한 점수·gtag 없음이면 보내지 않아요', () => {
  const g = gaSetup();
  g.fire('quiz:complete', { detail: { score: 11 } });
  g.fire('quiz:complete', { detail: { score: '7' } });
  g.fire('quiz:complete', {});
  assert.equal(g.calls.length, 0);
  const n = gaSetup(false);
  assert.doesNotThrow(() => { n.fire('quiz:start'); n.fire('quiz:complete', { detail: { score: 3 } }); });
});

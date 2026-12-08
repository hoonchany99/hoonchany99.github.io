/**
 * 치과 용어 퀴즈 문항 만들기(빌드 때). definition 글만 쓰고 새 문장을 쓰지 않아요.
 * 정답 이름·별칭은 「이것」으로 가리고, 가린 뒤에도 남거나 너무 짧거나 오답 보기가 문제 글에 나오면 거릅니다.
 * 의료법 56조: 진단·치료 권유·병원 문구는 여기에 넣지 않아요.
 */
export interface QuizTerm {
  slug: string;
  name: string;
  definition: string;
  /** 가릴 이름들: officialName·en·aliases·synonyms */
  extraNames?: string[];
  /** 오답 묶음(분야). 없으면 아무 용어 */
  category?: string;
}

export interface QuizPool {
  /** 보기 이름 + 결과 링크용 slug */
  terms: { n: string; s: string }[];
  /** t: 가린 문제 글, a: 정답 terms 번호, d: 오답으로 쓸 수 있는 terms 번호들(런타임에 3개 고름) */
  qs: { t: string; a: number; d: number[] }[];
}

export const MIN_DEFINITION_LENGTH = 20;
export const MASK = '이것';
const MAX_DISTRACTORS_KEPT = 12;

/** 빌드마다 같고 문항마다 다른 섞기용 값(오답이 늘 같은 용어로 쏠리지 않게) */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const norm = (s: string) => s.normalize('NFC').replace(/\s+/g, '').toLowerCase();

/** 「이것」은 받침이 있어서 이름 뒤 조사를 맞춰요 */
const JOSA_FIX: [string, string][] = [
  ['으로', '으로'], ['로', '으로'], ['는', '은'], ['가', '이'], ['를', '을'], ['와', '과'], ['라는', '이라는'], ['란', '이란'], ['라고', '이라고'], ['라', '이라'],
];

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 이름 목록(짧은 것은 글자 한 개 이하 제외)을 긴 것부터 가려요 */
export function maskDefinition(definition: string, names: string[]): string {
  const uniq = [...new Set(names.map((n) => n.trim()).filter((n) => n.length >= 2))].sort((a, b) => b.length - a.length);
  let out = definition;
  for (const n of uniq) {
    const base = escapeRe(n).replace(/\\? +/g, '\\s*');
    // 영문은 대소문자 무시, 한글 조사 바로잡기
    const re = new RegExp(`${base}(으로|로|는|가|를|와|라는|란|라고|라)?`, 'gi');
    out = out.replace(re, (_m, j?: string) => {
      if (!j) return MASK;
      const fix = JOSA_FIX.find(([from]) => from === j);
      return MASK + (fix ? fix[1] : j);
    });
  }
  return out;
}

/** 가린 뒤에도 이름이 남았는지(공백·대소문자 무시) */
function leaks(masked: string, names: string[]): boolean {
  const m = norm(masked);
  return names.some((n) => n.trim().length >= 2 && m.includes(norm(n)));
}

export interface BuiltQuestion {
  slug: string;
  text: string;
  distractors: string[]; // 용어 slug
}

/** 용어 하나 → 문항. 못 만들면 null(거름) */
export function buildQuestion(term: QuizTerm, all: QuizTerm[]): BuiltQuestion | null {
  const def = (term.definition ?? '').trim();
  if (def.length < MIN_DEFINITION_LENGTH) return null;
  const names = [term.name, ...(term.extraNames ?? [])].filter((n) => n && n.trim().length >= 2);
  const text = maskDefinition(def, names);
  if (leaks(text, names)) return null;
  const maskCount = text.split(MASK).length - 1;
  if (maskCount < 1) return null; // 정답 이름이 문제 글에 없으면 「이것」이 가리킬 곳이 없어 읽기 어려워요
  if (maskCount > 1) return null; // 「이것」이 여러 번이면 문장이 어색해져요
  if (text.length < MIN_DEFINITION_LENGTH) return null;

  const mt = norm(text);
  const ans = norm(term.name);
  const sameCat = all.filter((t) => t.slug !== term.slug && term.category && t.category === term.category);
  const others = all.filter((t) => t.slug !== term.slug && !(term.category && t.category === term.category));
  const pick = (list: QuizTerm[]) =>
    [...list].sort((x, y) => hash(term.slug + x.slug) - hash(term.slug + y.slug)).filter((t) => {
      const n = norm(t.name);
      if (n.length < 2 || n === ans || n.includes(ans) || ans.includes(n)) return false; // 이름이 서로 포함되면 헷갈려요
      if (mt.includes(n)) return false; // 오답 이름이 문제 글에 나오면 안 돼요
      if ((t.extraNames ?? []).some((x) => norm(x) === ans) || (term.extraNames ?? []).some((x) => norm(x) === n)) return false; // 같은 말
      return true;
    });
  // 같은 분야 먼저, 모자라면 다른 분야로 채워요(분야 필드가 없는 용어는 아무 용어)
  const ds = [...pick(sameCat), ...pick(others)].slice(0, MAX_DISTRACTORS_KEPT).map((t) => t.slug);
  if (ds.length < 3) return null;
  return { slug: term.slug, text, distractors: ds };
}

/** 전체 용어 → 페이지에 넣을 JSON. 정렬은 slug로 고정해 빌드마다 같아요 */
export function buildQuizPool(terms: QuizTerm[]): QuizPool {
  const sorted = [...terms].sort((a, b) => a.slug.localeCompare(b.slug));
  const index = new Map<string, number>();
  const pool: QuizPool = { terms: [], qs: [] };
  const ref = (slug: string) => {
    let i = index.get(slug);
    if (i === undefined) {
      const t = sorted.find((x) => x.slug === slug)!;
      i = pool.terms.push({ n: t.name, s: t.slug }) - 1;
      index.set(slug, i);
    }
    return i;
  };
  for (const t of sorted) {
    const q = buildQuestion(t, sorted);
    if (!q) continue;
    pool.qs.push({ t: q.text, a: ref(q.slug), d: q.distractors.map(ref) });
  }
  return pool;
}

/** 브라우저에서도 쓰는 뽑기 규칙과 같은 함수(시험용). rand는 0 이상 1 미만 */
export function pickRound(pool: QuizPool, rand: () => number, rounds = 10): { text: string; options: { n: string; s: string }[]; answer: string }[] {
  const shuffle = <T,>(a: T[]) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  return shuffle(pool.qs).slice(0, rounds).map((q) => {
    const opts = shuffle([q.a, ...shuffle(q.d).slice(0, 3)]).map((i) => pool.terms[i]);
    return { text: q.t, options: opts, answer: pool.terms[q.a].s };
  });
}

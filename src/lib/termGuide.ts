/**
 * 용어 페이지 가이드 구역(askCards)의 라벨·제목 규칙.
 * 분야(category) → 종류 표는 이 파일 한 곳에서만 정해요. 표에 없는 분야는 「그 밖」이에요.
 * 의료법 56조: 병원 이름·「우리 병원 기준」·상담 신청 문구는 여기에 넣지 않아요.
 */
export type GuideKind = 'treatment' | 'condition' | 'concept';

/** 분야 → 종류. termCategories.ts·termGuideBlocks 분야 값 그대로 */
export const GUIDE_KIND_BY_CATEGORY: Readonly<Record<string, GuideKind>> = {
  '보철·심미': 'treatment',
  '임플란트': 'treatment',
  '교정·교합': 'treatment',
  '발치·수술': 'treatment',
  '충치·신경': 'treatment', // 보존·신경치료
  '잇몸': 'condition',
  '입안 증상·질환': 'condition',
  '턱관절·이갈이': 'condition',
  '검사·재료': 'concept',
  '치아 구조': 'concept',
  '전신 건강·특수 환자': 'concept',
};

/** 분야로는 어색한 용어만 slug로 바로잡는 예외 표. 분야 표보다 먼저 봐요. 시험이 slug가 실제 있는지 확인해요 */
export const GUIDE_KIND_BY_SLUG: Readonly<Record<string, GuideKind>> = {
  // 합병증·상태·증상 → 「상담 전」
  'dry-socket': 'condition',
  'balchi-hu-tongjeung': 'condition',
  'balchi-hu-chulhyeol': 'condition',
  'malocclusion': 'condition',
  'impacted-tooth': 'condition',
  'halitosis': 'condition',
  'calculus': 'condition',
  'sangagdong-geosangsul-habbyeongjeung': 'condition',
  // 「충치·신경」·「임플란트」 등 치료 분야지만 병·증상 → 「상담 전」 (대표 1095)
  'gwaminseong-sangajil': 'condition',
  'cavity': 'condition',
  'pericoronitis': 'condition',
  'chia-gyunyeol-jeunghugun': 'condition',
  'tooth-discoloration': 'condition',
  'tooth-fracture': 'condition',
  'peri-implantitis': 'condition',
  'supernumerary': 'condition',
  'wisdom-tooth': 'condition',
  // 치료 분야지만 병·증상·모습 → 「상담 전」 (대표 1265·1267 「뭘 선택을해」)
  '1geub-bujeonggyohab': 'condition',
  '2geub-bujeonggyohab': 'condition',
  '3geub-bujeonggyohab': 'condition',
  'anmyeon-bidaeching': 'condition',
  'bandaegyohab': 'condition',
  'beobrangjil-jeohyeongseongjeung': 'condition',
  'bigayeogjeog-chisuyeom': 'condition',
  'bijeonghyeong-chitong': 'condition',
  'bocheolmul-pajeol': 'condition',
  'bocheolmul-talrag': 'condition',
  'bulsojeung': 'condition',
  'chia-chagsaeg': 'condition',
  'chia-mamojeung': 'condition',
  'chia-oesang': 'condition',
  'chia-wanjeon-talgu': 'condition',
  'chigan-igae': 'condition',
  'chigeun-cheongong': 'condition',
  'chigeun-heubsu': 'condition',
  'chigeun-pajeol': 'condition',
  'chigeundan-byeongso': 'condition',
  'chigeundan-nangjong': 'condition',
  'chigeundan-yugajong': 'condition',
  'chigwan-pajeol': 'condition',
  'chigyeongbu-mamojeung': 'condition',
  'chijugeungwan-boghab-byeongso': 'condition',
  'chiseong-gamyeom': 'condition',
  'chiseong-sangagdongyeom': 'condition',
  'chisu-byeonseong': 'condition',
  'chisu-goesa': 'condition',
  'chisu-polrib': 'condition',
  'chisu-seoghoehwa': 'condition',
  'gaebanggyohab': 'condition',
  'gayeogjeog-chisuyeom': 'condition',
  'geomiseumail': 'condition',
  'geubseong-chisuyeom': 'condition',
  'geunmaggangeug-gamyeom': 'condition',
  'golmagha-nongyang': 'condition',
  'gugangaganmyeon-goljeol': 'condition',
  'gugangsangagdong-gyotong': 'condition',
  'gwagaegyohab': 'condition',
  'gyohab-oesang': 'condition',
  'gyojeong-jaebal': 'condition',
  'hachijosingyeong-sonsang': 'condition',
  'hwaiteu-seupas': 'condition',
  'icha-usig': 'condition',
  'impeulranteu-silpae': 'condition',
  'iso-maengchul': 'condition',
  // 잇몸 분야지만 치료 → 「치료 전」
  'gum-graft': 'treatment',
  'scaling-root-planing': 'treatment',
  'scaling': 'treatment',
  // 안내 글 → 「진료에서 확인할 것」
  'balchi-hu-juuisahang': 'concept',
  // 치료가 아닌 개념·도구 → 「진료에서 확인할 것」
  'bocheol-sumyeong': 'concept',
  'bocheol-saegjo-seontaeg': 'concept',
  'tooth-gem': 'concept',
  'osseointegration': 'concept',
  'impeulranteu-sumyeong': 'concept',
  'rubber-dam': 'concept',
  'golisigjae': 'concept',
  'gyohabji': 'concept',
  'gyojeong-jindan-geomsa': 'concept',
  'gyojeongyong-miniseukeuryu': 'concept',
  'gyojeongyong-waieo': 'concept',
  'hachijosingyeong': 'concept',
  'hilring-eobeoteumeonteu': 'concept',
  'impeulranteu-pigseucheo': 'concept',
  'impeulranteu-eobeoteumeonteu': 'concept',
  'impeulranteu-gwanri': 'concept',
  'imsichia': 'concept',
};

export const guideKind = (category: string | undefined | null, slug?: string | null): GuideKind =>
  (slug && GUIDE_KIND_BY_SLUG[slug]) || (category && GUIDE_KIND_BY_CATEGORY[category]) || 'concept';

export const isTreatmentCategory = (category: string | undefined | null): boolean => guideKind(category) === 'treatment';

export const GUIDE_TITLE_MAX = 20;

const LABEL: Record<GuideKind, string> = { treatment: '치료 가이드', condition: '진료 가이드', concept: '이해 가이드' };

export const guideLabel = (category: string | undefined | null, slug?: string | null): string => LABEL[guideKind(category, slug)];

/** 이름이 이미 하는 일로 끝나면 「치료」를 덧붙이지 않아요(「신경치료 전」, 「발치 전」) */
const ACTION_NAME = /(치료|술|발치|이식|마취|교정|조정|미백|스케일링|충전|세척|진정)$/;

/** name은 화면 이름(officialName 붙은 제목 말고 짧은 이름). 20자를 넘으면 「{name}, 확인할 것」 */
export function guideTitle(name: string, category: string | undefined | null, slug?: string | null): string {
  const kind = guideKind(category, slug);
  const full =
    kind === 'treatment' ? `${name}${ACTION_NAME.test(name) ? '' : ' 치료'} 전 확인할 것`
    : kind === 'condition' ? `${name} 상담 전 확인할 것`
    : `${name}, 진료에서 확인할 것`;
  return full.length > GUIDE_TITLE_MAX ? `${name}, 확인할 것` : full;
}

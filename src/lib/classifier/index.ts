import type { CategorySlug } from "@/lib/categories";

export type ClassificationResult = {
  categorySlug: CategorySlug;
  confidence: number;
  reason: string;
  scores: Record<CategorySlug, number>;
};

type KeywordRule = {
  slug: CategorySlug;
  keywords: string[];
  weight: number;
};

const KEYWORD_RULES: KeywordRule[] = [
  {
    slug: "finance",
    weight: 1,
    keywords: [
      "돈", "월급", "연봉", "지출", "수입", "저축", "투자", "주식", "코인", "비트코인",
      "대출", "이자", "카드", "결제", "가격", "비용", "예산", "통장", "계좌", "세금",
      "보험", "펀드", "배당", "매수", "매도", "환율", "원", "만원", "억", "재무",
      "finance", "money", "salary", "invest", "stock", "budget", "expense", "income",
    ],
  },
  {
    slug: "career",
    weight: 1,
    keywords: [
      "직장", "회사", "업무", "일", "프로젝트", "이직", "면접", "취업", "퇴사", "승진",
      "커리어", "경력", "포트폴리오", "이력서", "자소서", "팀", "회의", "보고", "발표",
      "클라이언트", "고객", "사업", "창업", "스타트업", "인턴", "정규직", "계약직",
      "career", "job", "work", "interview", "resume", "meeting", "project", "promotion",
    ],
  },
  {
    slug: "learning",
    weight: 1,
    keywords: [
      "공부", "학습", "배우", "강의", "수업", "독서", "책", "읽", "스킬", "자격증",
      "시험", "합격", "언어", "영어", "코딩", "프로그래밍", "강좌", "교육", "튜토리얼",
      "논문", "연구", "지식", "성장", "성적", "학교", "대학", "졸업",
      "learn", "study", "book", "course", "tutorial", "exam", "skill", "growth",
    ],
  },
  {
    slug: "self_improvement",
    weight: 1,
    keywords: [
      "습관", "루틴", "명상", "마음", "마인드", "자기계발", "성찰", "일기", "감사",
      "목표", "계획", "집중", "동기", "의지", "자존감", "긍정", "힐링", "휴식",
      "정리", "미니멀", "생산성", "시간관리", "아침", "저녁", "루틴", "내면",
      "habit", "routine", "meditation", "journal", "goal", "mindset", "productivity",
    ],
  },
  {
    slug: "relationships",
    weight: 1,
    keywords: [
      "가족", "부모", "엄마", "아빠", "형", "누나", "동생", "친구", "연인", "남친",
      "여친", "배우자", "결혼", "데이트", "만남", "약속", "대화", "소통", "관계",
      "인간관계", "동료", "선배", "후배", "선물", "축하", "위로", "갈등", "화해",
      "family", "friend", "relationship", "date", "partner", "love", "talk",
    ],
  },
  {
    slug: "health",
    weight: 1,
    keywords: [
      "운동", "헬스", "런닝", "조깅", "걷기", "요가", "스트레칭", "근력", "스쿼트",
      "벤치", "달리기", "수영", "자전거", "식단", "다이어트", "칼로리", "단백질",
      "수면", "잠", "피로", "병원", "의사", "약", "건강", "체중", "몸", "컨디션",
      "스트레스", "불면", "통증", "감기", "영양", "비타민", "물", "마시",
      "health", "exercise", "gym", "workout", "sleep", "diet", "hospital", "doctor",
    ],
  },
];

const CATEGORY_SLUGS: CategorySlug[] = [
  "finance",
  "career",
  "learning",
  "self_improvement",
  "relationships",
  "health",
];

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function countKeywordMatches(text: string, keywords: string[]): number {
  let count = 0;
  for (const keyword of keywords) {
    if (text.includes(keyword.toLowerCase())) {
      count += 1;
    }
  }
  return count;
}

export function classifyMemo(content: string): ClassificationResult {
  const normalized = normalizeText(content);
  const scores = Object.fromEntries(
    CATEGORY_SLUGS.map((slug) => [slug, 0]),
  ) as Record<CategorySlug, number>;

  for (const rule of KEYWORD_RULES) {
    const matches = countKeywordMatches(normalized, rule.keywords);
    if (matches > 0) {
      scores[rule.slug] += matches * rule.weight;
    }
  }

  const totalScore = Object.values(scores).reduce((sum, s) => sum + s, 0);

  if (totalScore === 0) {
    return {
      categorySlug: "self_improvement",
      confidence: 0.3,
      reason: "키워드가 명확하지 않아 기본 분류(내부 향상)로 배치했습니다.",
      scores,
    };
  }

  const sorted = CATEGORY_SLUGS
    .map((slug) => ({ slug, score: scores[slug] }))
    .sort((a, b) => b.score - a.score);

  const top = sorted[0];
  const second = sorted[1];
  const margin = top.score - (second?.score ?? 0);
  const confidence = Math.min(
    0.95,
    0.45 + (top.score / totalScore) * 0.35 + Math.min(margin, 3) * 0.05,
  );

  const reason =
    margin === 0
      ? `'${top.slug}' 관련 키워드가 감지되었습니다.`
      : `'${top.slug}' 키워드 ${top.score}개 매칭 (2위와 ${margin}점 차이)`;

  return {
    categorySlug: top.slug,
    confidence: Math.round(confidence * 100) / 100,
    reason,
    scores,
  };
}

export function getAiStatus(confidence: number): "classified" | "review_needed" | "pending" {
  if (confidence >= 0.8) return "classified";
  if (confidence >= 0.5) return "review_needed";
  return "pending";
}

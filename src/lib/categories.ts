export type CategorySlug =
  | "finance"
  | "career"
  | "learning"
  | "self_improvement"
  | "relationships"
  | "health";

export type CategoryDefinition = {
  slug: CategorySlug;
  nameKo: string;
  nameEn: string;
  color: string;
  icon: string;
  description: string;
};

export const CATEGORIES: CategoryDefinition[] = [
  {
    slug: "finance",
    nameKo: "재무",
    nameEn: "Finance",
    color: "#10b981",
    icon: "💰",
    description: "돈, 지출, 수입, 투자, 저축",
  },
  {
    slug: "career",
    nameKo: "커리어",
    nameEn: "Career",
    color: "#3b82f6",
    icon: "💼",
    description: "직장, 업무, 이직, 면접, 프로젝트",
  },
  {
    slug: "learning",
    nameKo: "학습&성장",
    nameEn: "Learning",
    color: "#8b5cf6",
    icon: "📚",
    description: "공부, 독서, 스킬, 자격증, 성장",
  },
  {
    slug: "self_improvement",
    nameKo: "내부 향상",
    nameEn: "Self Improvement",
    color: "#f59e0b",
    icon: "✨",
    description: "습관, 명상, 루틴, 자기계발, 마인드셋",
  },
  {
    slug: "relationships",
    nameKo: "관계",
    nameEn: "Relationships",
    color: "#ec4899",
    icon: "🤝",
    description: "가족, 친구, 연인, 인간관계, 소통",
  },
  {
    slug: "health",
    nameKo: "건강",
    nameEn: "Health",
    color: "#ef4444",
    icon: "❤️",
    description: "운동, 식단, 수면, 병원, 몸, 정신건강",
  },
];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryName(slug: string): string {
  return getCategoryBySlug(slug)?.nameKo ?? slug;
}

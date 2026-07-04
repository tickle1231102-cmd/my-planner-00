# My Planner — 기록 관리

메모를 자유롭게 적으면 **키워드 기반 자동 분류**로 6개 카테고리에 정리해주는 개인 기록 허브입니다.  
PC·모바일 웹 모두 지원하며, **유료 API 없이** 동작합니다.

## 핵심 기능

- 빠른 메모 입력 (홈 Quick Capture)
- 6대분류 자동 분류: 재무, 커리어, 학습&성장, 내부 향상, 관계, 건강
- 인박스: 신뢰도 낮은 기록 검토
- 카테고리별 탐색, 검색, 수동 분류 수정

## 무료 스택 (비용 0원)

| 구분 | 도구 | 비용 |
|------|------|------|
| 프론트/백엔드 | Next.js 16 | 무료 |
| DB (로컬) | SQLite (`libsql` 파일) | 무료 |
| DB (배포) | [Turso](https://turso.tech) 무료 티어 | 무료 |
| 호스팅 | [Vercel](https://vercel.com) Hobby | 무료 |
| AI 분류 | 키워드 규칙 엔진 (내장) | 무료 |

> OpenAI/Claude 등 유료 LLM API는 사용하지 않습니다.  
> 추후 원하면 무료 Groq/Gemini API 키를 연결해 분류 품질을 높일 수 있습니다.

## 시작하기

```bash
# 의존성 설치
npm install

# 환경 변수 (로컬은 기본값으로 SQLite 사용)
cp .env.example .env.local

# 개발 서버
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 프로덕션 배포 (Vercel + Turso, 무료)

1. [Turso](https://turso.tech)에서 무료 DB 생성
2. Vercel에 프로젝트 연결 후 환경 변수 설정:
   - `DATABASE_URL` = Turso DB URL
   - `TURSO_AUTH_TOKEN` = Turso 토큰
3. 배포

로컬 SQLite(`file:./data/app.db`)는 Vercel 서버리스에서 영구 저장이 되지 않으므로, 배포 시 Turso 사용을 권장합니다.

## 프로젝트 구조

```
src/
├── app/                    # 페이지 & API
│   ├── page.tsx            # 홈 (Quick Capture)
│   ├── inbox/              # 검토 대기
│   ├── categories/         # 카테고리 허브
│   ├── records/            # 전체 기록 & 상세
│   ├── search/             # 검색
│   └── api/                # REST API
├── components/             # UI 컴포넌트
└── lib/
    ├── classifier/         # 키워드 분류 엔진 (무료)
    ├── db/                 # Drizzle + libSQL
    └── categories.ts       # 6대분류 정의
```

## 분류 엔진

`src/lib/classifier/index.ts`에서 한국어/영어 키워드 매칭으로 분류합니다.

- 신뢰도 ≥ 80%: 자동 분류 완료
- 50~79%: 분류 + 인박스 검토 권장
- < 50%: 인박스 우선 노출

카테고리 키워드는 `src/lib/classifier/index.ts`에서 직접 수정할 수 있습니다.

## 라이선스

Private — 개인용 프로젝트

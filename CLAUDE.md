@AGENTS.md

# bbk-homepage — BBK 범빌드코리아 홈페이지

최종 확인: 2026-12-16 (코드 기준)

## 개요

회사 홈페이지. 서비스 소개, 사례, 블로그, 아카데미, 문의 접수.

- 폴더: `apps/bbk-homepage` (GitHub `JORANI0907/bbk-homepage`)
- 운영 브랜치: `main` — 푸시하면 Vercel 이 운영에 바로 배포한다. 푸시는 사장님 승인 후.
- 일의 순서·에이전트·승인 규칙은 워크스페이스 최상위 `CLAUDE.md` 를 따른다.

## 기술

- Next.js 16 (App Router) — 예전과 다르다. `AGENTS.md` 안내대로 문서를 먼저 읽는다.
- React, TypeScript, Tailwind CSS, framer-motion, lucide-react, Supabase, googleapis.

## 구조

```
src/app/         화면 — about academy admin blog cases contact services quick-inquiry preview, api/
src/components/  부품 — home home-v4 academy admin layout ui(Button Badge Card SectionHeader 등)
src/lib/         데이터·설정 (서비스 분류: service-categories.ts)
public/logos/    로고 (brand, categories)
```

## 참고 문서

| 문서 | 내용 |
|---|---|
| `RENEWAL-PLAN-v4.md` | 디자인 기준: 색·글꼴·말투 |
| `SITE-STRUCTURE.md` | 페이지별 구성 (길다. 고칠 페이지 부분만 읽는다) |
| `MAKING-PLAN.md` | 제작 계획 기록 |

## 디자인·문구 규칙

- 색은 흰색 + 진한 먹색 + BBK 블루 하나. 값은 `src/app/globals.css` 의 토큰만 쓴다. 그라디언트를 쓰지 않는다.
- 글꼴은 Pretendard.
- 문구는 쉬운 우리말, 존댓말. 어려운 외래어를 쓰지 않는다. 이모지를 쓰지 않는다.
- 서비스별 색(딥케어·엔드케어 등)은 그 서비스를 가리킬 때만 쓴다.
- 공용 부품(`src/components/ui/`)을 먼저 쓴다.

## 검증

`bbk-verify` 스킬의 bbk-homepage 절차: `npx tsc --noEmit` → `npm run lint` → `npm run build`.

- 자동 테스트가 없다. 빌드 통과가 마지막 확인이다.
- `npm run lint` 에는 예전부터 있던 오류가 있다(2026-12-16 기준 오류 13개, 경고 8개). 고친 파일에서 **새로 생긴** 오류만 막는다.

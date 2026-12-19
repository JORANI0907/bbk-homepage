import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/data/blog-posts";
import { listPublishedCaseSlugs } from "@/lib/data/cases";

const SITE_URL = "https://bbkorea.co.kr";

type Entry = MetadataRoute.Sitemap[number];

// 고정 페이지에는 lastModified 를 넣지 않는다(매번 지금 시각을 넣으면 검색엔진이 값을 믿지 않음).
const STATIC_ROUTES: { path: string; priority: number; changeFreq: Entry["changeFrequency"] }[] = [
  { path: "/", priority: 1.0, changeFreq: "weekly" },
  { path: "/services", priority: 0.9, changeFreq: "monthly" },
  { path: "/app", priority: 0.7, changeFreq: "monthly" },
  { path: "/about", priority: 0.7, changeFreq: "monthly" },
  { path: "/about/ceo", priority: 0.6, changeFreq: "yearly" },
  { path: "/about/ci", priority: 0.5, changeFreq: "yearly" },
  { path: "/about/characters", priority: 0.5, changeFreq: "yearly" },
  { path: "/contact", priority: 0.9, changeFreq: "monthly" },
  { path: "/academy", priority: 0.6, changeFreq: "monthly" },
];

function latest(dates: string[]): string | undefined {
  return dates.length > 0 ? [...dates].sort().at(-1) : undefined;
}

function staticEntries(): Entry[] {
  return STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    changeFrequency: r.changeFreq,
    priority: r.priority,
  }));
}

function blogEntries(): Entry[] {
  const list: Entry = {
    url: `${SITE_URL}/blog`,
    lastModified: latest(BLOG_POSTS.map((p) => p.publishedAt)),
    changeFrequency: "weekly",
    priority: 0.6,
  };
  const posts: Entry[] = BLOG_POSTS.map((p) => ({
    url: `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`,
    lastModified: p.publishedAt,
    changeFrequency: "monthly",
    priority: 0.5,
  }));
  return [list, ...posts];
}

async function caseEntries(): Promise<Entry[]> {
  const cases = await listPublishedCaseSlugs();
  const list: Entry = {
    url: `${SITE_URL}/cases`,
    lastModified: latest(cases.map((c) => c.updated_at)),
    changeFrequency: "weekly",
    priority: 0.7,
  };
  const details: Entry[] = cases.map((c) => ({
    url: `${SITE_URL}/cases/${encodeURIComponent(c.slug)}`,
    lastModified: c.updated_at,
    changeFrequency: "monthly",
    priority: 0.5,
  }));
  return [list, ...details];
}

// 사례 조회가 어떤 이유로든 멈춰도 고정 페이지·블로그·/cases 목록은 그대로 내보낸다.
// DB 오류는 listPublishedCaseSlugs 가 빈 목록(또는 읽은 데까지)으로 삼키고,
// 접속 설정 오류처럼 던져지는 예외는 여기서 받아 /cases 목록만 남긴다.
async function caseEntriesSafe(): Promise<Entry[]> {
  try {
    return await caseEntries();
  } catch (e) {
    console.error("[sitemap] 사례 조회 실패", e instanceof Error ? e.message : e);
    return [{ url: `${SITE_URL}/cases`, changeFrequency: "weekly", priority: 0.7 }];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cases = await caseEntriesSafe();
  return [...staticEntries(), ...blogEntries(), ...cases];
}

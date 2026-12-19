// 홈페이지 방문 분석 (GA4 + 네이버 애널리틱스).
// 측정 ID 환경변수가 없으면 아무 요청도 나가지 않는다.
// 이벤트에는 이름·전화번호 같은 개인정보를 절대 넣지 않는다.
// 매개변수는 form_name, link_location(경로)뿐이다.

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
export const NAVER_ANALYTICS_ID = process.env.NEXT_PUBLIC_NAVER_ANALYTICS_ID ?? "";

/** 분석에서 뺄 경로(관리자·미리보기) */
export const EXCLUDED_PREFIXES = ["/admin", "/preview"] as const;

export type AnalyticsEventName =
  | "form_submit_attempt"
  | "generate_lead"
  | "phone_click"
  | "kakao_click";

export interface AnalyticsEventParams {
  form_name?: "contact" | "quick_inquiry";
  link_location?: string;
}

type GtagArgs = [string, ...unknown[]];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: GtagArgs) => void;
    // 네이버 wcslog.js 가 만드는 전역값 (확인 필요: 네이버 공식 설치 안내의 기본 스니펫 기준)
    wcs?: object;
    wcs_add?: Record<string, string>;
    wcs_do?: () => void;
  }
}

export function isAnalyticsEnabled(): boolean {
  return GA_MEASUREMENT_ID !== "" || NAVER_ANALYTICS_ID !== "";
}

export function isTrackedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return !EXCLUDED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

/** gtag 함수가 없으면 만든다. 스크립트가 늦게 떠도 요청이 쌓였다가 나간다. */
export function ensureGtag(): void {
  if (typeof window === "undefined" || window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js 는 Arguments 객체 형태를 기대한다
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
}

// 지금 이 방문을 집계해도 되는지(관리자 로그인·제외 경로면 false). Analytics 컴포넌트가 갱신한다.
let allowed = false;

export function setAnalyticsAllowed(value: boolean): void {
  allowed = value;
}

export function isAnalyticsAllowed(): boolean {
  return allowed;
}

let gaConfigured = false;

/** GA 기본 설정을 한 번만 한다. page_view 는 직접 보내므로 자동 전송은 끈다. */
export function configureGa(): void {
  if (gaConfigured || !GA_MEASUREMENT_ID) return;
  ensureGtag();
  window.gtag?.("js", new Date());
  window.gtag?.("config", GA_MEASUREMENT_ID, { send_page_view: false });
  gaConfigured = true;
}

export function trackEvent(
  name: AnalyticsEventName,
  params: AnalyticsEventParams = {},
): void {
  try {
    if (typeof window === "undefined" || !window.gtag || !GA_MEASUREMENT_ID) return;
    if (!allowed || !isTrackedPath(window.location.pathname)) return;
    window.gtag("event", name, params);
  } catch (err) {
    console.error("[analytics] 이벤트 전송 실패", name, err);
  }
}

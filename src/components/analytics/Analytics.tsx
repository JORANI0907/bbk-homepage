"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminProvider";
import {
  GA_MEASUREMENT_ID,
  NAVER_ANALYTICS_ID,
  configureGa,
  isAnalyticsAllowed,
  setAnalyticsAllowed,
  isAnalyticsEnabled,
  isTrackedPath,
  trackEvent,
} from "@/lib/analytics";

function sendGaPageView(pathname: string): void {
  try {
    configureGa();
    window.gtag?.("event", "page_view", {
      // 쿼리·해시에 손님 입력이 실릴 수 있어(예: /quick-inquiry?query=...) 주소는 경로까지만 보낸다
      page_location: `${window.location.origin}${pathname}`,
      page_path: pathname,
      page_title: document.title,
    });
  } catch (err) {
    console.error("[analytics] GA page_view 실패", err);
  }
}

/** 네이버 공식 기본 스니펫: wcs_add["wa"]=ID; if(window.wcs){ wcs_do(); } (확인 필요: 이동마다 재호출 방식) */
function sendNaverPageView(): boolean {
  try {
    // 쿼리가 있는 주소는 손님 입력이 실릴 수 있어 네이버에 보내지 않음(wcs_do 는 location.href 를 스스로 읽는다).
    // 확인 필요: 네이버가 URL 을 바꿔 보낼 방법이 있으면 교체. true 로 돌려 같은 경로에서 다시 시도하지 않는다.
    if (window.location.search !== "") return true;
    if (!window.wcs || !window.wcs_do) return false;
    window.wcs_add = window.wcs_add ?? {};
    window.wcs_add["wa"] = NAVER_ANALYTICS_ID;
    window.wcs_do();
    return true;
  } catch (err) {
    console.error("[analytics] 네이버 page_view 실패", err);
    return false;
  }
}

function handleLinkClick(e: MouseEvent): void {
  if (!isAnalyticsAllowed()) return;
  const target = e.target;
  if (!(target instanceof Element)) return;
  const link = target.closest("a");
  if (!link) return;
  const href = link.getAttribute("href") ?? "";
  const params = { link_location: window.location.pathname };
  if (href.startsWith("tel:")) trackEvent("phone_click", params);
  else if (href.includes("pf.kakao.com")) trackEvent("kakao_click", params);
}

export default function Analytics() {
  const pathname = usePathname();
  const { admin, loading } = useAdmin();
  const [scriptsOn, setScriptsOn] = useState(false);
  const [naverReady, setNaverReady] = useState(false);
  const gaSentPath = useRef<string | null>(null);
  const naverSentPath = useRef<string | null>(null);

  const allowed =
    isAnalyticsEnabled() && !loading && !admin && isTrackedPath(pathname);
  // 제외 경로·관리자 로그인이면 이벤트도 막고, 돌아왔을 때 page_view 가 빠지지 않게 기록을 비운다
  useEffect(() => {
    setAnalyticsAllowed(allowed);
    if (!allowed) {
      gaSentPath.current = null;
      naverSentPath.current = null;
    }
  }, [allowed]);

  // 처음 추적 대상 경로에 들어갔을 때만 스크립트를 붙인다(/admin 직행이면 붙이지 않음)
  if (allowed && !scriptsOn) setScriptsOn(true);

  // 이동마다 page_view 1건 (같은 경로 중복 방지)
  useEffect(() => {
    if (!allowed || !scriptsOn || !pathname) return;
    if (GA_MEASUREMENT_ID && gaSentPath.current !== pathname) {
      gaSentPath.current = pathname;
      sendGaPageView(pathname);
    }
    if (NAVER_ANALYTICS_ID && naverSentPath.current !== pathname) {
      if (sendNaverPageView()) naverSentPath.current = pathname;
    }
  }, [allowed, scriptsOn, naverReady, pathname]);

  // 전화·카카오 클릭
  useEffect(() => {
    if (!scriptsOn) return;
    document.addEventListener("click", handleLinkClick);
    return () => document.removeEventListener("click", handleLinkClick);
  }, [scriptsOn]);

  if (!isAnalyticsEnabled() || !scriptsOn) return null;

  return (
    <>
      {GA_MEASUREMENT_ID && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
      )}
      {NAVER_ANALYTICS_ID && (
        <Script
          src="https://wcs.naver.net/wcslog.js"
          strategy="afterInteractive"
          onReady={() => setNaverReady(true)}
        />
      )}
    </>
  );
}

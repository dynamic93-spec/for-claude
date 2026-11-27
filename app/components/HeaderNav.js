"use client";

// 상단 메뉴: 지금 보고 있는 섹션의 탭을 '눌린 상태'로 표시하고,
// 스크롤 위치에 맞춰 주소창의 #해시도 함께 바꾼다 (맨 위로 올라가면 해시 제거).
import { useEffect, useRef, useState } from "react";

const LINKS = [
  { id: "about", label: "행사 소개" },
  { id: "stats", label: "신청 현황" },
  { id: "keynote", label: "키노트" },
  { id: "meetup", label: "1:1 밋업" },
  { id: "partners", label: "참여 기업·기관" },
  { id: "program", label: "프로그램" },
];
// 메뉴에는 없지만 주소 갱신 기준이 되는 섹션 (해당 위치에서는 탭 강조 없음)
const EXTRA = ["apply"];
const IDS = [...LINKS.map((l) => l.id), ...EXTRA];

export default function HeaderNav({ applyUrl }) {
  const [active, setActive] = useState("");
  // 모바일 메뉴(☰) 열림 여부
  const [open, setOpen] = useState(false);
  // 탭 클릭으로 부드럽게 이동하는 동안에는 중간 섹션으로 표시가 튀지 않게 고정
  const lockUntil = useRef(0);
  // 탭으로 이동한 섹션 (짧은 섹션이라도 도착 직후엔 그 탭을 유지)
  const clicked = useRef("");

  useEffect(() => {
    let frame = 0;
    const current = () => {
      // 화면 위쪽 35% 지점을 지난 마지막 섹션을 현재 섹션으로 본다
      const line = window.innerHeight * 0.35;
      const c = clicked.current && document.getElementById(clicked.current);
      if (c) {
        const top = c.getBoundingClientRect().top;
        if (top > -40 && top < 160) return clicked.current;
        clicked.current = "";
      }
      let id = "";
      for (const s of IDS) {
        const el = document.getElementById(s);
        if (el && el.getBoundingClientRect().top <= line) id = s;
      }
      // 페이지 맨 끝에 닿으면 마지막 섹션으로
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        id = IDS[IDS.length - 1];
      }
      return id;
    };
    const sync = () => {
      frame = 0;
      if (Date.now() < lockUntil.current) return;
      const id = current();
      setActive(id);
      const want = id ? `#${id}` : "";
      if (window.location.hash !== want) {
        const url = window.location.pathname + window.location.search + want;
        window.history.replaceState(window.history.state, "", url);
      }
    };
    let settle = 0;
    const onScroll = () => {
      if (Date.now() < lockUntil.current) {
        // 클릭 이동 중: 스크롤이 멈출 때까지 고정을 연장하고, 멈춘 뒤 한 번 맞춘다
        lockUntil.current = Math.max(lockUntil.current, Date.now() + 150);
        clearTimeout(settle);
        settle = setTimeout(sync, lockUntil.current - Date.now() + 20);
        return;
      }
      if (!frame) frame = requestAnimationFrame(sync);
    };
    // 주소에 #해시를 달고 들어온 경우, 브라우저가 해당 위치로 이동한 뒤에 맞춘다
    const first = window.location.hash ? setTimeout(sync, 400) : (sync(), 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(settle);
      clearTimeout(first);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onDown = (e) => {
      if (!e.target.closest?.(".site-header")) setOpen(false);
    };
    const onResize = () => window.innerWidth > 900 && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  // 로고: 첫 화면으로 (주소의 #해시도 제거)
  const goTop = (e) => {
    e.preventDefault();
    setOpen(false);
    clicked.current = "";
    setActive("");
    lockUntil.current = Date.now() + 900;
    if (window.location.hash) {
      window.history.pushState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const go = (e, id) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    setActive(id);
    clicked.current = id;
    lockUntil.current = Date.now() + 900;
    window.history.pushState(null, "", `#${id}`);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const links = (
    LINKS.map((l) => (
      <a
        key={l.id}
        href={`#${l.id}`}
        className={active === l.id ? "is-active" : undefined}
        aria-current={active === l.id ? "location" : undefined}
        onClick={(e) => go(e, l.id)}
      >
        {l.label}
      </a>
    ))
  );

  return (
    <>
      <a href="/" className="header-home" onClick={goTop} aria-label="2026 CORI 첫 화면으로">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/tap-logo.png" alt="TAP Angel Partners" className="header-logo" />
      </a>
      <nav className="header-nav" aria-label="주요 메뉴">
        {links}
        <a className="nav-cta" href={applyUrl} target="_blank" rel="noreferrer">
          참가 신청
        </a>
        <button
          type="button"
          className={`nav-toggle${open ? " is-open" : ""}`}
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>
      <nav
        id="mobile-menu"
        className={`mobile-menu${open ? " is-open" : ""}`}
        aria-label="모바일 메뉴"
        aria-hidden={!open}
      >
        {LINKS.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            tabIndex={open ? 0 : -1}
            className={active === l.id ? "is-active" : undefined}
            aria-current={active === l.id ? "location" : undefined}
            onClick={(e) => go(e, l.id)}
          >
            {l.label}
          </a>
        ))}
      </nav>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import type { Membership } from "@/lib/presale";

function readBookmarks(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem("bookmarkedGames") || "[]"));
  } catch {
    return new Set();
  }
}

function toggleBookmark(gameDate: string) {
  const next = readBookmarks();
  if (!next.delete(gameDate)) next.add(gameDate);
  localStorage.setItem("bookmarkedGames", JSON.stringify([...next]));
  window.dispatchEvent(new Event("bookmarks-changed"));
}

function setMembership(key: Membership) {
  localStorage.setItem("membership", key);
  window.dispatchEvent(new Event("membership-changed"));
}

/** 찜한 경기와 멤버십 등급. 어느 컴포넌트에서 바꾸든(다른 탭 포함) 모두 바로 갱신된다 */
export function useBookingPrefs() {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [membership, setMembershipState] = useState<Membership>("landi_batty");

  useEffect(() => {
    function load() {
      setBookmarks(readBookmarks());
      const m = localStorage.getItem("membership");
      if (m === "landi_batty" || m === "poori" || m === "general") setMembershipState(m);
    }
    load();
    window.addEventListener("bookmarks-changed", load);
    window.addEventListener("membership-changed", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("bookmarks-changed", load);
      window.removeEventListener("membership-changed", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return { bookmarks, membership, toggleBookmark, setMembership };
}

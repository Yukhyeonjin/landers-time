import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "랜더스타임 — SSG 랜더스 예매 시계",
    short_name: "랜더스타임",
    description: "ticket.ssg.com 서버 시각, SSG 랜더스 경기 일정, 직관 준비",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#CE0E2D",
    lang: "ko",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

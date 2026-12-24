// 알림 전용 서비스 워커. 오래된 시계 화면이 남지 않도록 캐싱은 넣지 않는다
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: "window" })
      .then((tabs) => (tabs[0] ? tabs[0].focus() : self.clients.openWindow("/"))),
  );
});

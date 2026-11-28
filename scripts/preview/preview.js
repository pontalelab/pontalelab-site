/* ============================================================
   テスト環境専用スクリプト（scripts/build-preview.sh が全ページに差し込む）
   本番（pontalelab.com）には配信されない。
   ============================================================ */
(function () {
  "use strict";
  window.__PONTALE_PREVIEW__ = true;

  /* ---- お問い合わせフォーム等：Supabase Edge Function への送信を止める ---- */
  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  if (realFetch) {
    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      if (url.indexOf("/functions/v1/") !== -1) {
        console.info("[テスト環境] 送信を止めました:", url, init && init.body);
        return new Promise(function (resolve) {
          setTimeout(function () {
            resolve(new Response(JSON.stringify({ ok: true, preview: true }), {
              status: 200,
              headers: { "Content-Type": "application/json" }
            }));
          }, 400);
        });
      }
      return realFetch(input, init);
    };
  }

  /* ---- 「テスト環境」バッジ（タップ操作の邪魔をしないよう pointer-events:none） ---- */
  function showBadge() {
    if (document.getElementById("pontale-preview-badge")) return;
    var b = document.createElement("div");
    b.id = "pontale-preview-badge";
    b.textContent = "テスト環境";
    b.setAttribute("aria-hidden", "true");
    b.style.cssText = [
      "position:fixed", "left:10px", "bottom:calc(10px + env(safe-area-inset-bottom, 0px))",
      "z-index:2147483647", "pointer-events:none",
      "padding:5px 12px 5px 22px", "border-radius:999px",
      "font:700 11px/1.2 system-ui,-apple-system,'Hiragino Sans',sans-serif",
      "letter-spacing:.08em", "color:#fff",
      "background:linear-gradient(135deg,#ff7a59,#ff4d8d)",
      "box-shadow:0 4px 14px rgba(255,77,141,.45),inset 0 1px 0 rgba(255,255,255,.35)",
      "opacity:.92"
    ].join(";");
    var dot = document.createElement("span");
    dot.style.cssText = "position:absolute;left:9px;top:50%;width:7px;height:7px;margin-top:-3.5px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff";
    b.appendChild(dot);
    (document.body || document.documentElement).appendChild(b);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showBadge);
  } else {
    showBadge();
  }
})();

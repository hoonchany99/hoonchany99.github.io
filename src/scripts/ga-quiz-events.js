/* 치과 용어 퀴즈 GA4 이벤트. 퀴즈 화면이 보내는 quiz:start·quiz:complete(맞힌 수만)를 gtag로 옮겨요.
   답한 내용·문항·용어는 보내지 않아요. gtag가 없으면 아무것도 안 해요. 퀴즈 페이지에서만 인라인으로 넣어요. */
(function (w, d) {
  function ev(n, p) { if (typeof w.gtag === 'function') w.gtag('event', n, p); }
  d.addEventListener('quiz:start', function () { ev('quiz_start', {}); });
  d.addEventListener('quiz:complete', function (e) {
    var s = e && e.detail && e.detail.score;
    if (typeof s === 'number' && s >= 0 && s <= 10 && s % 1 === 0) ev('quiz_complete', { score: s });
  });
})(window, document);

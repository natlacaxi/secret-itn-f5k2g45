/* ============ SOURCES ============ */
const S = (n, u, l = "en") => ({ n, u, l });
const GN = (n, gl, hl, topic) => ({ n, l: hl.split("-")[0], gn: true,
  u: `https://news.google.com/rss${topic ? "/headlines/section/topic/" + topic : ""}?hl=${hl}&gl=${gl}&ceid=${gl}:${hl}` });

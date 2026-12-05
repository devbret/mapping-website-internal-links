export function setupHotkeys({ sizing, applySizeMode, clearHighlight }) {
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") clearHighlight();
    if (e.key === "1") sizing.setMode("degree");
    if (e.key === "2") sizing.setMode("words");
    if (e.key === "3") sizing.setMode("speed");
    if (e.key === "4") sizing.setMode("ttfb");
    if (e.key === "5") sizing.setMode("hub");
    if ("12345".includes(e.key)) applySizeMode();
  });
}

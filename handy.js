// Handy im Querformat, für alle Spiele gleich. Die Maße dafür stehen in config.js bei PHONE.
const PHONE_QUERY = window.matchMedia("(pointer: coarse) and (orientation: landscape) and (max-height: 500px)");
const PHONE = PHONE_QUERY.matches; // gilt, bis die Seite neu lädt

// Mehr als doppelte Auflösung sieht man am Handy nicht, sie kostet nur Tempo.
const screenDensity = () => (PHONE ? Math.min(2, window.devicePixelRatio || 1) : window.devicePixelRatio || 1);

function fitField(canvas, width, height) {
  canvas.style.aspectRatio = `${width} / ${height}`;
  document.documentElement.style.setProperty("--ratio", width / height);
}

// Wurde das Handy gedreht, passt das Spielfeld erst nach dem Neuladen wieder.
// Mitten im Spiel passiert nichts, erst beim nächsten Start.
let gameStarted = false;
function reloadIfTurned() {
  gameStarted = true;
  if (PHONE_QUERY.matches === PHONE) return false;
  location.reload();
  return true;
}

{
  const below = document.getElementById("below");
  const hasField = Boolean(document.getElementById("game"));
  if (hasField) {
    PHONE_QUERY.addEventListener("change", () => {
      if (!gameStarted && PHONE_QUERY.matches !== PHONE) location.reload();
    });
    const turn = document.createElement("p");
    turn.id = "turn";
    turn.textContent = "Quer geht es besser: Dreh dein Handy.";
    document.body.append(turn);
  }
  // Am iPhone gibt es kein Vollbild für Webseiten, dort fehlt der Knopf.
  if (document.fullscreenEnabled) {
    const full = document.createElement("button");
    full.id = "full";
    full.type = "button";
    full.textContent = "⛶";
    full.setAttribute("aria-label", "Vollbild");
    full.addEventListener("click", () => {
      const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      change.catch(() => {});
    });
    below.append(full);
  }
}

// Handy, für alle Spiele gleich: Querformat, Vollbild und das Fenster für Chat und Beschreibung.
// Die Maße fürs Querformat stehen in config.js bei PHONE.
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

// Fenster über dem Spiel. Solange es offen ist, steht das Spiel still.
const panel = document.createElement("dialog");
const panelOpen = () => panel.open;

{
  panel.id = "panel";
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "✕";
  close.setAttribute("aria-label", "Schließen");
  close.addEventListener("click", () => panel.close());
  const content = document.createElement("div");
  panel.append(close, content);
  document.body.append(panel);

  // Der Inhalt wird nur ausgeborgt und kommt beim Schließen an seinen Platz zurück.
  let giveBack = null;
  function openPanel(part, atEnd) {
    if (panel.open) return;
    const place = document.createComment("");
    part.replaceWith(place);
    content.replaceChildren(part);
    giveBack = () => place.replaceWith(part);
    panel.setAttribute("aria-labelledby", part.querySelector("h2").id);
    panel.showModal();
    content.scrollTop = atEnd ? content.scrollHeight : 0;
  }
  panel.addEventListener("close", () => {
    giveBack();
    const list = document.getElementById("chat-list");
    if (list) list.scrollTop = list.scrollHeight;
  });
  // Tippen neben das Fenster schließt es auch
  panel.addEventListener("click", (e) => { if (e.target === panel) panel.close(); });

  const sound = document.getElementById("sound");
  function addButton(id, icon, label, onClick) {
    const button = document.createElement("button");
    button.id = id;
    button.type = "button";
    button.className = "open-panel";
    button.textContent = icon;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    sound.before(button);
  }
  const chat = document.getElementById("chat");
  if (chat) addButton("talk", "💬", "Was die Leute sagen", () => openPanel(chat, true));
  const about = document.querySelector(".about");
  const showAbout = () => {
    about.querySelector("details").open = true; // hier ist Platz für den ganzen Text
    openPanel(about);
  };
  addButton("info", "ℹ️", "Worum es geht", showAbout);

  // Im Hochformat auch auf der Startkarte. Die Karte entsteht erst in game.js.
  window.addEventListener("load", () => {
    const start = document.querySelector(".card > button:last-child, .card > .actions");
    if (!start) return;
    const link = document.createElement("button");
    link.type = "button";
    link.className = "about-link";
    link.textContent = "Worum es geht";
    link.addEventListener("click", showAbout);
    start.before(link);
  });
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

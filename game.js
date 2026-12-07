const launcher = document.querySelector("#launcher");
const game = document.querySelector("#game");
const play = document.querySelector("#play");
const status = document.querySelector("#status");

function fitGameViewport() {
  const viewport = window.visualViewport;
  const height = viewport && viewport.scale === 1 ? viewport.height : window.innerHeight;
  game.style.height = Math.max(1, Math.floor(height) - 36) + "px";
}

async function loadArtwork() {
  const image = new Image();
  image.src = new URL("edo-chapter-scenes.png", window.location.href);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const artwork = new Uint8Array(8 + pixels.length);
  const header = new DataView(artwork.buffer);
  header.setInt32(0, canvas.width);
  header.setInt32(4, canvas.height);
  artwork.set(pixels, 8);
  return artwork;
}

play.addEventListener("click", async () => {
  if (play.dataset.reload) {
    window.location.reload();
    return;
  }

  play.disabled = true;
  status.textContent = "Loading the game…";

  const compact = window.matchMedia("(max-width: 1100px), (pointer: coarse)").matches;
  try {
    document.body.classList.toggle("compact", compact);
    const properties = ["bronzeStool.browser=true"];
    if (compact) {
      properties.push("bronzeStool.compact=true");
      fitGameViewport();
      window.addEventListener("resize", fitGameViewport);
      window.visualViewport?.addEventListener("resize", fitGameViewport);
    }
    const [, artwork] = await Promise.all([
      cheerpjInit({
        version: 17,
        javaProperties: properties,
        enableInputMethods: compact,
        natives: {
          async Java_DesktopUI_browserViewport() {
            return (game.clientWidth << 16) | game.clientHeight;
          }
        }
      }),
      loadArtwork()
    ]);
    cheerpOSAddStringFile("/str/edo-chapter-scenes.rgba", artwork);
    launcher.hidden = true;
    game.hidden = false;
    cheerpjCreateDisplay(-1, -1, game);
    const jar = new URL("bronze-stool-fit.jar", window.location.href);
    const exitCode = await cheerpjRunJar("/app" + jar.pathname);
    status.textContent = exitCode === 0 ? "" : "The game closed unexpectedly.";
  } catch (error) {
    console.error(error);
    status.textContent = "The game could not load. Check your connection and try again.";
  } finally {
    window.removeEventListener("resize", fitGameViewport);
    window.visualViewport?.removeEventListener("resize", fitGameViewport);
    game.hidden = true;
    launcher.hidden = false;
    play.dataset.reload = "true";
    play.textContent = "Reload game";
    play.disabled = false;
  }
});

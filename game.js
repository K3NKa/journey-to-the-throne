const launcher = document.querySelector("#launcher");
const game = document.querySelector("#game");
const play = document.querySelector("#play");
const status = document.querySelector("#status");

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

  try {
    const compact = window.matchMedia("(max-width: 860px), (pointer: coarse)").matches;
    document.body.classList.toggle("compact", compact);
    const properties = ["bronzeStool.browser=true"];
    if (compact) {
      properties.push(
        "bronzeStool.compact=true",
        "bronzeStool.width=" + document.documentElement.clientWidth,
        "bronzeStool.height=" + Math.floor(window.innerHeight - 36)
      );
    }
    const [, artwork] = await Promise.all([
      cheerpjInit({
        version: 17,
        javaProperties: properties
      }),
      loadArtwork()
    ]);
    cheerpOSAddStringFile("/str/edo-chapter-scenes.rgba", artwork);
    launcher.hidden = true;
    game.hidden = false;
    cheerpjCreateDisplay(-1, -1, game);
    const jar = new URL("bronze-stool-mobile.jar", window.location.href);
    const exitCode = await cheerpjRunJar("/app" + jar.pathname);
    status.textContent = exitCode === 0 ? "" : "The game closed unexpectedly.";
  } catch (error) {
    console.error(error);
    status.textContent = "The game could not load. Check your connection and try again.";
  } finally {
    game.hidden = true;
    launcher.hidden = false;
    play.dataset.reload = "true";
    play.textContent = "Reload game";
    play.disabled = false;
  }
});

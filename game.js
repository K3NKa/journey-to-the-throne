const launcher = document.querySelector("#launcher");
const game = document.querySelector("#game");
const play = document.querySelector("#play");
const status = document.querySelector("#status");

play.addEventListener("click", async () => {
  if (play.dataset.reload) {
    window.location.reload();
    return;
  }

  play.disabled = true;
  status.textContent = "Loading the game…";

  try {
    await cheerpjInit({
      version: 17,
      javaProperties: ["bronzeStool.browser=true"]
    });
    launcher.hidden = true;
    game.hidden = false;
    cheerpjCreateDisplay(-1, -1, game);
    const jar = new URL("bronze-stool.jar", window.location.href);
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

import { initNavigation } from "./modules/navigation.js";
import { initPlayer } from "./modules/player/audio-player.js";
import { initPlaylists } from "./modules/library/playlist.js";
import { initSearch } from "./modules/library/search.js";
import { initGoogleDrive } from "./modules/drive/google-drive.js";
import { initLyrics } from "./modules/lyrics/lyrics.js";

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initPlayer();
  initPlaylists();
  initSearch();
  initGoogleDrive();
  initLyrics();
});

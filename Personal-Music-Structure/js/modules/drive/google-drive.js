
import { GOOGLE_CLIENT_ID, GOOGLE_DRIVE_SCOPE } from "../../config.js";

let tokenClient = null;
let accessToken = null;
let currentAudioUrl = null;

// เชื่อมต่อ Google Drive
export function initializeGoogleDrive() {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error("ไม่พบ Google Identity Services"));
      return;
    }

    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: GOOGLE_DRIVE_SCOPE,
      callback: (response) => {
        if (response.error) {
          reject(response);
          return;
        }

        accessToken = response.access_token;
        resolve(accessToken);
      }
    });

    tokenClient.requestAccessToken();
  });
}

// ดึงรายชื่อเพลงจาก Drive
export async function getDriveSongs() {
  if (!accessToken) {
    throw new Error("กรุณาเชื่อมต่อ Google Drive ก่อน");
  }

  const query = encodeURIComponent(
    "trashed = false and mimeType contains 'audio/'"
  );

  const url =
    `https://www.googleapis.com/drive/v3/files` +
    `?q=${query}` +
    `&fields=files(id,name,mimeType,thumbnailLink)` +
    `&pageSize=100`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    throw new Error("ไม่สามารถอ่านรายชื่อเพลงจาก Drive ได้");
  }

  const data = await response.json();
  return data.files || [];
}

// โหลดเพลง
export async function playDriveSong(fileId) {
  if (!accessToken) {
    throw new Error("กรุณาเชื่อมต่อ Google Drive ก่อน");
  }

  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("ไม่สามารถโหลดเพลงได้");
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

// เล่นเพลง
async function playSong(song) {
  const audio = document.getElementById("audio-element");

  const playButton = document.getElementById("play-pause");
  const nowPlaying = document.getElementById("now-playing");
  const nowArtist = document.getElementById("now-artist");

  try {
    const url = await playDriveSong(song.id);

    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
    }

    currentAudioUrl = url;
    audio.src = url;

    await audio.play();

    if (nowPlaying) {
      nowPlaying.textContent = song.name.replace(/\.[^/.]+$/, "");
    }

    if (nowArtist) {
      nowArtist.textContent = "Google Drive";
    }

    if (playButton) {
      playButton.textContent = "Ⅱ";
    }

  } catch (error) {
    console.error("Play error:", error);
    alert("ไม่สามารถเล่นเพลงได้");
  }
}

// แสดงรายการเพลงแบบแถว
function renderSongs(songs) {
  const trackList = document.getElementById("track-list");

  if (!trackList) return;

  trackList.innerHTML = "";

  songs.forEach((song) => {
    const item = document.createElement("div");
    item.className = "track-item";

    const icon = document.createElement("div");
    icon.className = "track-icon";
    icon.textContent = "♫";

    const name = document.createElement("div");
    name.className = "track-name";
    name.textContent = song.name.replace(/\.[^/.]+$/, "");

    const play = document.createElement("button");
    play.className = "track-play";
    play.type = "button";
    play.textContent = "▶";
    play.setAttribute("aria-label", "เล่นเพลง");

    // ปุ่มสามเหลี่ยม
    play.addEventListener("click", (event) => {
      event.stopPropagation();
      playSong(song);
    });

    // คลิกแถวเพลงเพื่อเล่น
    item.addEventListener("click", () => {
      playSong(song);
    });

    item.append(icon, name, play);
    trackList.appendChild(item);
  });

  const count = document.getElementById("track-count");

  if (count) {
    count.textContent = `${songs.length} เพลง`;
  }
}

// เริ่มต้นระบบ Google Drive
export function initGoogleDrive() {
  const connectButton = document.getElementById("connect-drive");
  const status = document.getElementById("connection-status");

  if (!connectButton) return;

  connectButton.addEventListener("click", async () => {
    try {
      connectButton.disabled = true;
      connectButton.textContent = "กำลังเชื่อมต่อ...";

      await initializeGoogleDrive();

      const songs = await getDriveSongs();

      renderSongs(songs);

      if (status) {
        status.textContent = "เชื่อมต่อ Google Drive แล้ว";
      }

      connectButton.textContent = "เชื่อมต่อแล้ว";

    } catch (error) {
      console.error("Google Drive error:", error);

      if (status) {
        status.textContent = error.message;
      }

      connectButton.textContent = "เชื่อมต่อ Drive";

    } finally {
      connectButton.disabled = false;
    }
  });
}

// ยกเลิกการเชื่อมต่อ
export function disconnectGoogleDrive() {
  if (accessToken) {
    google.accounts.oauth2.revoke(accessToken);
  }

  accessToken = null;
}

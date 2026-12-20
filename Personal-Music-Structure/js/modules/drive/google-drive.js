
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_DRIVE_SCOPE
} from "../../config.js";

let accessToken = null;
let tokenClient = null;
let audioUrl = null;

function waitForGoogle() {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const timer = setInterval(() => {
      if (window.google?.accounts?.oauth2) {
        clearInterval(timer);
        resolve();
      }

      attempts++;

      if (attempts >= 100) {
        clearInterval(timer);
        reject(new Error("โหลด Google Identity Services ไม่สำเร็จ"));
      }
    }, 100);
  });
}

function connectGoogleDrive() {
  return new Promise(async (resolve, reject) => {
    try {
      await waitForGoogle();

      tokenClient = window.google.accounts.oauth2.initTokenClient({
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
    } catch (error) {
      reject(error);
    }
  });
}

export async function getDriveSongs() {
  if (!accessToken) {
    throw new Error("กรุณาเชื่อมต่อ Google Drive ก่อน");
  }

  let songs = [];
  let pageToken = null;

  do {
    const params = new URLSearchParams({
      q: "trashed = false and mimeType contains 'audio/'",
      fields: "nextPageToken,files(id,name,mimeType)",
      pageSize: "100"
    });

    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    if (!response.ok) {
      throw new Error("ไม่สามารถอ่านรายชื่อเพลงจาก Drive ได้");
    }

    const data = await response.json();
    songs = songs.concat(data.files || []);
    pageToken = data.nextPageToken;

  } while (pageToken);

  return songs;
}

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

  if (audioUrl) {
    URL.revokeObjectURL(audioUrl);
  }

  audioUrl = URL.createObjectURL(blob);
  return audioUrl;
}

function renderSongs(songs) {
  const trackList = document.getElementById("track-list");

  if (!trackList) return;

  trackList.innerHTML = "";

  songs.forEach(song => {
    const item = document.createElement("div");
    item.className = "track-item";

    const icon = document.createElement("div");
    icon.className = "track-icon";
    icon.textContent = "♫";

    const name = document.createElement("div");
    name.className = "track-name";
    name.textContent = song.name.replace(/\.[^/.]+$/, "");

    const play = document.createElement("span");
    play.className = "track-play";
    play.textContent = "▶";

    item.append(icon, name, play);

    item.addEventListener("click", async () => {
      try {
        const url = await playDriveSong(song.id);
        const audio = document.getElementById("audio-element");

        audio.src = url;
        await audio.play();

        document.getElementById("now-playing").textContent =
          name.textContent;

      } catch (error) {
        console.error(error);
        alert("ไม่สามารถเล่นเพลงนี้ได้");
      }
    });

    trackList.appendChild(item);
  });
}

export function initGoogleDrive() {
  const connectButton = document.getElementById("connect-drive");
  const status = document.getElementById("connection-status");

  if (!connectButton) {
    console.error("ไม่พบปุ่ม connect-drive");
    return;
  }

  connectButton.addEventListener("click", async () => {
    try {
      connectButton.disabled = true;
      connectButton.textContent = "กำลังเชื่อมต่อ...";

      await connectGoogleDrive();

      const songs = await getDriveSongs();
      renderSongs(songs);

      if (status) {
        status.textContent = `เชื่อมต่อแล้ว · ${songs.length} เพลง`;
      }

      connectButton.textContent = "เชื่อมต่อแล้ว";

    } catch (error) {
      console.error("Google Drive Error:", error);

      if (status) {
        status.textContent = "เชื่อมต่อไม่สำเร็จ";
      }

      connectButton.textContent = "ลองเชื่อมต่ออีกครั้ง";
      alert(error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อ");

    } finally {
      connectButton.disabled = false;
    }
  });
}

export function disconnectGoogleDrive() {
  if (accessToken) {
    window.google?.accounts?.oauth2?.revoke(accessToken);
  }

  accessToken = null;
  tokenClient = null;

  if (audioUrl) {
    URL.revokeObjectURL(audioUrl);
    audioUrl = null;
  }
}

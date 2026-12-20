
import { GOOGLE_CLIENT_ID, GOOGLE_DRIVE_SCOPE } from "../../config.js";

let tokenClient = null;
let accessToken = null;
let currentAudioUrl = null;

// รอให้ Google Identity Services โหลดเสร็จ
function waitForGoogle() {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const check = () => {
      if (window.google?.accounts?.oauth2) {
        resolve();
        return;
      }

      attempts++;

      if (attempts >= 100) {
        reject(new Error("โหลด Google Identity Services ไม่สำเร็จ"));
        return;
      }

      setTimeout(check, 100);
    };

    check();
  });
}

// เตรียมระบบ Google OAuth
async function prepareGoogleDrive() {
  await waitForGoogle();

  if (!GOOGLE_CLIENT_ID) {
    throw new Error("กรุณาตั้งค่า Google Client ID ใน config.js");
  }

  if (!tokenClient) {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: GOOGLE_DRIVE_SCOPE,

      callback: () => {}
    });
  }
}

// ขอ Access Token
function requestAccessToken() {
  return new Promise((resolve, reject) => {
    if (!tokenClient) {
      reject(new Error("ระบบ Google Drive ยังไม่พร้อม"));
      return;
    }

    tokenClient.callback = (response) => {
      if (response.error) {
        reject(new Error(response.error_description || response.error));
        return;
      }

      accessToken = response.access_token;
      resolve(accessToken);
    };

    tokenClient.requestAccessToken();
  });
}

// โหลดรายชื่อเพลงจาก Google Drive
export async function getDriveSongs() {
  if (!accessToken) {
    throw new Error("กรุณาเชื่อมต่อ Google Drive ก่อน");
  }

  let songs = [];
  let pageToken = null;

  do {
    const params = new URLSearchParams({
      q: "trashed = false and mimeType contains 'audio/'",
      fields: "nextPageToken,files(id,name,mimeType,size)",
      pageSize: "100",
      orderBy: "name"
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
      throw new Error("อ่านรายชื่อเพลงจาก Google Drive ไม่สำเร็จ");
    }

    const data = await response.json();

    songs = songs.concat(data.files || []);
    pageToken = data.nextPageToken || null;

  } while (pageToken);

  return songs;
}

// โหลดไฟล์เพลงและสร้าง URL สำหรับเล่น
export async function playDriveSong(fileId) {
  if (!accessToken) {
    throw new Error("กรุณาเชื่อมต่อ Google Drive ก่อน");
  }

  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );

  if (!response.ok) {
    throw new Error("โหลดไฟล์เพลงไม่สำเร็จ");
  }

  const blob = await response.blob();

  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
  }

  currentAudioUrl = URL.createObjectURL(blob);

  return currentAudioUrl;
}

// แสดงรายชื่อเพลงบนหน้าเว็บ
function renderSongs(songs) {
  const trackList = document.getElementById("track-list");
  const trackCount = document.getElementById("track-count");

  if (!trackList) return;

  trackList.replaceChildren();

  if (trackCount) {
    trackCount.textContent = `${songs.length} เพลง`;
  }

  if (songs.length === 0) {
    trackList.textContent = "ไม่พบไฟล์เพลงใน Google Drive";
    return;
  }

  trackList.classList.remove("empty");

  songs.forEach((song) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "track-item";
    item.textContent = song.name;
    item.dataset.fileId = song.id;

    item.addEventListener("click", async () => {
      try {
        const audio = document.getElementById("audio-element");

        if (!audio) {
          throw new Error("ไม่พบเครื่องเล่นเสียง");
        }

        item.disabled = true;

        const url = await playDriveSong(song.id);

        audio.src = url;
        await audio.play();

        const nowPlaying = document.getElementById("now-playing");
        if (nowPlaying) {
          nowPlaying.textContent = song.name;
        }

      } catch (error) {
        alert(error.message);
      } finally {
        item.disabled = false;
      }
    });

    trackList.appendChild(item);
  });
}

// ฟังก์ชันหลักที่ app.js เรียกใช้งาน
export function initGoogleDrive() {
  const connectButton = document.getElementById("connect-drive");
  const status = document.getElementById("connection-status");

  if (!connectButton) {
    console.error("ไม่พบปุ่ม connect-drive");
    return;
  }

  // เตรียม OAuth ล่วงหน้า
  prepareGoogleDrive().catch((error) => {
    console.error(error);
    if (status) status.textContent = error.message;
  });

  connectButton.addEventListener("click", async () => {
    try {
      connectButton.disabled = true;
      connectButton.textContent = "กำลังเชื่อมต่อ...";

      await prepareGoogleDrive();
      await requestAccessToken();

      if (status) {
        status.textContent = "เชื่อมต่อ Google Drive แล้ว";
      }

      connectButton.textContent = "โหลดเพลงจาก Drive";

      const songs = await getDriveSongs();
      renderSongs(songs);

    } catch (error) {
      console.error(error);

      if (status) {
        status.textContent = `เกิดข้อผิดพลาด: ${error.message}`;
      }

      connectButton.textContent = "เชื่อมต่อ Drive";

    } finally {
      connectButton.disabled = false;
    }
  });
}

// ยกเลิกการเชื่อมต่อ
export function disconnectGoogleDrive() {
  if (accessToken && window.google?.accounts?.oauth2) {
    window.google.accounts.oauth2.revoke(accessToken);
  }

  accessToken = null;
  tokenClient = null;

  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = null;
  }
}


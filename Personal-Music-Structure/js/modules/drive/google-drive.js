
import { GOOGLE_CLIENT_ID, GOOGLE_DRIVE_SCOPE } from "../../config.js";

let tokenClient = null;
let accessToken = null;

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

export function disconnectGoogleDrive() {
  if (accessToken) {
    google.accounts.oauth2.revoke(accessToken);
  }

  accessToken = null;
}

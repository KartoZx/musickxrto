import { GOOGLE_CLIENT_ID, GOOGLE_DRIVE_SCOPE } from "../../config.js";

export function initGoogleDrive() {
  const button = document.getElementById("connect-drive");
  const status = document.getElementById("connection-status");
  button.addEventListener("click", () => {
    if (GOOGLE_CLIENT_ID.startsWith("PASTE_")) {
      status.textContent = "กรุณาใส่ Google OAuth Client ID ใน js/config.js";
      return;
    }
    status.textContent = "เตรียมเชื่อมต่อ Google Identity Services...";
    // TODO: เริ่ม OAuth token flow และเรียก Drive API v3
    console.info("Drive scope:", GOOGLE_DRIVE_SCOPE);
  });
}

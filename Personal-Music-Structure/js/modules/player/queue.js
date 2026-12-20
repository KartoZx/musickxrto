// จัดการคิวเพลง: เพลงถัดไป, เพลงก่อนหน้า, สุ่ม และเล่นซ้ำ
export const queue = {
  tracks: [],
  index: -1,
  set(tracks) { this.tracks = tracks; this.index = tracks.length ? 0 : -1; },
  current() { return this.tracks[this.index] ?? null; },
  next() { if (!this.tracks.length) return null; this.index = (this.index + 1) % this.tracks.length; return this.current(); },
  previous() { if (!this.tracks.length) return null; this.index = (this.index - 1 + this.tracks.length) % this.tracks.length; return this.current(); }
};

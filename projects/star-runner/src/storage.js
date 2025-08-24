export class Storage {
  constructor() {
    this.key = 'star-runner-highscore';
    this.settingsKey = 'star-runner-settings';
  }
  getHighScore() {
    const raw = localStorage.getItem(this.key);
    return raw ? parseInt(raw, 10) : 0;
  }
  setHighScore(score) {
    const hs = this.getHighScore();
    if (score > hs) {
      localStorage.setItem(this.key, String(score));
      return score;
    }
    return hs;
  }
  getSettings() {
    try {
      return JSON.parse(localStorage.getItem(this.settingsKey) || '{}');
    } catch { return {}; }
  }
  setSettings(obj) {
    localStorage.setItem(this.settingsKey, JSON.stringify(obj || {}));
  }
}

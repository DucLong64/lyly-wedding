-- Thời gian lưu dạng epoch giây (INTEGER). ip_hash = SHA-256(ip + salt), không lưu IP gốc.
CREATE TABLE rsvps (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  guests     INTEGER NOT NULL DEFAULT 0,          -- số người tham dự (0 nếu không đi)
  side       TEXT    NOT NULL CHECK (side IN ('groom','bride')),
  attending  INTEGER NOT NULL CHECK (attending IN (0,1)),
  note       TEXT,
  ip_hash    TEXT    NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_rsvps_ip_time ON rsvps (ip_hash, created_at);

CREATE TABLE wishes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  message    TEXT    NOT NULL,
  hidden     INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0,1)),
  ip_hash    TEXT    NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_wishes_ip_time ON wishes (ip_hash, created_at);
CREATE INDEX idx_wishes_visible ON wishes (hidden, id);

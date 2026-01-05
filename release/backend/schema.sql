DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id TEXT PRIMARY KEY, -- This will be the encrypted_yw_id
  email TEXT,
  name TEXT,
  role TEXT DEFAULT 'client', -- client, technician, admin
  phone_number TEXT,
  location TEXT,
  avatar TEXT,
  is_2fa_enabled INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

DROP TABLE IF EXISTS requests;
CREATE TABLE requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, in_progress, completed, cancelled
  priority TEXT DEFAULT 'medium', -- low, medium, high, critical
  location TEXT NOT NULL,
  contact_phone TEXT,
  contact_email TEXT,
  preferred_time TEXT,
  proposed_time TEXT,
  is_time_confirmed INTEGER DEFAULT 0,
  client_sign_off INTEGER DEFAULT 0,
  completion_notes TEXT,
  technician_notes TEXT,
  technician_id TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (technician_id) REFERENCES users(id)
);

DROP TABLE IF EXISTS request_media;
CREATE TABLE request_media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL,
  type TEXT NOT NULL, -- image, video
  url TEXT NOT NULL,
  status TEXT DEFAULT 'completed', -- pending, processing, completed, failed
  transcoded_url TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (request_id) REFERENCES requests(id) ON DELETE CASCADE
);

DROP TABLE IF EXISTS notifications;
CREATE TABLE notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info', -- info, success, warning, error
  is_read INTEGER DEFAULT 0,
  link TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

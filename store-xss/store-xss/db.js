const sqlite3 = require('sqlite3').verbose();

// إنشاء/فتح قاعدة البيانات
const db = new sqlite3.Database('./store.db');

// إنشاء الجداول عند أول تشغيل
db.serialize(() => {
  // جدول المنتجات
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    image TEXT NOT NULL,
    description TEXT
  )`);

  // جدول التعليقات - هنا تُخزَّن الثغرة بدون تعقيم
  db.run(`CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    name TEXT,
    body TEXT,          -- هذا الحقل هو مصدر الثغرة: يُخزَّن خام ويُعرض خام
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // إدخال منتجات تجريبية (مرة واحدة فقط)
  db.get(`SELECT COUNT(*) as c FROM products`, (err, row) => {
    if (row && row.c === 0) {
      db.run(`INSERT INTO products (name, price, image, description) VALUES
        ('تيشيرت كلاسيك', '25$', 'https://picsum.photos/400/400?1', 'قطن 100% مريح'),
        ('جاكيت شتوي', '75$', 'https://picsum.photos/400/400?2', 'دفء عالي الجودة'),
        ('بنطال جينز', '45$', 'https://picsum.photos/400/400?3', 'مقاسات متعددة'),
        ('حذاء رياضي', '60$', 'https://picsum.photos/400/400?4', 'خفيف ومتين')`);
    }
  });
});

module.exports = db;
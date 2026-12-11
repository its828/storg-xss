const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// إعدادات العرض والمحركات
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// الصفحة الرئيسية - عرض كل المنتجات
app.get('/', (req, res) => {
  db.all(`SELECT * FROM products`, (err, products) => {
    res.render('index', { products: products || [] });
  });
});

// صفحة منتج واحد - عرض التعليقات (مكان تنفيذ الثغرة)
app.get('/product/:id', (req, res) => {
  const id = req.params.id;
  db.get(`SELECT * FROM products WHERE id = ?`, [id], (err, product) => {
    if (!product) return res.status(404).send('غير موجود');
    // جلب التعليقات - تُمرَّر كما هي بدون تعقيم
    db.all(`SELECT * FROM comments WHERE product_id = ? ORDER BY id DESC`, [id], (err, comments) => {
      res.render('product', { product, comments: comments || [] });
    });
  });
});

// استقبال تعليق جديد - هنا تُخزَّن الحمولة خاماً
app.post('/comment/:id', (req, res) => {
  const productId = req.params.id;
  const { name, body } = req.body;
  // تخزين مباشر بدون أي تنقية -> Stored XSS
  db.run(`INSERT INTO comments (product_id, name, body) VALUES (?, ?, ?)`,
    [productId, name, body], () => {
      res.redirect(`/product/${productId}`);
    });
});

// تشغيل الخادم
app.listen(PORT, () => {
  console.log(`الخادم يعمل على المنفذ ${PORT}`);
});
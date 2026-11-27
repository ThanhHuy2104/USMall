import bcrypt from 'bcrypt';
import pool from './src/config/db.js';

const users = [
    ['admin', 'Quản trị USMall'],
    ['user1', 'Minh Anh'],
    ['user2', 'Hoàng Nam'],
    ['user3', 'Thu Trang'],
    ['user4', 'Gia Huy'],
    ['user5', 'Bảo Ngọc'],
];

// Mỗi người bán có ba sản phẩm. Giá tính bằng đồng.
const catalog = [
    ['user1', 'Điện thoại', [
        ['Điện thoại Nova Mini', 'Màn hình nhỏ gọn, bộ nhớ 64 GB.', 3290000, 12],
        ['Điện thoại Nova Plus', 'Màn hình 6,5 inch, bộ nhớ 128 GB.', 4690000, 8],
        ['Điện thoại An Việt 4G', 'Bàn phím lớn, hỗ trợ hai SIM.', 690000, 20],
    ]],
    ['user2', 'Phụ kiện', [
        ['Cáp sạc USB-C', 'Cáp bọc dù dài 1,5 m.', 89000, 40],
        ['Tai nghe không dây', 'Hộp sạc nhỏ gọn, có micro.', 349000, 18],
        ['Giá đỡ điện thoại', 'Chân gập điều chỉnh được góc nhìn.', 75000, 25],
    ]],
    ['user3', 'Sách', [
        ['Nhập môn lập trình', 'Bài tập cơ bản dành cho người mới.', 125000, 16],
        ['Bữa cơm gia đình', 'Tập hợp 30 thực đơn dễ nấu.', 98000, 22],
        ['Sài Gòn qua ô cửa', 'Tản văn về những góc phố quen.', 85000, 11],
    ]],
    ['user4', 'Gia dụng', [
        ['Bình giữ nhiệt 500 ml', 'Thân inox, nắp vặn kín.', 169000, 18],
        ['Đèn bàn đọc sách', 'Ba mức sáng và cần đèn linh hoạt.', 215000, 10],
        ['Hộp cơm hai tầng', 'Có ngăn riêng cho cơm và thức ăn.', 119000, 14],
    ]],
    ['user5', 'Thời trang', [
        ['Áo thun trắng', 'Áo cotton cổ tròn, cỡ M.', 149000, 30],
        ['Túi vải đeo vai', 'Túi canvas có ngăn nhỏ bên trong.', 79000, 24],
        ['Mũ lưỡi trai', 'Mũ màu xanh đậm, có dây chỉnh cỡ.', 99000, 15],
    ]],
];

async function seed(connection) {
  const accounts = new Map();
  for (const [account, name] of users) {
    const passwordHash = await bcrypt.hash('USMallDemo123!', 10);
    const [result] = await connection.execute(
      'INSERT INTO users (email, full_name, password_hash, role) VALUES (?, ?, ?, ?)',
      [`${account}@usmall.test`, name, passwordHash, account === 'admin' ? 'ADMIN' : 'USER'],
    );
    accounts.set(account, { id: result.insertId, name });
  }

  const products = new Map();
  for (const [seller, category, items] of catalog) {
    const sellerId = accounts.get(seller).id;
    const [categoryRow] = await connection.execute(
      'INSERT INTO categories (name) VALUES (?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
      [category],
    );
    for (const [name, description, price, stock] of items) {
      const [product] = await connection.execute(
        `INSERT INTO products (seller_id, category_id, name, description, price, stock, image_url)
         VALUES (?, ?, ?, ?, ?, ?, '')`,
        [sellerId, categoryRow.insertId, name, description, price, stock],
      );
      products.set(name, { id: product.insertId, price, sellerId });
    }
  }

  const cartItems = [
    ['user1', 'Túi vải đeo vai', 2],
    ['user1', 'Đèn bàn đọc sách', 1],
    ['user2', 'Bữa cơm gia đình', 1],
  ];
  for (const [buyer, product, quantity] of cartItems) {
    await connection.execute(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [accounts.get(buyer).id, products.get(product).id, quantity],
    );
  }

  const buyer = accounts.get('user1');
  const orders = [
    ['PENDING', [['Cáp sạc USB-C', 2], ['Giá đỡ điện thoại', 1]]],
    ['SHIPPING', [['Nhập môn lập trình', 1]]],
    ['DELIVERED', [['Bình giữ nhiệt 500 ml', 1]]],
  ];

  for (const [status, items] of orders) {
    const [firstItem] = items;
    const { sellerId } = products.get(firstItem[0]);
    const [order] = await connection.execute(
      `INSERT INTO orders (buyer_id, seller_id, recipient_name, recipient_phone, shipping_address, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [buyer.id, sellerId, buyer.name, '0900000000', '12 Đường Demo, TP.HCM', status],
    );

    for (const [name, quantity] of items) {
      const product = products.get(name);
      const [orderItem] = await connection.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [order.insertId, product.id, quantity, product.price],
      );
      if (status === 'DELIVERED') {
        await connection.execute(
          'INSERT INTO reviews (order_item_id, rating, comment) VALUES (?, ?, ?)',
          [orderItem.insertId, 5, 'Bình vừa tay, nắp kín và giữ nhiệt tốt.'],
        );
      }
    }
  }
}

try {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await seed(connection);
    await connection.commit();
    console.log('Đã tạo 1 admin, 5 user, 15 sản phẩm và dữ liệu mua hàng demo.');
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
} catch (error) {
  console.error(error.code === 'ER_DUP_ENTRY'
    ? 'Dữ liệu demo đã tồn tại hoặc trùng khóa. Không thêm dữ liệu.'
    : error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}

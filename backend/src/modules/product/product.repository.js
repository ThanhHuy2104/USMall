import pool from '../../config/db.js';

const SORT_SQL_MAP = {
  newest: 'p.id DESC',
  oldest: 'p.id ASC',
  price_asc: 'p.price ASC, p.id DESC',
  price_desc: 'p.price DESC, p.id DESC',
  name_asc: 'p.name ASC, p.id DESC',
  name_desc: 'p.name DESC, p.id DESC',
};

const PRODUCT_BASE_SELECT = `
  SELECT
    p.id,
    p.seller_id,
    u.full_name AS seller_name,
    p.category_id,
    c.name AS category_name,
    p.name,
    p.description,
    p.image_url,
    p.price,
    p.stock,
    p.is_visible
  FROM products p
  INNER JOIN users u ON u.id = p.seller_id
  INNER JOIN categories c ON c.id = p.category_id
`;

function escapeLikePattern(keyword) {
  return keyword.replace(/[!%_]/g, '!$&');
}

function mapProductRow(row) {
  const mapped = {
    id: Number(row.id),
    sellerId: Number(row.seller_id),
    sellerName: row.seller_name,
    categoryId: Number(row.category_id),
    categoryName: row.category_name,
    name: row.name,
    description: row.description ?? '',
    imageUrl: row.image_url ?? '',
    price: Number(row.price),
    stock: Number(row.stock),
    isVisible: Boolean(row.is_visible),
  };

  if (row.review_count !== undefined) {
    mapped.reviewCount = Number(row.review_count);
    mapped.averageRating = row.average_rating !== null && row.average_rating !== undefined
      ? Number(row.average_rating)
      : null;
  }

  return mapped;
}

function mapCategoryRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    productCount: Number(row.product_count ?? 0),
  };
}

// Truy vấn danh sách sản phẩm công khai theo bộ lọc, sắp xếp và phân trang.
export async function listProducts(filters = {}) {
  const {
    search,
    categoryId,
    minPrice,
    maxPrice,
    sort = 'newest',
    page = 1,
    limit = 20,
  } = filters;

  const conditions = ['p.is_visible = TRUE'];
  const params = [];

  if (search) {
    conditions.push("LOWER(p.name) LIKE LOWER(?) ESCAPE '!'");
    params.push(`%${escapeLikePattern(search)}%`);
  }

  if (categoryId !== undefined) {
    conditions.push('p.category_id = ?');
    params.push(categoryId);
  }

  if (minPrice !== undefined) {
    conditions.push('p.price >= ?');
    params.push(minPrice);
  }

  if (maxPrice !== undefined) {
    conditions.push('p.price <= ?');
    params.push(maxPrice);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const orderBy = SORT_SQL_MAP[sort] ?? SORT_SQL_MAP.newest;
  const safeLimit = Number(limit);
  const safeOffset = (Number(page) - 1) * safeLimit;

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p ${whereClause}`,
    params,
  );
  const total = Number(countRows[0]?.total ?? 0);

  const [rows] = await pool.execute(
    `${PRODUCT_BASE_SELECT} ${whereClause} ORDER BY ${orderBy} LIMIT ${safeLimit} OFFSET ${safeOffset}`,
    params,
  );

  return {
    products: rows.map(mapProductRow),
    pagination: {
      page: Number(page),
      limit: safeLimit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / safeLimit),
    },
  };
}

// Liệt kê sản phẩm do tài khoản hiện tại đăng bán kèm thống kê tổng quan của người bán.
export async function listMyProducts(sellerId, filters = {}) {
  const {
    search,
    categoryId,
    visibility = 'all',
    sort = 'newest',
  } = filters;

  const [summaryRows] = await pool.execute(
    `SELECT
       COUNT(*) AS total_products,
       COALESCE(SUM(CASE WHEN is_visible = TRUE THEN 1 ELSE 0 END), 0) AS visible_products,
       COALESCE(SUM(CASE WHEN is_visible = FALSE THEN 1 ELSE 0 END), 0) AS hidden_products,
       COALESCE(SUM(stock), 0) AS total_stock
     FROM products
     WHERE seller_id = ?`,
    [sellerId],
  );

  const conditions = ['p.seller_id = ?'];
  const params = [sellerId];

  if (visibility === 'visible') {
    conditions.push('p.is_visible = TRUE');
  } else if (visibility === 'hidden') {
    conditions.push('p.is_visible = FALSE');
  }

  if (search) {
    conditions.push("LOWER(p.name) LIKE LOWER(?) ESCAPE '!'");
    params.push(`%${escapeLikePattern(search)}%`);
  }

  if (categoryId !== undefined) {
    conditions.push('p.category_id = ?');
    params.push(categoryId);
  }

  const orderBy = SORT_SQL_MAP[sort] ?? SORT_SQL_MAP.newest;
  const [rows] = await pool.execute(
    `${PRODUCT_BASE_SELECT} WHERE ${conditions.join(' AND ')} ORDER BY ${orderBy}`,
    params,
  );

  const summaryRow = summaryRows[0] ?? {};
  return {
    products: rows.map(mapProductRow),
    summary: {
      totalProducts: Number(summaryRow.total_products ?? 0),
      visibleProducts: Number(summaryRow.visible_products ?? 0),
      hiddenProducts: Number(summaryRow.hidden_products ?? 0),
      totalStock: Number(summaryRow.total_stock ?? 0),
    },
  };
}

// Xem danh sách danh mục sản phẩm công khai kèm số lượng sản phẩm đang hiển thị.
export async function listCategories() {
  const [rows] = await pool.execute(
    `SELECT
       c.id,
       c.name,
       COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_visible = TRUE
     GROUP BY c.id, c.name
     ORDER BY c.id ASC`,
  );

  return rows.map(mapCategoryRow);
}

// Tìm một danh mục theo mã.
export async function findCategoryById(categoryId) {
  const [rows] = await pool.execute(
    `SELECT
       c.id,
       c.name,
       COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.is_visible = TRUE
     WHERE c.id = ?
     GROUP BY c.id, c.name`,
    [categoryId],
  );

  return rows.length > 0 ? mapCategoryRow(rows[0]) : null;
}

// Quản trị viên tạo danh mục sản phẩm.
export async function createCategory(name) {
  const [result] = await pool.execute(
    'INSERT INTO categories (name) VALUES (?)',
    [name],
  );

  return findCategoryById(result.insertId);
}

// Quản trị viên sửa thông tin danh mục theo mã.
export async function updateCategory(categoryId, name) {
  await pool.execute(
    'UPDATE categories SET name = ? WHERE id = ?',
    [name, categoryId],
  );

  return findCategoryById(categoryId);
}

// Đếm tất cả sản phẩm thuộc danh mục (gồm cả sản phẩm đang ẩn) để kiểm tra ràng buộc xóa.
export async function countProductsByCategoryId(categoryId) {
  const [rows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM products WHERE category_id = ?',
    [categoryId],
  );

  return Number(rows[0]?.total ?? 0);
}

// Quản trị viên xóa danh mục theo mã.
export async function deleteCategory(categoryId) {
  const [result] = await pool.execute(
    'DELETE FROM categories WHERE id = ?',
    [categoryId],
  );

  return result.affectedRows > 0;
}

// Tìm sản phẩm theo mã (không lọc trạng thái hiển thị, dùng cho quản lý và kiểm tra quyền).
export async function findProductById(productId) {
  const [rows] = await pool.execute(
    `${PRODUCT_BASE_SELECT} WHERE p.id = ?`,
    [productId],
  );

  return rows.length > 0 ? mapProductRow(rows[0]) : null;
}

// Xem thông tin chi tiết của một sản phẩm công khai theo mã (kèm thống kê đánh giá).
export async function getProduct(productId) {
  const [rows] = await pool.execute(
    `SELECT
       p.id,
       p.seller_id,
       u.full_name AS seller_name,
       p.category_id,
       c.name AS category_name,
       p.name,
       p.description,
       p.image_url,
       p.price,
       p.stock,
       p.is_visible,
       COALESCE(r_stats.review_count, 0) AS review_count,
       r_stats.average_rating
     FROM products p
     INNER JOIN users u ON u.id = p.seller_id
     INNER JOIN categories c ON c.id = p.category_id
     LEFT JOIN (
       SELECT
         oi.product_id,
         COUNT(r.order_item_id) AS review_count,
         ROUND(AVG(r.rating), 1) AS average_rating
       FROM order_items oi
       INNER JOIN reviews r ON r.order_item_id = oi.id
       GROUP BY oi.product_id
     ) r_stats ON r_stats.product_id = p.id
     WHERE p.id = ? AND p.is_visible = TRUE`,
    [productId],
  );

  return rows.length > 0 ? mapProductRow(rows[0]) : null;
}

// Người dùng đã đăng nhập đăng bán sản phẩm mới.
export async function createProduct(sellerId, product) {
  const [result] = await pool.execute(
    `INSERT INTO products (seller_id, category_id, name, description, image_url, price, stock, is_visible)
     VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)`,
    [
      sellerId,
      product.categoryId,
      product.name,
      product.description ?? '',
      product.imageUrl ?? '',
      product.price,
      product.stock ?? 0,
    ],
  );

  return findProductById(result.insertId);
}

// Người bán chỉnh sửa thông tin sản phẩm của mình.
export async function updateProduct(sellerId, productId, changes) {
  const fieldColumnMap = {
    name: 'name',
    categoryId: 'category_id',
    price: 'price',
    stock: 'stock',
    description: 'description',
    imageUrl: 'image_url',
  };

  const assignments = [];
  const params = [];

  for (const [field, column] of Object.entries(fieldColumnMap)) {
    if (Object.prototype.hasOwnProperty.call(changes, field)) {
      assignments.push(`${column} = ?`);
      const value = changes[field];
      params.push((field === 'description' || field === 'imageUrl') && value == null ? '' : value);
    }
  }

  if (assignments.length === 0) {
    return findProductById(productId);
  }

  params.push(productId, sellerId);

  await pool.execute(
    `UPDATE products SET ${assignments.join(', ')} WHERE id = ? AND seller_id = ?`,
    params,
  );

  return findProductById(productId);
}

// Ẩn hoặc hiện sản phẩm. Dùng cho người bán quản lý sản phẩm của mình hoặc quản trị viên kiểm duyệt.
export async function setProductVisibility(user, productId, isVisible) {
  const isAdmin = user?.role === 'ADMIN';
  const sql = isAdmin
    ? 'UPDATE products SET is_visible = ? WHERE id = ?'
    : 'UPDATE products SET is_visible = ? WHERE id = ? AND seller_id = ?';
  const params = isAdmin ? [Boolean(isVisible), productId] : [Boolean(isVisible), productId, user.id];

  await pool.execute(sql, params);

  return findProductById(productId);
}

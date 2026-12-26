# USMall Backend

Backend của USMall dùng Express và MySQL. API được mount dưới tiền tố `/api`; mỗi nghiệp vụ có route, controller, service và repository riêng trong `src/modules`.

## Cài đặt và chạy

Yêu cầu Node.js, npm và MySQL Server.

1. Chạy `init.sql` bằng MySQL Workbench để tạo database `usmall_db` và các bảng.
2. Từ thư mục `backend`, tạo env:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Cập nhật thông tin MySQL và secret trong `.env`:

   ```env
   PORT=3000
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_db_password
   DB_NAME=usmall_db
   ACCESS_TOKEN_SECRET=replace_with_a_long_random_secret
   JWT_REFRESH_SECRET=replace_with_another_long_random_secret
   ```

4. Cài package và chạy server:

   ```powershell
   npm install
   npm run dev
   ```

Server mặc định chạy tại `http://localhost:3000`; API bắt đầu bằng `/api`. Lệnh `npm start` chạy server không qua nodemon.

### Nạp dữ liệu demo

Sau khi tạo schema, có thể chạy một lần từ `backend`:

```powershell
node seed.js
```

Seed chỉ dành cho database trống; chạy lại sẽ có thể gặp dữ liệu trùng. Mật khẩu các tài khoản demo là `USMallDemo123!`.

## Quy trình Git

Không làm việc trực tiếp trên `develop`. Mỗi người tạo nhánh tính năng từ `develop`, đặt tên theo dạng `feature/<ten-cong-viec>`, ví dụ:

| Thành viên | Nhánh gợi ý |
| --- | --- |
| Trần Thiện Long | `feature/ai-recommendations-chatbot` |
| Hồ Hữu Nghiêm | `feature/product-search` |
| Huỳnh Thanh Huy | `feature/cart-orders` |
| Chu Bảo Minh | `feature/auth-profile` |

Các lệnh bắt đầu công việc:

```bash
git switch develop
git pull origin develop
git switch -c feature/ten-cong-viec
```

Sau khi hoàn thành, commit và push nhánh feature, tạo Pull Request vào `develop` để nhóm review rồi merge. Nếu nhóm làm việc không dùng Pull Request, cập nhật `develop` và merge nhánh feature theo quy ước chung của nhóm. Không force-push hoặc ghi đè công việc của thành viên khác.

## Cấu trúc backend

```text
backend/
├── .env.example
├── init.sql
├── seed.js
└── src/
    ├── config/db.js
    ├── middlewares/             # Auth, validate, error handling
    ├── modules/
    │   ├── ai/                  # Gợi ý sản phẩm, chatbot
    │   ├── auth/                # Signup, signin, refresh, logout
    │   ├── cart/                # Các thao tác giỏ hàng
    │   ├── order/               # Đặt hàng và trạng thái đơn
    │   ├── product/             # Sản phẩm và danh mục
    │   ├── review/              # Đánh giá
    │   └── user/                # Hồ sơ và quản trị người dùng
    ├── routes/index.js
    ├── utils/                   # JWT, AppError
    ├── validators/              # Zod schemas
    ├── app.js
    └── server.js
```

## API routes hiện có

| Prefix | Nghiệp vụ |
| --- | --- |
| `/api/auth` | Signup, signin, refresh, logout |
| `/api/products` | Danh sách/chi tiết sản phẩm, danh mục, quản lý sản phẩm |
| `/api/users` | Hồ sơ cá nhân và danh sách người dùng cho admin |
| `/api/cart` | Xem, thêm, sửa, xóa sản phẩm trong giỏ |
| `/api/orders` | Đặt COD, lịch sử, chi tiết, đơn bán và cập nhật trạng thái |
| `/api/reviews` | Xem và tạo đánh giá |
| `/api/ai` | Gợi ý sản phẩm |

Các route khai báo trong `*.route.js`; kiểm tra quyền và dữ liệu đầu vào bằng middleware và Zod schema tương ứng.

## Phân công backend và dữ liệu

Phân công theo project proposal. Người phụ trách cần phối hợp với thành viên frontend tương ứng để thống nhất request/response, role, mã lỗi và trạng thái loading/error.

### Trần Thiện Long — MSSV 24120373

**AI và hỗ trợ tích hợp.**

- Hoàn thiện module `src/modules/ai/`: controller, service và repository cho `POST /api/ai/recommendations`.
- Xây dựng phần backend chatbot tư vấn sản phẩm theo phạm vi đồ án. Hiện route chatbot chưa có; cần thống nhất request/response và bổ sung route, controller, service, validator tương ứng nếu triển khai.
- Đọc dữ liệu sản phẩm cần thiết để chatbot/gợi ý trả lời dựa trên thông tin có trong hệ thống; xử lý câu hỏi thiếu dữ liệu và lỗi provider.
- Đọc API key/model từ env phía backend; tuyệt đối không trả key ra response hoặc đưa key vào frontend.
- Phối hợp tích hợp và hỗ trợ kiểm tra lỗi kỹ thuật giữa các module.
- **Bàn giao:** API gợi ý và chatbot có schema, kiểm tra dữ liệu đầu vào, response ổn định, xử lý lỗi provider và không lộ secret.

### Hồ Hữu Nghiêm — MSSV 24120390

**Sản phẩm, tìm kiếm và danh mục.**

- Hoàn thiện `src/modules/product/` cho `GET /api/products`, `GET /api/products/:productId`, `GET /api/products/mine` và API quản lý sản phẩm.
- Hỗ trợ tìm theo tên, lọc danh mục và sắp xếp; kiểm tra giới hạn/pagination nếu được thống nhất trong API contract.
- Triển khai tạo, sửa và ẩn/hiện sản phẩm; người bán chỉ được sửa sản phẩm của mình, admin có quyền kiểm duyệt theo rule.
- Hoàn thiện API danh mục: đọc công khai và tạo/sửa/xóa dành cho admin.
- **Database:** phụ trách phối hợp bảng `products`, `categories`, quan hệ `seller_id`/`category_id`, ràng buộc giá/tồn kho và dữ liệu liên quan trong `init.sql`.
- **Bàn giao:** API trả cấu trúc dữ liệu thống nhất, validate đầu vào, trả 404 khi không có tài nguyên và trả 403 khi sai quyền sở hữu.
- **Tiến độ đã hoàn thành (`feature/product-search`):**
  - [x] `src/validators/product.schema.js`: bổ sung thông báo lỗi tiếng Việt và Zod schema cho path param (`positiveIdParam`), query công khai (`listProductsQuerySchema`) và query người bán (`listMyProductsQuerySchema`).
  - [x] `src/modules/product/product.repository.js`: truy vấn MySQL tham số hóa, escape ký tự wildcard cho `LIKE`, ánh xạ `price` sang số và `isVisible` sang boolean, join tên người bán/danh mục, tính `productCount` theo danh mục, tính thống kê đánh giá (`averageRating`, `reviewCount`) và thống kê sản phẩm của người bán (`summary`).
  - [x] `src/modules/product/product.service.js`: kiểm tra tồn tại tài nguyên (`404`), kiểm tra quyền sở hữu khi sửa/ẩn sản phẩm (`403`) và quyền kiểm duyệt `ADMIN`, kiểm tra trùng tên hoặc danh mục còn sản phẩm (`409`), kiểm tra giao thức `imageUrl` an toàn (`400`).
  - [x] `src/modules/product/product.controller.js`: hoàn thiện toàn bộ 10 handler:
    - `GET /api/products` (query: `search`/`q`, `categoryId`, `minPrice`, `maxPrice`, `sort` [`newest`, `oldest`, `price_asc`, `price_desc`, `name_asc`, `name_desc`], `page`, `limit`) → `{ products, pagination }`.
    - `GET /api/products/:productId` → `{ product }`.
    - `GET /api/products/mine` (query: `visibility` [`all`, `visible`, `hidden`], `search`, `categoryId`, `sort`) → `{ products, summary }`.
    - `POST /api/products`, `PATCH /api/products/:productId`, `PATCH /api/products/:productId/visibility` → `{ message, product }`.
    - `GET /api/products/categories` → `{ categories }`; `POST`/`PATCH`/`DELETE /api/products/categories` (ADMIN).

### Huỳnh Thanh Huy — MSSV 24120323

**Giỏ hàng, đơn hàng COD và đánh giá.**

- Hoàn thiện `src/modules/cart/` cho `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:productId`, `DELETE /api/cart/items/:productId`.
- Hoàn thiện `src/modules/order/` cho tạo đơn COD, danh sách đơn mua, chi tiết đơn, danh sách đơn bán, admin xem tất cả và cập nhật trạng thái.
- Đảm bảo người mua chỉ xem đơn của mình; người bán chỉ xem/cập nhật phần đơn liên quan theo quy tắc nghiệp vụ; admin có quyền toàn hệ thống.
- Hoàn thiện `src/modules/review/`: đọc đánh giá và cho phép người mua đánh giá sản phẩm trong đơn đã giao; không tạo đánh giá trùng cho cùng order item.
- **Database:** phụ trách phối hợp `cart_items`, `orders`, `order_items`, `reviews`, quan hệ khóa ngoại và transaction khi tạo đơn/giảm tồn kho.
- **Bàn giao:** đặt COD và thay đổi dữ liệu đơn có transaction phù hợp, kiểm tra quantity/stock, trạng thái hợp lệ và quyền truy cập.

### Chu Bảo Minh — MSSV 24120379

**Tài khoản, xác thực và phân quyền.**

- Hoàn thiện `src/modules/auth/` cho `POST /api/auth/signup`, `/signin`, `/refresh`, `/logout`; hash mật khẩu bằng bcrypt và tạo/kiểm tra JWT.
- Hoàn thiện `src/modules/user/` cho hồ sơ cá nhân (`GET/PATCH /api/users/me`) và danh sách người dùng dành cho admin.
- Thiết kế refresh session/cookie an toàn, cấu hình `httpOnly`, `secure` theo môi trường, `sameSite` phù hợp; frontend dùng `withCredentials`.
- **Database:** phụ trách phối hợp bảng `users`, unique email, role và dữ liệu hồ sơ trong `init.sql`.
- **Bàn giao:** đăng ký/đăng nhập/refresh/logout, lấy/cập nhật hồ sơ và kiểm tra quyền hoạt động nhất quán; lỗi xác thực trả status/code rõ ràng.

## Quy ước tích hợp

- Đăng ký route trong module tương ứng và mount module trong `src/routes/index.js`.
- Dùng validator Zod trong `src/validators/`; không tin dữ liệu `userId` do frontend gửi, lấy user từ token đã xác minh.
- Dùng `AppError` và middleware lỗi chung để chuẩn hóa lỗi API.
- Không commit `.env`, database password, JWT secret hoặc API key. Chỉ commit `.env.example` với placeholder.
- CORS hiện cho phép `http://localhost:5173` trực tiếp trong `src/app.js`; `CLIENT_URL` trong `.env.example` chưa được đọc.

## Trạng thái

Routes, validators, schema database và cấu trúc module đã có. Một số controller/service/repository còn stub; các nhiệm vụ trên là phần cần hoàn thiện, không phải xác nhận đã xong.

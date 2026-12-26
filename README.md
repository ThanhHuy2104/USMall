# USMall

USMall là đồ án xây dựng sàn thương mại điện tử, kết nối người mua với nhà bán hàng. Dự án được chia thành frontend React/Vite và backend Express, sử dụng MySQL.

Hướng dẫn chi tiết: [Frontend](frontend/README.md) · [Backend](backend/README.md). Hai README này có cách chạy từng phần và nhiệm vụ cụ thể của từng thành viên.

## Công nghệ

- **Frontend:** React, React Router, Axios, Tailwind CSS v4 và Vite.
- **Backend:** Node.js, Express, MySQL (`mysql2`), Zod, JWT và bcrypt.
- **Database:** MySQL, schema nằm trong `backend/init.sql`.

## Cấu trúc thư mục

```text
USMall/
├── README.md
├── frontend/
│   ├── .env.example              # URL API cho frontend
│   ├── package.json
│   ├── vite.config.js            # React và Tailwind Vite plugins
│   └── src/
│       ├── assets/               # Ảnh và tài nguyên giao diện
│       ├── components/           # Header, Footer
│       ├── contexts/             # AuthContext
│       ├── features/
│       │   ├── admin/            # Trang quản trị
│       │   ├── auth/             # Trang và service đăng nhập/đăng ký
│       │   ├── cart/             # Giỏ hàng
│       │   ├── orders/           # Thanh toán, đơn mua, đơn bán
│       │   ├── products/         # Sản phẩm và danh mục
│       │   ├── reviews/          # Đánh giá sản phẩm
│       │   ├── users/            # Hồ sơ người dùng
│       │   └── ai/               # Gợi ý sản phẩm
│       ├── hooks/                # Hook dùng chung, gồm useAuth
│       ├── pages/                # HomePage, ErrorPage
│       ├── routes/               # AppRoutes, ProtectedRoute
│       ├── services/             # Axios API client và interceptors
│       ├── App.jsx
│       ├── index.css             # Tailwind CSS entry
│       └── main.jsx
└── backend/
    ├── .env.example              # Mẫu cấu hình backend
    ├── init.sql                  # Database và các bảng
    ├── seed.js                   # Dữ liệu demo
    └── src/
        ├── config/               # Kết nối MySQL
        ├── middlewares/          # Auth, validation, error handling
        ├── modules/              # ai, auth, cart, order, product, review, user
        ├── routes/               # Gắn API routes dưới /api
        ├── utils/                # JWT và AppError
        ├── validators/           # Zod schemas
        ├── app.js
        └── server.js
```

## Yêu cầu

- Node.js và npm.
- MySQL Server đang chạy.
- MySQL Workbench hoặc MySQL command line client để khởi tạo schema.

## Chạy backend

1. Chạy `backend/init.sql` bằng MySQL Workbench. Script tạo database `usmall_db` và các bảng cần thiết.
2. Tạo file env trong thư mục backend:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

3. Sửa `backend/.env` để khớp với MySQL trên máy. Tối thiểu cần cấu hình:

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

   Các API key/model Gemini và Groq chỉ cần khi dùng phần AI.

4. Cài package và khởi động server:

   ```powershell
   npm install
   npm run dev
   ```

Backend chạy mặc định tại `http://localhost:3000`; API có tiền tố `http://localhost:3000/api`.

### Nạp dữ liệu demo (tùy chọn)

Sau khi tạo database, chạy lệnh dưới đây từ `backend`:

```powershell
node seed.js
```

Seed dành cho database trống; chạy lại có thể báo trùng dữ liệu. Tài khoản demo được tạo với mật khẩu `USMallDemo123!`.

## Chạy frontend

Mở terminal khác và chạy:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Trong `frontend/.env`, `VITE_API_URL` mặc định là `http://localhost:3000/api`. Vite thường chạy tại `http://localhost:5173`.

Các script khác:

```powershell
npm run build
npm run preview
npm run lint
```

Backend hiện cấu hình CORS trực tiếp cho `http://localhost:5173`. Biến `CLIENT_URL` trong `backend/.env.example` chưa được backend sử dụng.

## Route chính

| Route | Mô tả | Quyền truy cập |
| --- | --- | --- |
| `/` | Trang chủ | Công khai |
| `/products` | Danh sách sản phẩm | Công khai |
| `/products/:productId` | Chi tiết sản phẩm | Công khai |
| `/categories` | Danh mục | Công khai |
| `/signin`, `/signup` | Đăng nhập, đăng ký | Công khai |
| `/profile`, `/cart`, `/checkout`, `/orders`, `/sales` | Hồ sơ, giỏ hàng và đơn hàng | `USER` hoặc `ADMIN` |
| `/products/mine` | Sản phẩm của tôi | `USER` hoặc `ADMIN` |
| `/admin/users`, `/admin/orders` | Quản trị người dùng và đơn hàng | `ADMIN` |

Backend API được nhóm theo `/api/auth`, `/api/products`, `/api/users`, `/api/reviews`, `/api/cart`, `/api/ai` và `/api/orders`.

## Phân công nhiệm vụ

Phân công dưới đây được lấy từ project proposal. Đây là phạm vi trách nhiệm dự kiến của từng thành viên, không phải báo cáo phần việc đã hoàn tất.

### Trần Thiện Long — MSSV 24120373

**Phụ trách AI và hỗ trợ nhóm.**

- **Frontend:** chatbot tư vấn sản phẩm và phần hiển thị gợi ý sản phẩm.
- **Backend:** tích hợp AI dựa trên dữ liệu sản phẩm; xử lý trường hợp thiếu dữ liệu/lỗi và giữ API key ở phía server.
- **Hỗ trợ chung:** phối hợp tích hợp, giải quyết vấn đề kỹ thuật và hỗ trợ kiểm thử.

### Hồ Hữu Nghiêm — MSSV 24120390

**Phụ trách sản phẩm và tìm kiếm.**

- **Frontend:** trang danh sách và chi tiết sản phẩm; tìm kiếm, lọc, sắp xếp.
- **Backend:** API đọc và tìm kiếm sản phẩm; đăng, sửa, ẩn sản phẩm và kiểm tra người bán có quyền sở hữu.
- **Database:** phối hợp thiết kế dữ liệu sản phẩm, danh mục và các quan hệ liên quan.
- **Đã triển khai (`feature/product-search`):**
  - [x] **Backend (`backend/src/modules/product/`, `backend/src/validators/product.schema.js`):** hoàn thiện đầy đủ 10 API sản phẩm & danh mục (tìm kiếm theo tên, lọc danh mục/khoảng giá, sắp xếp, phân trang, xem chi tiết kèm điểm đánh giá, quản lý sản phẩm của tôi kèm thống kê tồn kho, tạo/sửa sản phẩm kiểm tra chủ sở hữu, ẩn/hiện sản phẩm cho người bán và admin, CRUD danh mục cho admin) với validate Zod và mã lỗi `400/403/404/409`.
  - [x] **Frontend (`frontend/src/features/products/`, `frontend/src/components/Header.jsx`):** hoàn thiện 4 trang (`ProductsPage`, `ProductDetailPage`, `CategoriesPage`, `MyProductsPage`), service gọi API, bộ component dùng chung (`ProductVisual`, `ProductCard`, `ProductFormModal`) và thanh tìm kiếm trên Header đồng bộ URL query; đầy đủ trạng thái `loading / empty / error` và nối thao tác thêm vào giỏ hàng với `POST /api/cart/items`.

### Huỳnh Thanh Huy — MSSV 24120323

**Phụ trách giỏ hàng và đơn hàng.**

- **Frontend:** giỏ hàng, đặt hàng COD, lịch sử đơn hàng và theo dõi trạng thái.
- **Backend:** API giỏ hàng, tạo đơn COD, lấy lịch sử, cập nhật trạng thái và hỗ trợ đánh giá sau khi giao hàng.
- **Database:** thiết kế dữ liệu giỏ hàng, đơn hàng, chi tiết đơn, đánh giá và quan hệ với người dùng/sản phẩm.

### Chu Bảo Minh — MSSV 24120379

**Phụ trách tài khoản và xác thực.**

- **Frontend:** đăng ký, đăng nhập, đăng xuất và hồ sơ cá nhân.
- **Backend:** API xác thực, phiên/token và phân quyền người dùng.
- **Database:** thiết kế dữ liệu người dùng, vai trò và tài khoản.

## Trạng thái dự án

Project đã có cấu trúc giao diện, route, auth context, API client, schema database và backend chia module. Một số trang, frontend auth service và backend controller/service vẫn còn phần khung hoặc chưa nối hoàn chỉnh; các luồng mua bán chưa được triển khai đầy đủ.

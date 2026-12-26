# USMall Frontend

Frontend của USMall được xây dựng bằng React, React Router, Vite và Tailwind CSS v4. Giao diện gọi API backend thông qua Axios client tại `src/services/api.js`.

## Cài đặt và chạy

Yêu cầu Node.js và npm. Từ thư mục `frontend`, tạo env và cài dependencies:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Trong `.env`, cấu hình URL API:

```env
VITE_API_URL=http://localhost:3000/api
```

Backend cần chạy tại URL này. Vite mặc định mở frontend ở `http://localhost:5173`.

Các lệnh khác:

```powershell
npm run build
npm run preview
npm run lint
```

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

## Cấu trúc frontend

```text
src/
├── assets/                # Ảnh và tài nguyên giao diện
├── components/            # Header, Footer
├── contexts/              # AuthContext và trạng thái đăng nhập
├── features/
│   ├── admin/             # Trang quản trị
│   ├── ai/                # Gợi ý sản phẩm và giao diện AI
│   ├── auth/              # Đăng nhập, đăng ký, auth service
│   ├── cart/              # Giỏ hàng
│   ├── orders/            # Thanh toán, đơn mua, đơn bán
│   ├── products/          # Sản phẩm, danh mục, sản phẩm của tôi
│   ├── reviews/           # Hiển thị và gửi đánh giá
│   └── users/             # Hồ sơ người dùng
├── hooks/                 # useAuth
├── pages/                 # HomePage, ErrorPage
├── routes/                # AppRoutes, ProtectedRoute
├── services/              # Axios client, bearer token, refresh interceptor
├── App.jsx
├── index.css              # Tailwind entry point
└── main.jsx
```

## Phân công frontend

Phân công dưới đây theo project proposal. Mỗi người cần thống nhất API contract và giao diện dùng chung với người phụ trách backend trước khi tích hợp.

### Trần Thiện Long — MSSV 24120373

**AI và hỗ trợ tích hợp.**

- Hoàn thiện giao diện gợi ý sản phẩm trong `src/features/ai/components/Recommendations.jsx`: gửi tiêu chí gợi ý tới API và hiển thị trạng thái tải, rỗng, lỗi.
- Xây dựng giao diện chatbot tư vấn sản phẩm trong `src/features/ai/` (component hoặc trang mới được thống nhất qua `AppRoutes`). Chat gửi câu hỏi và hiển thị câu trả lời/sản phẩm liên quan từ backend.
- Không đặt API key AI trong frontend; chỉ gọi API của USMall.
- Phối hợp ghép giao diện với API và hỗ trợ kiểm thử các luồng tích hợp.
- **Bàn giao:** gợi ý và chatbot dùng được trên giao diện, xử lý lỗi và không để lộ secret.

### Hồ Hữu Nghiêm — MSSV 24120390

**Sản phẩm và tìm kiếm.**

- Hoàn thiện `src/features/products/pages/ProductsPage.jsx`: danh sách sản phẩm, tìm theo tên, lọc danh mục và sắp xếp.
- Hoàn thiện `ProductDetailPage.jsx` để xem thông tin sản phẩm, giá, tồn kho, người bán và đánh giá; liên kết thao tác mua/thêm giỏ với API.
- Hoàn thiện `CategoriesPage.jsx` để chọn danh mục và xem sản phẩm phù hợp.
- Hoàn thiện `MyProductsPage.jsx` cho người bán: xem sản phẩm của mình, tạo mới, sửa, ẩn/hiện sản phẩm và hiển thị lỗi validate/quyền sở hữu.
- **Bàn giao:** các màn hình sản phẩm gọi API backend, có loading/empty/error và cập nhật URL/query khi phù hợp.
- **Checklist bàn giao đã hoàn thành (`feature/product-search`):**
  - [x] `src/features/products/services/product.service.js`: dịch vụ gọi toàn bộ API `/api/products/*` và `POST /api/cart/items` dùng chung Axios client `src/services/api.js`, định dạng giá VNĐ và chuẩn hóa thông báo lỗi.
  - [x] `src/features/products/components/`: xây dựng `ProductVisual.jsx` (hiển thị ảnh kèm minh họa fallback theo danh mục), `ProductCard.jsx` và `ProductFormModal.jsx` (validate form và hiển thị lỗi server).
  - [x] `ProductsPage.jsx`: hiển thị danh sách sản phẩm, tìm theo tên, lọc danh mục, sắp xếp, phân trang, đồng bộ URL query (`search`, `categoryId`, `sort`, `page`) và trạng thái `loading / empty / error`.
  - [x] `ProductDetailPage.jsx`: chi tiết sản phẩm, người bán, tồn kho, chọn số lượng, nối nút **Thêm vào giỏ hàng** / **Mua ngay** với `POST /api/cart/items`, nút kiểm duyệt ẩn sản phẩm cho `ADMIN`, nhúng `ProductReviews`, `Recommendations` và danh sách sản phẩm cùng danh mục.
  - [x] `CategoriesPage.jsx`: lưới thẻ danh mục kèm số lượng sản phẩm, chọn danh mục để lọc và xem sản phẩm ngay trên trang (đồng bộ `?categoryId=`), kèm thao tác thêm/sửa/xóa danh mục cho `ADMIN`.
  - [x] `MyProductsPage.jsx`: 3 thẻ thống kê tổng quan, lọc trạng thái hiển thị (`Tất cả`, `Đang hiển thị`, `Đã ẩn`), tìm kiếm, bảng sản phẩm, tạo mới, chỉnh sửa, ẩn/hiện sản phẩm và hiển thị lỗi validate/quyền sở hữu.
  - [x] `src/components/Header.jsx`: nối thanh tìm kiếm trên Header sang `/products?search=...` và đồng bộ với URL query.

### Huỳnh Thanh Huy — MSSV 24120323

**Giỏ hàng và đơn hàng.**

- Hoàn thiện `src/features/cart/pages/CartPage.jsx`: xem giỏ, đổi số lượng, xóa sản phẩm và cập nhật tổng tiền.
- Hoàn thiện `src/features/orders/pages/CheckoutPage.jsx`: nhập thông tin nhận hàng và gửi yêu cầu tạo đơn COD.
- Hoàn thiện `OrdersPage.jsx` và `OrderDetailPage.jsx`: lịch sử mua, chi tiết đơn và trạng thái giao hàng.
- Hoàn thiện `SalesPage.jsx` để người bán xem đơn có sản phẩm của mình và cập nhật trạng thái theo backend.
- Phối hợp đánh giá sau khi đơn giao hàng với `src/features/reviews/components/ProductReviews.jsx`.
- **Bàn giao:** giỏ hàng, đặt COD, xem/theo dõi đơn và gửi đánh giá gọi đúng API; có thông báo kết quả thao tác.

### Chu Bảo Minh — MSSV 24120379

**Tài khoản và xác thực.**

- Hoàn thiện `src/features/auth/pages/SignInPage.jsx` và `SignUpPage.jsx` với validate, trạng thái gửi và thông báo lỗi/thành công.
- Hoàn thiện `src/features/auth/services/auth.service.js` để gọi API đăng nhập/đăng xuất backend.
- Hoàn thiện `src/contexts/AuthContext.jsx` và `src/hooks/useAuth.js`: lưu/khôi phục user và access token trong session, xử lý refresh/expire, đăng xuất và đồng bộ UI.
- Hoàn thiện `src/features/users/pages/ProfilePage.jsx` để xem/cập nhật hồ sơ.
- Phối hợp `src/routes/ProtectedRoute.jsx` và Header để kiểm soát chức năng tài khoản theo trạng thái đăng nhập/role.
- **Bàn giao:** đăng ký, đăng nhập, refresh, đăng xuất, hồ sơ và route guard hoạt động theo API; không lưu refresh token ở frontend nếu backend dùng cookie HttpOnly.

## Quy ước tích hợp

- Dùng Axios client chung từ `src/services/api.js`, không tạo base URL riêng trong từng component.
- Access token được gắn bởi interceptor; refresh cookie cần `withCredentials` và CORS credentials từ backend.
- Trang được bảo vệ cần xử lý phiên hết hạn và chuyển người dùng về `/signin`.
- Khi API chưa sẵn sàng, ghi rõ dữ liệu đang mock; không để mock bị hiểu là luồng production đã hoàn tất.

## Trạng thái

Một số page hiện còn skeleton; auth service đang để trống. Cập nhật checklist bàn giao khi hoàn thành từng nhiệm vụ.

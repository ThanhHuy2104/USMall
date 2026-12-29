# Đặc tả yêu cầu & Danh sách kiểm tra — Quản lý sản phẩm người bán & Quản trị danh mục

- **Dự án:** USMall
- **Học phần:** Nhập môn Công nghệ Phần mềm (Bài tập giữa kỳ — Hướng 4)
- **Sinh viên thực hiện:** Hồ Hữu Nghiêm — MSSV `24120390`
- **Nhánh:** `docs/24120390-nghiem-midterm-ai`
- **Phạm vi:** Cụm 2 — Quản lý sản phẩm của người bán (`/products/mine`) và Quản trị danh mục (`/categories`)

---

## 1. Phạm vi tính năng & các màn hình / API liên quan

### 1.1 Màn hình Frontend
| Route | Component | Quyền truy cập | Chức năng chính |
| --- | --- | --- | --- |
| `/products/mine` | `MyProductsPage.jsx` + `ProductFormModal.jsx` | `USER`, `ADMIN` (`ProtectedRoute`) | Xem danh sách sản phẩm do tài khoản hiện tại đăng bán, xem thống kê nhanh, lọc trạng thái hiển thị, tìm kiếm, thêm mới, chỉnh sửa, ẩn/hiện sản phẩm. |
| `/categories` | `CategoriesPage.jsx` | Công khai xem; `ADMIN` quản trị | Xem danh sách danh mục và sản phẩm theo danh mục; tài khoản `ADMIN` có thêm thao tác tạo mới, đổi tên và xóa danh mục. |

### 1.2 API Backend (prefix `/api/products`)
| Method & Endpoint | Middleware | Chức năng |
| --- | --- | --- |
| `GET /api/products/mine` | `protectedAuth` | Lấy danh sách sản phẩm của người bán đang đăng nhập kèm thống kê (`totalProducts`, `visibleProducts`, `hiddenProducts`, `totalStock`). |
| `POST /api/products` | `protectedAuth`, `validate(createProductSchema)` | Đăng bán sản phẩm mới với `seller_id` lấy từ token xác minh. |
| `PATCH /api/products/:productId` | `protectedAuth`, `validate(updateProductSchema)` | Người bán cập nhật một hoặc nhiều trường của sản phẩm thuộc quyền sở hữu của mình. |
| `PATCH /api/products/:productId/visibility` | `protectedAuth`, `validate(setProductVisibilitySchema)` | Ẩn hoặc hiện sản phẩm (chủ sở hữu hoặc `ADMIN` kiểm duyệt). |
| `GET /api/products/categories` | Công khai | Lấy danh sách danh mục kèm số lượng sản phẩm đang hiển thị (`productCount`). |
| `POST /api/products/categories` | `protectedAuth`, `adminRole`, `validate(categorySchema)` | Quản trị viên tạo danh mục mới. |
| `PATCH /api/products/categories/:categoryId` | `protectedAuth`, `adminRole`, `validate(categorySchema)` | Quản trị viên cập nhật tên danh mục. |
| `DELETE /api/products/categories/:categoryId` | `protectedAuth`, `adminRole` | Quản trị viên xóa danh mục không còn sản phẩm. |

---

## 2. Quy tắc nghiệp vụ & ràng buộc dữ liệu

### 2.1 Phân quyền & quyền sở hữu
- **Xác định người bán & xác thực tài khoản:** `seller_id` luôn lấy từ `req.userId` sau khi middleware `protectedAuth` xác minh JWT; không nhận `sellerId` hoặc `userId` từ body/query của client. Sau khi giải mã token hợp lệ, `protectedAuth` truy vấn lại bảng `users` theo `id`; nếu tài khoản không còn tồn tại trong cơ sở dữ liệu thì trả về `404 Not Found`.
- **Chỉnh sửa sản phẩm (`PATCH /api/products/:productId`):** Chỉ chủ sở hữu (`product.seller_id === req.userId`) được phép sửa thông tin sản phẩm. Tài khoản khác (kể cả `ADMIN` nếu không phải chủ sở hữu) nhận mã lỗi `403`.
- **Ẩn/hiện sản phẩm (`PATCH /api/products/:productId/visibility`):** Chủ sở hữu được phép tự ẩn/hiện sản phẩm của mình; `ADMIN` có quyền kiểm duyệt ẩn/hiện sản phẩm của bất kỳ người bán nào. Người dùng không phải chủ sở hữu và không phải `ADMIN` nhận `403`.
- **Quản trị danh mục (`POST`, `PATCH`, `DELETE /api/products/categories`):** Chỉ tài khoản có `role === 'ADMIN'` được phép thực hiện; tài khoản `USER` bị chặn với mã `403`, chưa đăng nhập nhận `401`.

### 2.2 Ràng buộc dữ liệu theo CSDL (`init.sql`) & Validator (`product.schema.js`)
| Trường | Kiểu dữ liệu / Ràng buộc | Ghi chú |
| --- | --- | --- |
| `products.name` | `VARCHAR(200) NOT NULL`, Zod `trim().min(1).max(200)` | Bắt buộc, không chấp nhận chuỗi chỉ gồm khoảng trắng. |
| `products.category_id` | `INT UNSIGNED NOT NULL`, FK → `categories(id)` | Phải là số nguyên dương (`1..4294967295`) và tồn tại trong bảng `categories` (không tồn tại trả `404`). |
| `products.price` | `DECIMAL(14,2) NOT NULL CHECK (price >= 0)` | Số không âm, tối đa `999999999999.99`, tối đa 2 chữ số thập phân (`multipleOf(0.01)`). |
| `products.stock` | `INT UNSIGNED NOT NULL DEFAULT 0` | Số nguyên không âm (`0..4294967295`). Backend cho phép bỏ qua khi tạo mới và CSDL mặc định là `0`; riêng frontend (`ProductFormModal.jsx`) khởi tạo sẵn `stock = 1` và không cho phép để trống. |
| `products.description` | `TEXT`, tùy chọn | Chuỗi được `trim()`, lưu `''` khi bỏ trống. |
| `products.image_url` | `VARCHAR(2048)`, tùy chọn | Nếu có giá trị, chỉ chấp nhận `http://`, `https://` hoặc đường dẫn tương đối bắt đầu bằng `/` (chặn `javascript:` và `//`). |
| `products.is_visible` | `BOOLEAN NOT NULL DEFAULT TRUE` | Sản phẩm mới mặc định đang hiển thị (`true`). |
| `categories.name` | `VARCHAR(120) NOT NULL UNIQUE`, Zod `trim().min(1).max(120)` | Không trùng tên danh mục đã tồn tại (trùng trả `409`). |
| `updateProductSchema` | `createProductSchema.partial()` | Phải truyền ít nhất 1 trường cần sửa; body rỗng `{}` trả `400`. |

#### Tham số truy vấn của `GET /api/products/mine` (`listMyProductsQuerySchema`)
| Tham số | Kiểu dữ liệu / Ràng buộc | Ghi chú |
| --- | --- | --- |
| `search` | Chuỗi, tối đa 200 ký tự, tự `trim()` | Không bắt buộc. Backend escape ký tự `%` và `_` trước khi truy vấn `LIKE`. |
| `categoryId` | Số nguyên dương (`1..4294967295`) | Không bắt buộc. Được hỗ trợ ở backend nhưng hiện `MyProductsPage.jsx` chưa hiển thị bộ lọc danh mục. |
| `visibility` | `all`, `visible`, `hidden` | Mặc định `all`. Được sử dụng trên `MyProductsPage.jsx`. |
| `sort` | `newest`, `oldest`, `price_asc`, `price_desc`, `name_asc`, `name_desc` | Mặc định `newest`. Được hỗ trợ ở backend nhưng hiện `MyProductsPage.jsx` chưa có ô chọn sắp xếp. |

### 2.3 Quy ước mã lỗi HTTP
- `400 Bad Request`: Dữ liệu body/query/path param sai định dạng (ID không phải số nguyên dương, giá âm, thiếu trường bắt buộc, `imageUrl` sai giao thức, body `PATCH` rỗng).
- `401 Unauthorized`: Thiếu access token hoặc access token hết hạn/không hợp lệ.
- `403 Forbidden`: Đã đăng nhập nhưng sai quyền sở hữu sản phẩm hoặc không có vai trò `ADMIN`.
- `404 Not Found`: Không tìm thấy `productId`, `categoryId`, hoặc tài khoản tương ứng với access token đã bị xóa khỏi cơ sở dữ liệu (`auth.middleware.js`).
- `409 Conflict`: Trùng tên danh mục (`ER_DUP_ENTRY`) hoặc xóa danh mục đang có sản phẩm tham chiếu (`ER_ROW_IS_REFERENCED_2`).

---

## 3. Danh sách đầu mục kiểm tra (Checklist)

### 3.1 Xem danh sách sản phẩm của tôi (`GET /api/products/mine` & `MyProductsPage`)
- [ ] **PM-01:** Truy cập `/products/mine` khi chưa đăng nhập → `ProtectedRoute` chuyển hướng về `/signin`.
- [ ] **PM-02:** Tài khoản `USER` đã đăng nhập xem `/products/mine` → chỉ hiển thị sản phẩm có `seller_id` của chính tài khoản đó, không lẫn sản phẩm của người bán khác.
- [ ] **PM-03:** 3 thẻ thống kê (`Sản phẩm của tôi`, `Đang hiển thị`, `Tổng tồn kho`) hiển thị đúng tổng thực tế ngay cả khi đang lọc tab `Đang hiển thị` hoặc `Đã ẩn`.
- [ ] **PM-04:** Chuyển tab lọc `Tất cả` / `Đang hiển thị` / `Đã ẩn` → cập nhật query URL `?visibility=...` và gọi lại API đúng tham số.
- [ ] **PM-05:** Tìm kiếm theo tên trong danh sách sản phẩm của tôi → cập nhật `?search=...`, trả đúng sản phẩm khớp (không phân biệt hoa thường).
- [ ] **PM-06:** Tài khoản mới chưa đăng sản phẩm nào → hiển thị trạng thái rỗng (empty state) kèm nút `Thêm sản phẩm`.
- [ ] **PM-07:** Khi backend lỗi mạng/500 → hiển thị thông báo lỗi và nút `Thử lại`.
- [ ] **PM-08:** Truyền `visibility` hoặc `sort` không hợp lệ lên API → trả `400 Bad Request`.
- [ ] **PM-09:** Tìm kiếm sản phẩm bằng ký tự `%` hoặc `_` → Chỉ hiển thị sản phẩm có tên chứa ký tự tương ứng, không coi các ký tự này là ký tự đại diện trong SQL.
- [ ] **PM-10:** Gọi trực tiếp `GET /api/products/mine?categoryId=1&sort=price_asc` → Trả về các sản phẩm thuộc danh mục có ID bằng 1 của tài khoản hiện tại, sắp xếp theo giá tăng dần.
- [ ] **PM-11:** Gọi API bằng access token hợp lệ nhưng tài khoản đã bị xóa khỏi cơ sở dữ liệu → Trả về `404 Not Found`.

### 3.2 Đăng bán sản phẩm mới (`POST /api/products` & `ProductFormModal`)
- [ ] **PC-01:** Điền đầy đủ thông tin hợp lệ (tên, danh mục, giá, tồn kho, mô tả, ảnh) → trả `201 Created`, đóng modal, tải lại bảng và tăng thống kê.
- [ ] **PC-02:** Bỏ trống `description` và `imageUrl` → tạo thành công, hiển thị minh họa mặc định theo danh mục.
- [ ] **PC-03:** Bỏ trống `name` hoặc nhập toàn khoảng trắng → Frontend hiển thị lỗi và không gửi yêu cầu tạo sản phẩm. Nếu gửi trực tiếp dữ liệu này đến API thì backend trả `400 Bad Request`.
- [ ] **PC-04:** Nhập `price < 0`, `stock < 0`, `stock` là số thập phân hoặc `price` có quá 2 chữ số thập phân → Frontend hiển thị lỗi tại trường tương ứng. Backend trả `400` nếu nhận trực tiếp dữ liệu không hợp lệ.
- [ ] **PC-05:** Gửi `categoryId` không tồn tại trong DB → backend trả `404 Not Found` và modal hiển thị rõ thông báo lỗi.
- [ ] **PC-06:** Nhập `imageUrl` dạng `javascript:alert(1)`, `ftp://...` hoặc đường dẫn bắt đầu bằng `//` → Frontend hiển thị lỗi và chặn gửi biểu mẫu. Nếu gọi trực tiếp API với dữ liệu này thì backend trả `400`.
- [ ] **PC-07:** Trong lúc đang gửi request (`isSubmitting = true`) → vô hiệu hóa nút gửi và phím `Escape`/đóng modal để tránh gửi trùng request.
- [ ] **PC-08:** Mở biểu mẫu thêm sản phẩm khi tải danh mục thất bại hoặc danh sách danh mục rỗng → Nút lưu bị vô hiệu hóa.
- [ ] **PC-09:** Để trống trường `price` hoặc `stock` rồi nhấn lưu → Hiển thị thông báo lỗi tại trường tương ứng và không gửi yêu cầu tạo sản phẩm.
- [ ] **PC-10:** Access token hết hạn khi nhấn lưu sản phẩm nhưng vẫn có thể làm mới phiên → Hệ thống tự động làm mới access token và gửi lại yêu cầu lưu một lần.
- [ ] **PC-11:** Access token hết hạn và yêu cầu làm mới phiên bị từ chối do phiên không còn hợp lệ → Hệ thống xóa thông tin đăng nhập, chuyển người dùng về trang đăng nhập và không hiển thị thông báo lưu thành công.

### 3.3 Chỉnh sửa sản phẩm (`PATCH /api/products/:productId`)
- [ ] **PE-01:** Chủ sở hữu mở modal `Chỉnh sửa`, đổi giá/tồn kho/tên/danh mục → trả `200 OK`, cập nhật đúng dòng trong bảng và thống kê `Tổng tồn kho`.
- [ ] **PE-02:** Chủ sở hữu bấm `Lưu thay đổi` khi không đổi nội dung nào → vẫn trả `200 OK` ổn định, không báo lỗi `404` giả.
- [ ] **PE-03:** Gửi `PATCH /api/products/:productId` với body rỗng `{}` → backend trả `400`.
- [ ] **PE-04:** Tài khoản khác (không phải `seller_id`) gửi `PATCH /api/products/:productId` → backend trả `403 Forbidden`.
- [ ] **PE-05:** Gửi `productId` không tồn tại hoặc không phải số nguyên dương (vd `abc`, `0`, `-1`) → trả tương ứng `404` / `400`.
- [ ] **PE-06:** Đổi sang `categoryId` không tồn tại → trả `404`.

### 3.4 Ẩn / hiện sản phẩm (`PATCH /api/products/:productId/visibility`)
- [ ] **PV-01:** Chủ sở hữu bấm `Ẩn` sản phẩm đang hiện → `isVisible` đổi thành `false`, badge chuyển sang `Đã ẩn`, thống kê `Đang hiển thị` giảm 1.
- [ ] **PV-02:** Sản phẩm sau khi ẩn không còn xuất hiện trên `GET /api/products` và truy cập `GET /api/products/:productId` trả `404`.
- [ ] **PV-03:** Chủ sở hữu bấm `Hiện` lại sản phẩm đã ẩn → `isVisible` đổi về `true`, sản phẩm xuất hiện lại công khai.
- [ ] **PV-04:** Tài khoản `ADMIN` gửi `PATCH /api/products/:productId/visibility` cho sản phẩm của người bán khác → trả `200 OK` (quyền kiểm duyệt).
- [ ] **PV-05:** Tài khoản `USER` khác (không phải chủ sở hữu) gửi yêu cầu ẩn/hiện → trả `403 Forbidden`.
- [ ] **PV-06:** Gửi `isVisible` sai kiểu (vd chuỗi `"false"`, số `0`) → Zod trả `400`.
- [ ] **PV-07:** Nhấn liên tục nút `Ẩn` hoặc `Hiện` trên cùng một sản phẩm khi yêu cầu trước đang được xử lý → Nút thao tác bị vô hiệu hóa trong thời gian chờ phản hồi.
- [ ] **PV-08:** Ngắt kết nối mạng khi thực hiện thao tác `Ẩn` hoặc `Hiện` → Hiển thị thông báo lỗi và cho phép người dùng thực hiện lại thao tác.

### 3.5 Quản trị danh mục (`GET/POST/PATCH/DELETE /api/products/categories` & `CategoriesPage`)
- [ ] **CT-01:** Người xem công khai (chưa đăng nhập hoặc `USER`) vào `/categories` → xem được danh sách danh mục kèm `productCount` (chỉ đếm sản phẩm `is_visible = TRUE`), **không** thấy nút `Thêm danh mục` / `Sửa` / `Xóa`.
- [ ] **CT-02:** Chọn một thẻ danh mục trên `/categories` → đồng bộ `?categoryId=` trên URL và hiển thị danh sách sản phẩm thuộc danh mục đó bên dưới.
- [ ] **CT-03:** Tài khoản `ADMIN` tạo danh mục mới hợp lệ → trả `201 Created`, hiển thị ngay trên lưới với `0 sản phẩm`.
- [ ] **CT-04:** Tài khoản `ADMIN` tạo hoặc sửa danh mục trùng tên đã có → trả `409 Conflict` và hiển thị thông báo lỗi trên giao diện.
- [ ] **CT-05:** Tài khoản `ADMIN` sửa tên danh mục hợp lệ → trả `200 OK`, cập nhật tên trên danh sách danh mục và sản phẩm liên quan.
- [ ] **CT-06:** Tài khoản `ADMIN` xóa danh mục đang có sản phẩm (kể cả sản phẩm đang bị ẩn) → trả `409 Conflict`, không xóa dữ liệu.
- [ ] **CT-07:** Tài khoản `ADMIN` xóa danh mục trống (0 sản phẩm) → trả `200 OK`, xóa khỏi danh sách và reset `?categoryId=` nếu đang chọn đúng danh mục vừa xóa.
- [ ] **CT-08:** Tài khoản `USER` gọi trực tiếp API `POST`/`PATCH`/`DELETE /api/products/categories` → middleware `adminRole` chặn với mã `403`.
- [ ] **CT-09:** Chọn danh mục có hơn 20 sản phẩm đang hiển thị → Trang danh mục chỉ hiển thị tối đa 20 sản phẩm. Nhấn "Mở trang Sản phẩm" → Chuyển đến `/products?categoryId=...` để xem danh sách có phân trang.

---

## 4. Ngoại lệ, mâu thuẫn & rủi ro nghiệp vụ cần lưu ý

1. **Sản phẩm bị ẩn khi đã nằm trong giỏ hàng hoặc đơn hàng cũ:**
   - Trong `init.sql`, `cart_items` và `order_items` tham chiếu tới `products(id)`. Khi người bán hoặc admin đặt `is_visible = FALSE`, sản phẩm không còn hiện ở `GET /api/products`, nhưng vẫn có thể đang tồn tại trong `cart_items` của người mua khác. Cần thống nhất với module `cart`/`order` để kiểm tra lại `is_visible = TRUE` trước khi cho đặt hàng COD.
2. **Mâu thuẫn giữa đếm `productCount` hiển thị và điều kiện xóa danh mục:**
   - `GET /api/products/categories` chỉ đếm sản phẩm đang công khai (`is_visible = TRUE`), trong khi `DELETE /api/products/categories/:categoryId` kiểm tra toàn bộ bảng `products` (bao gồm sản phẩm đã ẩn). Vì vậy có trường hợp giao diện hiển thị `0 sản phẩm` nhưng admin bấm xóa vẫn nhận `409 Conflict` nếu danh mục còn sản phẩm đang bị ẩn.
3. **Người bán tự bật lại sản phẩm bị `ADMIN` ẩn kiểm duyệt:**
   - Schema `products` trong `init.sql` chỉ có 1 cột `is_visible BOOLEAN`, không phân biệt sản phẩm do người bán tự ẩn hay bị `ADMIN` ẩn do vi phạm. Do đó hiện tại sau khi `ADMIN` ẩn sản phẩm trên `ProductDetailPage`, người bán vẫn có thể vào `/products/mine` bấm `Hiện` lại sản phẩm đó.
4. **Không có bước xác nhận (confirm dialog) khi `ADMIN` xóa danh mục hoặc ẩn sản phẩm:**
   - Trên `CategoriesPage` (nút `Xóa`) và `ProductDetailPage` (nút `Kiểm duyệt: Ẩn sản phẩm này`), thao tác gọi API trực tiếp ngay khi bấm, dễ gây thao tác nhầm nếu chưa bổ sung hộp thoại xác nhận.
5. **Trùng tên danh mục khác chữ hoa/thường & khoảng trắng:**
   - Ràng buộc `UNIQUE` của MySQL phụ thuộc collation của bảng (`utf8mb4_0900_ai_ci` không phân biệt hoa thường nhưng vẫn phân biệt khoảng trắng kép ở giữa chuỗi, vd `"Điện  thoại"` vs `"Điện thoại"`).
6. **Phân trang chưa có ở `GET /api/products/mine` và `GET /api/products/categories`:**
   - Hiện mới có phân trang ở `GET /api/products`; nếu một người bán đăng số lượng sản phẩm lớn, bảng ở `MyProductsPage` sẽ tải toàn bộ cùng lúc.
7. **Chưa đồng bộ bộ lọc và sắp xếp giữa API `/mine` và `MyProductsPage.jsx`:**
   - Backend (`listMyProductsQuerySchema`) hỗ trợ đầy đủ 4 tham số `search`, `categoryId`, `visibility` và `sort`, nhưng giao diện `MyProductsPage.jsx` hiện mới sử dụng `search` và `visibility`. Người bán chưa thể lọc theo danh mục hoặc đổi thứ tự sắp xếp ngay trên giao diện.
8. **Giới hạn hiển thị tối đa 20 sản phẩm trên trang danh mục (`CategoriesPage.jsx`):**
   - `CategoriesPage.jsx` gọi `getProducts` với tham số cố định `limit: 20` và chưa hỗ trợ phân trang trực tiếp tại trang danh mục. Khi một danh mục có hơn 20 sản phẩm công khai, người dùng phải bấm liên kết "Mở trang Sản phẩm" để xem đầy đủ.
9. **Khác biệt giá trị mặc định của `stock` giữa Frontend và Backend/CSDL:**
   - Khi tạo sản phẩm mới, `ProductFormModal.jsx` khởi tạo mặc định `stock = 1` và bắt buộc phải nhập; trong khi `createProductSchema` cho phép bỏ qua `stock` và bảng `products` trong `init.sql` đặt mặc định `DEFAULT 0`.
10. **Lỗi tải danh mục làm vô hiệu hóa thao tác đăng bán trên `ProductFormModal.jsx`:**
    - Nếu request `GET /api/products/categories` thất bại ở `MyProductsPage.jsx`, danh sách danh mục bị gán rỗng và nút lưu trong `ProductFormModal.jsx` bị vô hiệu hóa mà chưa có thông báo lỗi riêng hoặc nút tải lại danh mục ngay trong modal.
11. **Phiên đăng nhập hết hạn trong lúc người bán đang điền biểu mẫu sản phẩm:**
    - Khi access token hết hạn ở thời điểm bấm lưu, `api.js` tự động thử gọi `/auth/refresh` và gửi lại request một lần; nếu refresh bị từ chối (`400`/`401`/`403`), `AuthContext.jsx` xóa phiên và `ProtectedRoute` chuyển về `/signin`, khiến toàn bộ dữ liệu người bán đang nhập trong modal bị mất nếu không được lưu tạm.
12. **Thao tác ẩn/hiện liên tục và lỗi mạng cục bộ trên từng dòng sản phẩm:**
    - `MyProductsPage.jsx` sử dụng state `togglingId` đơn để khóa nút đang xử lý cho một sản phẩm tại một thời điểm; nếu người bán thao tác nhanh trên nhiều dòng khác nhau hoặc gặp lỗi mạng đột ngột, cần đảm bảo hiển thị rõ trạng thái lỗi và không làm lệch giữa trạng thái hiển thị trên bảng với dữ liệu trong CSDL.

# Đặc tả yêu cầu & Danh sách kiểm tra — Tìm kiếm, lọc, sắp xếp & Xem chi tiết sản phẩm

- **Dự án:** USMall
- **Học phần:** Nhập môn Công nghệ Phần mềm (Bài tập giữa kỳ — Hướng 4)
- **Sinh viên thực hiện:** Hồ Hữu Nghiêm — MSSV `24120390`
- **Nhánh:** `docs/24120390-nghiem-midterm-manual`
- **Phạm vi:** Cụm 1 — Danh sách sản phẩm, tìm kiếm, lọc, sắp xếp (`/products`, thanh tìm kiếm `Header`) và Chi tiết sản phẩm (`/products/:productId`)

---

## 1. Phạm vi tính năng & các màn hình / API liên quan

### 1.1 Màn hình Frontend

| Route | Component | Quyền truy cập | Chức năng chính |
| --- | --- | --- | --- |
| `/products` | `ProductsPage` | Công khai | Hiển thị danh sách sản phẩm, hỗ trợ tìm kiếm, lọc theo danh mục, sắp xếp và phân trang. |
| `/products/:productId` | `ProductDetailPage` | Công khai | Hiển thị thông tin chi tiết sản phẩm, cho phép chọn số lượng, thêm vào giỏ hàng hoặc mua ngay. |
| Các trang có Header | `Header` | Công khai | Cho phép người dùng nhập từ khóa tìm kiếm và chuyển đến trang danh sách sản phẩm tương ứng. |

### 1.2 API Backend

| Method & Endpoint | Middleware | Chức năng |
| --- | --- | --- |
| `GET /api/products` | Công khai, không yêu cầu đăng nhập | Lấy danh sách sản phẩm đang hiển thị, hỗ trợ tìm kiếm theo tên, lọc theo danh mục, khoảng giá, sắp xếp và phân trang. |
| `GET /api/products/:productId` | Công khai, không yêu cầu đăng nhập | Lấy thông tin chi tiết của một sản phẩm đang hiển thị dựa trên ID. |

---

## 2. Quy tắc nghiệp vụ & ràng buộc dữ liệu

### 2.1 Quy tắc hiển thị & phân quyền

- Chỉ những sản phẩm có `is_visible = TRUE` mới được hiển thị trong danh sách và trang chi tiết công khai.
- Người dùng chưa đăng nhập vẫn có thể tìm kiếm, lọc, sắp xếp và xem chi tiết sản phẩm.
- Người dùng chưa đăng nhập khi nhấn "Thêm vào giỏ hàng" hoặc "Mua ngay" sẽ được chuyển đến trang đăng nhập (`/signin`).
- Người bán khi xem sản phẩm do chính mình đăng bán sẽ thấy thông báo "Đây là sản phẩm do bạn đăng bán." và liên kết "Quản lý sản phẩm" thay cho các nút mua hàng.
- Sản phẩm có `stock = 0` vẫn được hiển thị nếu `is_visible = TRUE`, nhưng người dùng không thể chọn số lượng hoặc thực hiện mua hàng.
- Số lượng mua phải là số nguyên từ 1 đến số lượng tồn kho hiện tại của sản phẩm còn hàng.
- Tìm kiếm sản phẩm dựa trên tên, không phân biệt chữ hoa và chữ thường. Các ký tự đặc biệt `%` và `_` được xử lý như ký tự thông thường.

### 2.2 Ràng buộc tham số & dữ liệu (theo `init.sql` / `product.schema.js`)

| Tham số / Trường | Kiểu dữ liệu / Ràng buộc | Ghi chú |
| --- | --- | --- |
| `search` / `q` | Chuỗi, tối đa 200 ký tự | Không bắt buộc, loại bỏ khoảng trắng đầu và cuối. Ưu tiên `search` nếu cả hai cùng có giá trị. |
| `categoryId` | Số nguyên dương từ 1 đến 4294967295 | Không bắt buộc, dùng để lọc sản phẩm theo danh mục. |
| `minPrice` | Số không âm, tối đa 999999999999.99, tối đa 2 chữ số thập phân | Giá thấp nhất, không được lớn hơn `maxPrice`. |
| `maxPrice` | Số không âm, tối đa 999999999999.99, tối đa 2 chữ số thập phân | Giá cao nhất, không được nhỏ hơn `minPrice`. |
| `sort` | `newest`, `oldest`, `price_asc`, `price_desc`, `name_asc`, `name_desc` | Mặc định là `newest`. |
| `page` | Số nguyên từ 1 đến 4294967295 | Mặc định là 1. |
| `limit` | Số nguyên từ 1 đến 100 | Mặc định là 20 sản phẩm mỗi trang. |
| `productId` | Số nguyên dương từ 1 đến 4294967295 | Bắt buộc khi truy vấn chi tiết sản phẩm. |
| `name` | `VARCHAR(200)`, không được để trống | Tên sản phẩm. |
| `price` | `DECIMAL(14,2)`, giá trị không âm | Giá bán của sản phẩm. |
| `stock` | `INT UNSIGNED`, từ 0 đến 4294967295 | Mặc định là 0. |
| `is_visible` | `BOOLEAN`, không được NULL | Mặc định là `TRUE`. |

### 2.3 Quy ước mã lỗi HTTP

- `400 Bad Request`: Tham số truy vấn hoặc ID không hợp lệ, chẳng hạn như `productId` không phải số nguyên dương, từ khóa vượt quá 200 ký tự, `minPrice > maxPrice`, `sort` không thuộc danh sách cho phép, `page < 1` hoặc `limit > 100`.
- `404 Not Found`: Sản phẩm có ID hợp lệ nhưng không tồn tại trong hệ thống hoặc đang bị ẩn (`is_visible = FALSE`).
- `200 OK`: Truy vấn hợp lệ và được xử lý thành công, kể cả khi danh sách kết quả tìm kiếm rỗng.

---

## 3. Danh sách đầu mục kiểm tra (Checklist)

### 3.1 Danh sách, tìm kiếm, lọc, sắp xếp & phân trang (`/products`, `GET /api/products`)

- [ ] **PB-01:** Truy cập `/products` → Hiển thị danh sách sản phẩm công khai, mặc định tối đa 20 sản phẩm mỗi trang và sắp xếp theo mới nhất.
- [ ] **PB-02:** Nhập từ khóa khớp với một phần tên sản phẩm → Hiển thị các sản phẩm có tên chứa từ khóa, không phân biệt chữ hoa và chữ thường.
- [ ] **PB-03:** Tìm kiếm với từ khóa không khớp sản phẩm nào → Hiển thị thông báo "Không tìm thấy sản phẩm phù hợp".
- [ ] **PB-04:** Tìm kiếm với ký tự đặc biệt `%` hoặc `_` → Chỉ trả về sản phẩm có tên chứa ký tự tương ứng, không coi chúng là ký tự đại diện trong SQL.
- [ ] **PB-05:** Chọn một danh mục sản phẩm → Chỉ hiển thị các sản phẩm thuộc danh mục đã chọn.
- [ ] **PB-06:** Thay đổi kiểu sắp xếp theo giá, tên hoặc thứ tự mới/cũ → Danh sách sản phẩm được sắp xếp đúng theo lựa chọn.
- [ ] **PB-07:** Chuyển sang trang tiếp theo khi có nhiều hơn 20 sản phẩm → Hiển thị đúng sản phẩm của trang tương ứng và giữ nguyên các điều kiện lọc hiện tại.
- [ ] **PB-08:** Ngắt kết nối mạng khi tải danh sách sản phẩm → Hiển thị thông báo lỗi và nút "Thử lại". Khi có mạng trở lại, nhấn nút để tải lại dữ liệu.

### 3.2 Thanh tìm kiếm trên Header

- [ ] **HS-01:** Nhập từ khóa vào thanh tìm kiếm và nhấn Enter → Chuyển đến `/products?search=...` với từ khóa tương ứng và đặt lại trang về trang đầu tiên.
- [ ] **HS-02:** Thay đổi tham số `search` trên URL của trang `/products` → Nội dung ô tìm kiếm trên Header được cập nhật theo URL.
- [ ] **HS-03:** Để trống ô tìm kiếm hoặc chỉ nhập khoảng trắng rồi nhấn Enter → Xóa tham số `search` và `page` khỏi URL, hiển thị danh sách theo các bộ lọc còn lại.

### 3.3 Xem chi tiết sản phẩm & tương tác mua hàng (`/products/:productId`, `GET /api/products/:productId`)

- [ ] **PD-01:** Truy cập trang chi tiết của sản phẩm hợp lệ → Hiển thị đúng tên, hình ảnh, giá, mô tả, số lượng tồn kho và thông tin người bán.
- [ ] **PD-02:** Tăng, giảm hoặc nhập trực tiếp số lượng mua → Số lượng luôn nằm trong khoảng từ 1 đến số lượng tồn kho đối với sản phẩm còn hàng.
- [ ] **PD-03:** Truy cập sản phẩm có `stock = 0` → Hiển thị trạng thái "Hết hàng", vô hiệu hóa bộ chọn số lượng và các nút mua hàng.
- [ ] **PD-04:** Truy cập sản phẩm có ID sai định dạng, không tồn tại hoặc đang bị ẩn → API trả về `400` hoặc `404` tương ứng, giao diện hiển thị thông báo lỗi phù hợp.
- [ ] **PD-05:** Chưa đăng nhập và nhấn "Thêm vào giỏ hàng" hoặc "Mua ngay" đối với sản phẩm còn hàng → Chuyển đến trang đăng nhập `/signin`.
- [ ] **PD-06:** Đăng nhập bằng tài khoản người bán và mở sản phẩm của chính mình → Hiển thị thông báo sản phẩm do mình đăng bán và liên kết "Quản lý sản phẩm" thay cho các nút mua hàng.

---

## 4. Ngoại lệ, mâu thuẫn & rủi ro nghiệp vụ phát hiện được

1. **Sắp xếp sản phẩm theo thời gian:** Bảng `products` trong `init.sql` không có trường `created_at`. Backend sử dụng `id DESC` và `id ASC` để xác định sản phẩm mới nhất và cũ nhất. Cách này có thể không phản ánh chính xác thời gian đăng bán thực tế nếu dữ liệu được nhập hoặc khôi phục từ nguồn khác.

2. **Chưa đồng bộ chức năng lọc giá giữa Frontend và Backend:** Backend đã hỗ trợ hai tham số `minPrice` và `maxPrice` trong `product.schema.js`, tuy nhiên `ProductsPage.jsx` chưa cung cấp giao diện nhập khoảng giá để người dùng sử dụng chức năng này.

3. **Giới hạn số lượng sản phẩm mỗi trang:** Backend cho phép thay đổi tham số `limit` từ 1 đến 100, trong khi `ProductsPage.jsx` đang sử dụng giá trị cố định `PAGE_LIMIT = 20`. Người dùng chưa thể tùy chỉnh số lượng sản phẩm hiển thị trên mỗi trang thông qua giao diện.

4. **Dữ liệu sản phẩm thay đổi trong lúc người dùng đang xem:** Sản phẩm có thể hết hàng, giảm tồn kho hoặc bị người bán ẩn sau khi người dùng đã mở trang chi tiết. Khi đó, thông tin đang hiển thị có thể không còn chính xác. Cần kiểm tra lại trạng thái hiển thị và tồn kho tại thời điểm thêm vào giỏ hàng hoặc mua hàng.

import { Link, NavLink } from 'react-router-dom'
import AccountMenu from './AccountMenu.jsx'

export default function Header() {
  return (
    <header className="site-header">
      <div className="site-width header-row">
        <Link className="wordmark" to="/" aria-label="USMall – Trang chủ">USMall</Link>
        <nav className="header-nav" aria-label="Mua sắm">
          <NavLink to="/" end>Sản phẩm</NavLink>
          <NavLink to="/categories">Danh mục</NavLink>
          <NavLink to="/cart">Giỏ hàng</NavLink>
        </nav>
        <div className="header-account">
          <NavLink className="signup-link" to="/signup">Đăng ký</NavLink>
          <NavLink className="signin-link" to="/signin">Đăng nhập</NavLink>
          <AccountMenu />
        </div>
      </div>
    </header>
  )
}

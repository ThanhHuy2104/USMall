import { BrowserRouter } from 'react-router-dom'
import Header from './components/layout/Header.jsx'
import Footer from './components/layout/Footer.jsx'
import AppRoutes from './routes/AppRoutes.jsx'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <main className="site-width page-content">
        <AppRoutes />
      </main>
      <Footer />
    </BrowserRouter>
  )
}

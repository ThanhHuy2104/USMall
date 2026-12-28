import { BrowserRouter } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import AppRoutes from './routes/AppRoutes.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { Toaster } from 'sonner'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-white font-sans text-black">
          <Header />
        <div className="h-44 shrink-0 sm:h-[4.5rem]" aria-hidden="true" />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 has-[.home-page]:max-w-none has-[.home-page]:px-0 has-[.home-page]:py-0">
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

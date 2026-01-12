import React from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Hero from './components/Hero'
import DailyMenu from './components/DailyMenu'
import ProductGrid from './components/ProductGrid'
import BackgroundVideo from './components/BackgroundVideo'
import FloatingActions from './components/FloatingActions'

function App() {
  return (
    <div className="app-container">
      {/* Video de fondo */}
      <BackgroundVideo />


      <Navbar />

      <main className="page-content-wrapper">
        <Hero />

        <div className="main-container">
          <aside className="pagina-sidebar">
            <h2 className="titulos">Menú del Día</h2>
            <DailyMenu />
          </aside>

          <section className="pagina-content">
            <h2 className="titulos">Nuestra Carta</h2>
            <ProductGrid />
          </section>
        </div>
      </main>

      <FloatingActions />
      <Footer />
    </div>
  )
}

export default App

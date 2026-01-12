
import React from 'react'
import Navbar from '../components/Navbar'
import BackgroundVideo from '../components/BackgroundVideo'
import Hero from '../components/Hero'
import DailyMenu from '../components/DailyMenu'
import ProductGrid from '../components/ProductGrid'
import Footer from '../components/Footer'
import FloatingActions from '../components/FloatingActions'

const Home = () => {
    return (
        <div className="app">
            <Navbar />
            <BackgroundVideo />

            <div className="page-content-wrapper">
                <Hero />

                <div className="main-container">
                    <div className="pagina-sidebar">
                        <DailyMenu />
                    </div>
                    <div className="pagina-content">
                        <ProductGrid />
                    </div>
                </div>
            </div>

            <Footer />
            <FloatingActions />
        </div>
    )
}

export default Home

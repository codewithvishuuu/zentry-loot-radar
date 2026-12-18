import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Features from './components/Features'
import Story from './components/Story'
import LootRadar from './components/LootRadar'
import RealmGallery from './components/RealmGallery'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'

function App() {
  return (
    <div className="overflow-x-hidden bg-black">
      <CustomCursor />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Features />
        <LootRadar />
        <Story />
        <RealmGallery />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

export default App

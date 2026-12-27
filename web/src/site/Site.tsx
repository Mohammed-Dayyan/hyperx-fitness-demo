import { useEffect } from 'react'
import { OfferStrip, Nav, Hero, ProofRow } from './Hero'
import { Pricing } from './Pricing'
import { Crowd } from './Crowd'
import { Goals } from './Goals'
import { Coach, Floor, Reviews } from './Story'
import { Join, Visit, Footer, MobileBar } from './Join'

export default function Site() {
  useEffect(() => {
    document.title = 'HyperX Fitness Gym, Jayanagar · Therapy, but make it heavy'
  }, [])
  return (
    <div className="[scroll-behavior:smooth]">
      <OfferStrip />
      <Nav />
      <main>
        <Hero />
        <ProofRow />
        <Pricing />
        <Crowd />
        <Goals />
        <Coach />
        <Floor />
        <Reviews />
        <Join />
        <Visit />
      </main>
      <Footer />
      <MobileBar />
    </div>
  )
}

'use client'

import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import { useState } from 'react'

export default function ToursLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [currentView, setCurrentView] = useState('explore-tours')

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar currentView={currentView} onViewChange={setCurrentView} />
      <div className="pt-16 flex-1 flex flex-col">
        {children}
      </div>
      <Footer />
    </div>
  )
}

'use client'

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

export interface ItineraryItem {
  day: string
  title: string
  description: string
}

export interface Tour {
  id: string
  title: string
  rating: number
  reviews: number
  location: string
  duration: string
  groupSize: string
  price: number
  overview: string
  highlights: string[]
  itinerary: ItineraryItem[]
  image: string
  category: string
  disabledDates: Date[]
  createdAt: Date
  updatedAt: Date
}

interface TourContextType {
  tours: Tour[]
  addTour: (tour: Omit<Tour, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTour: (id: string, tour: Partial<Tour>) => void
  deleteTour: (id: string) => void
  getTour: (id: string) => Tour | undefined
}

const DEFAULT_TOURS: Tour[] = [
  {
    id: '1',
    title: 'Taj Mahal & Agra Fort Premium Tour',
    rating: 4.9,
    reviews: 284,
    location: 'Agra, Uttar Pradesh',
    duration: '5 Days / 4 Nights',
    groupSize: '2-8 Travelers',
    price: 1299,
    overview: 'Experience the breathtaking beauty of the Taj Mahal and the majestic Agra Fort on this premium 5-day guided tour. Immerse yourself in Mughal history, witness stunning sunrises and sunsets, and savor authentic Indian cuisine at the finest restaurants.',
    highlights: [
      'Private guided tours of Taj Mahal with sunrise viewing',
      'Agra Fort exploration with expert historian guide',
      'Luxury 5-star hotel accommodations',
      'All-inclusive meals at premium restaurants',
      'Private transportation with air-conditioned vehicle',
      'Professional photography session at iconic locations',
    ],
    itinerary: [
      { day: 'Day 1', title: 'Arrival in Agra', description: 'Welcome reception, hotel check-in, evening city tour' },
      { day: 'Day 2', title: 'Taj Mahal Sunrise', description: 'Early sunrise viewing, breakfast, guided history tour' },
      { day: 'Day 3', title: 'Agra Fort & Local Culture', description: 'Fort exploration, local market visit, cultural dinner' },
      { day: 'Day 4', title: 'Fatehpur Sikri Excursion', description: 'Day trip to ancient city, lunch, shopping' },
      { day: 'Day 5', title: 'Departure', description: 'Final breakfast, departure transfer to airport' },
    ],
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=600&fit=crop',
    category: 'Cultural',
    disabledDates: [
      new Date(2026, 6, 5),
      new Date(2026, 6, 12),
      new Date(2026, 6, 20),
      new Date(2026, 6, 25),
    ],
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-06-01'),
  },
  {
    id: '2',
    title: 'Rajasthan Royal Palace & Culture Tour',
    rating: 4.8,
    reviews: 192,
    location: 'Jaipur, Rajasthan',
    duration: '7 Days / 6 Nights',
    groupSize: '2-10 Travelers',
    price: 1899,
    overview: 'Discover the royal heritage of Rajasthan with visits to majestic forts, palaces, and vibrant bazaars. Experience the rich culture, traditional cuisine, and warm hospitality of the land of kings.',
    highlights: [
      'Guided tours of Amber Fort & City Palace',
      'Elephant safari and camel ride experience',
      'Traditional Rajasthani cooking class',
      'Heritage haveli accommodation',
      'Sunset at Jal Mahal',
      'Local artisan workshop visits',
    ],
    itinerary: [
      { day: 'Day 1', title: 'Arrival in Jaipur', description: 'Welcome, check-in, evening bazaar walk' },
      { day: 'Day 2', title: 'Amber Fort & Palace', description: 'Fort tour, elephant ride, lunch at heritage hotel' },
      { day: 'Day 3', title: 'City Palace & Jantar Mantar', description: 'Royal palace tour, observatory visit' },
      { day: 'Day 4', title: 'Shekhawati Day Trip', description: 'Explore painted havelis and rural life' },
      { day: 'Day 5', title: 'Cooking Class & Culture', description: 'Learn traditional cooking, folk dance evening' },
      { day: 'Day 6', title: 'Chand Baori Stepwell', description: 'Day trip to ancient stepwell and temples' },
      { day: 'Day 7', title: 'Departure', description: 'Farewell breakfast, souvenir shopping' },
    ],
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&h=600&fit=crop',
    category: 'Heritage',
    disabledDates: [
      new Date(2026, 7, 10),
      new Date(2026, 7, 18),
    ],
    createdAt: new Date('2026-01-15'),
    updatedAt: new Date('2026-05-20'),
  },
  {
    id: '3',
    title: 'Kerala Backwaters & Ayurveda Retreat',
    rating: 4.9,
    reviews: 156,
    location: 'Kerala, South India',
    duration: '6 Days / 5 Nights',
    groupSize: '2-6 Travelers',
    price: 1599,
    overview: 'Relax and rejuvenate on a luxurious houseboat cruise through the serene backwaters of Kerala. Enjoy authentic Ayurvedic treatments, lush greenery, and pristine beaches.',
    highlights: [
      'Private houseboat cruise on backwaters',
      'Traditional Ayurvedic massage & spa',
      'Cooking demonstration of Kerala cuisine',
      'Tea plantation tour in Munnar',
      'Sunset beach walk at Kovalam',
      'Kathakali dance performance',
    ],
    itinerary: [
      { day: 'Day 1', title: 'Arrival in Kochi', description: 'Welcome, hotel check-in, harbor cruise' },
      { day: 'Day 2', title: 'Houseboat Experience', description: 'Board houseboat, cruise through backwaters' },
      { day: 'Day 3', title: 'Ayurvedic Treatments', description: 'Wellness therapies, yoga session' },
      { day: 'Day 4', title: 'Munnar Tea Plantations', description: 'Scenic drive, tea tasting, plantation walk' },
      { day: 'Day 5', title: 'Beach Relaxation', description: 'Free day at Kovalam beach, sunset dinner' },
      { day: 'Day 6', title: 'Departure', description: 'Final breakfast, transfer to airport' },
    ],
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800&h=600&fit=crop',
    category: 'Wellness',
    disabledDates: [],
    createdAt: new Date('2026-02-01'),
    updatedAt: new Date('2026-05-15'),
  },
  {
    id: '4',
    title: 'Varanasi Spiritual Journey',
    rating: 4.7,
    reviews: 218,
    location: 'Varanasi, Uttar Pradesh',
    duration: '4 Days / 3 Nights',
    groupSize: '1-6 Travelers',
    price: 899,
    overview: 'Embark on a profound spiritual journey to the ancient city of Varanasi. Witness the sacred Ganga Aarti, explore historic temples, and experience the timeless traditions along the ghats.',
    highlights: [
      'Sunrise boat ride on the Ganges',
      'Evening Ganga Aarti ceremony viewing',
      'Visit to Sarnath Buddhist temple',
      'Traditional Banarasi silk weaving demo',
      'Ancient temple walking tour',
      'Authentic local cuisine tasting',
    ],
    itinerary: [
      { day: 'Day 1', title: 'Arrival in Varanasi', description: 'Evening Ganga Aarti viewing' },
      { day: 'Day 2', title: 'Ganges Sunrise & Temples', description: 'Boat ride at dawn, temple visits' },
      { day: 'Day 3', title: 'Sarnath Excursion', description: 'Visit Buddhist sites, silk weaving demo' },
      { day: 'Day 4', title: 'Departure', description: 'Morning yoga, farewell' },
    ],
    image: 'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800&h=600&fit=crop',
    category: 'Spiritual',
    disabledDates: [
      new Date(2026, 8, 15),
    ],
    createdAt: new Date('2026-03-01'),
    updatedAt: new Date('2026-06-10'),
  },
  {
    id: '5',
    title: 'Himalayan Trek Adventure',
    rating: 4.8,
    reviews: 137,
    location: 'Himachal Pradesh',
    duration: '10 Days / 9 Nights',
    groupSize: '4-12 Travelers',
    price: 2199,
    overview: 'Conquer the majestic Himalayas on this thrilling trekking adventure. Experience breathtaking mountain vistas, alpine meadows, and the unique culture of mountain villages.',
    highlights: [
      'Guided Himalayan trek with expert sherpas',
      'Camping under star-lit mountain skies',
      'Visit to ancient mountain monasteries',
      'Hot springs relaxation after trek',
      'Local Himachali cuisine experience',
      'Professional photography guidance',
    ],
    itinerary: [
      { day: 'Day 1', title: 'Arrival in Manali', description: 'Equipment check, briefing' },
      { day: 'Day 2-3', title: 'Trek to Base Camp', description: 'Scenic trek through pine forests' },
      { day: 'Day 4-6', title: 'High Altitude Trek', description: 'Cross mountain passes, alpine camping' },
      { day: 'Day 7', title: 'Monastery Visit', description: 'Explore ancient Himalayan monasteries' },
      { day: 'Day 8', title: 'Hot Springs & Rest', description: 'Relax in natural hot springs' },
      { day: 'Day 9', title: 'Descent', description: 'Trek back to Manali' },
      { day: 'Day 10', title: 'Departure', description: 'Farewell, souvenir shopping' },
    ],
    image: 'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=800&h=600&fit=crop',
    category: 'Adventure',
    disabledDates: [],
    createdAt: new Date('2026-04-01'),
    updatedAt: new Date('2026-06-05'),
  },
]

const TourContext = createContext<TourContextType | undefined>(undefined)

export function TourProvider({ children }: { children: ReactNode }) {
  const [tours, setTours] = useState<Tour[]>(DEFAULT_TOURS)

  const addTour = useCallback((tourData: Omit<Tour, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTour: Tour = {
      ...tourData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    setTours(prev => [...prev, newTour])
  }, [])

  const updateTour = useCallback((id: string, tourData: Partial<Tour>) => {
    setTours(prev => prev.map(t =>
      t.id === id
        ? { ...t, ...tourData, updatedAt: new Date() }
        : t
    ))
  }, [])

  const deleteTour = useCallback((id: string) => {
    setTours(prev => prev.filter(t => t.id !== id))
  }, [])

  const getTour = useCallback((id: string) => {
    return tours.find(t => t.id === id)
  }, [tours])

  return (
    <TourContext.Provider value={{ tours, addTour, updateTour, deleteTour, getTour }}>
      {children}
    </TourContext.Provider>
  )
}

export function useTours() {
  const context = useContext(TourContext)
  if (!context) {
    throw new Error('useTours must be used within a TourProvider')
  }
  return context
}

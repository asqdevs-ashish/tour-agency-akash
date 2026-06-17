export interface TourData {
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
  itinerary: { day: string; title: string; description: string }[]
  image: string
  category: string
  disabledDates: string[]
  createdAt: string
  updatedAt: string
}

export const tours: TourData[] = [
  {
    id: "1",
    title: "Taj Mahal & Agra Fort Premium Tour",
    rating: 4.9,
    reviews: 284,
    location: "Agra, Uttar Pradesh",
    duration: "5 Days / 4 Nights",
    groupSize: "2-8 Travelers",
    price: 1299,
    overview: "Experience the breathtaking beauty of the Taj Mahal and the majestic Agra Fort on this premium 5-day guided tour.",
    highlights: [
      "Private guided tours of Taj Mahal with sunrise viewing",
      "Agra Fort exploration with expert historian guide",
      "Luxury 5-star hotel accommodations",
    ],
    itinerary: [
      { day: "Day 1", title: "Arrival in Agra", description: "Welcome reception, hotel check-in" },
      { day: "Day 2", title: "Taj Mahal Sunrise", description: "Early sunrise viewing, guided history tour" },
    ],
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=600&fit=crop",
    category: "Cultural",
    disabledDates: [],
    createdAt: new Date("2026-01-01").toISOString(),
    updatedAt: new Date("2026-06-01").toISOString(),
  },
  {
    id: "2",
    title: "Rajasthan Royal Palace & Culture Tour",
    rating: 4.8,
    reviews: 192,
    location: "Jaipur, Rajasthan",
    duration: "7 Days / 6 Nights",
    groupSize: "2-10 Travelers",
    price: 1899,
    overview: "Discover the royal heritage of Rajasthan with visits to majestic forts, palaces, and vibrant bazaars.",
    highlights: [
      "Guided tours of Amber Fort & City Palace",
      "Elephant safari and camel ride experience",
      "Traditional Rajasthani cooking class",
    ],
    itinerary: [
      { day: "Day 1", title: "Arrival in Jaipur", description: "Welcome, check-in, evening bazaar walk" },
      { day: "Day 2", title: "Amber Fort & Palace", description: "Fort tour, elephant ride" },
    ],
    image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&h=600&fit=crop",
    category: "Heritage",
    disabledDates: [],
    createdAt: new Date("2026-01-15").toISOString(),
    updatedAt: new Date("2026-05-20").toISOString(),
  },
  {
    id: "3",
    title: "Kerala Backwaters & Ayurveda Retreat",
    rating: 4.9,
    reviews: 156,
    location: "Kerala, South India",
    duration: "6 Days / 5 Nights",
    groupSize: "2-6 Travelers",
    price: 1599,
    overview: "Relax and rejuvenate on a luxurious houseboat cruise through the serene backwaters of Kerala.",
    highlights: [
      "Private houseboat cruise on backwaters",
      "Traditional Ayurvedic massage & spa",
      "Cooking demonstration of Kerala cuisine",
    ],
    itinerary: [
      { day: "Day 1", title: "Arrival in Kochi", description: "Welcome, hotel check-in, harbor cruise" },
      { day: "Day 2", title: "Houseboat Experience", description: "Board houseboat, cruise through backwaters" },
    ],
    image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800&h=600&fit=crop",
    category: "Wellness",
    disabledDates: [],
    createdAt: new Date("2026-02-01").toISOString(),
    updatedAt: new Date("2026-05-15").toISOString(),
  },
  {
    id: "4",
    title: "Varanasi Spiritual Journey",
    rating: 4.7,
    reviews: 218,
    location: "Varanasi, Uttar Pradesh",
    duration: "4 Days / 3 Nights",
    groupSize: "1-6 Travelers",
    price: 899,
    overview: "Embark on a profound spiritual journey to the ancient city of Varanasi.",
    highlights: [
      "Sunrise boat ride on the Ganges",
      "Evening Ganga Aarti ceremony viewing",
      "Visit to Sarnath Buddhist temple",
    ],
    itinerary: [
      { day: "Day 1", title: "Arrival in Varanasi", description: "Evening Ganga Aarti viewing" },
      { day: "Day 2", title: "Ganges Sunrise & Temples", description: "Boat ride at dawn, temple visits" },
    ],
    image: "https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800&h=600&fit=crop",
    category: "Spiritual",
    disabledDates: [],
    createdAt: new Date("2026-03-01").toISOString(),
    updatedAt: new Date("2026-06-10").toISOString(),
  },
  {
    id: "5",
    title: "Himalayan Trek Adventure",
    rating: 4.8,
    reviews: 137,
    location: "Himachal Pradesh",
    duration: "10 Days / 9 Nights",
    groupSize: "4-12 Travelers",
    price: 2199,
    overview: "Conquer the majestic Himalayas on this thrilling trekking adventure.",
    highlights: [
      "Guided Himalayan trek with expert sherpas",
      "Camping under star-lit mountain skies",
      "Visit to ancient mountain monasteries",
    ],
    itinerary: [
      { day: "Day 1", title: "Arrival in Manali", description: "Equipment check, briefing" },
      { day: "Day 2-3", title: "Trek to Base Camp", description: "Scenic trek through pine forests" },
    ],
    image: "https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=800&h=600&fit=crop",
    category: "Adventure",
    disabledDates: [],
    createdAt: new Date("2026-04-01").toISOString(),
    updatedAt: new Date("2026-06-05").toISOString(),
  },
]

"use client"
import { useState, useCallback, useMemo } from "react"
import type React from "react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { CalendarIcon } from "@radix-ui/react-icons"
import { format } from "date-fns"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast, Toaster } from "sonner"
import { MapPin, Compass, Plane, Sparkles, PiggyBank, Smile } from "lucide-react"
import axios from "axios"
import ItinerarySection from "./custom-components/ItinerarySection"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { motion } from "framer-motion"

const date = new Date().getFullYear()

const BUDGET_OPTIONS = {
  low: "Below Rs. 10,000",
  medium: "Rs.10,000 to Rs.20,000",
  high: "Rs.20,000 to Rs.30,000",
  premium: "Above Rs.30,000",
} as const

type BudgetOption = (typeof BUDGET_OPTIONS)[keyof typeof BUDGET_OPTIONS]

const CloudVoyageLandingPage: React.FC = () => {
  const [formState, setFormState] = useState({
    source: "",
    destination: "",
    budget: BUDGET_OPTIONS.low as BudgetOption,
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
    itinerary: "",
    includeWeather: false as boolean,
    includeRestaurants: false as boolean,
    includeEvents: false as boolean,
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = useCallback((field: string, value: any) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }))
  }, [])

  const today = useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  }, [])

  const isValidDate = useCallback((date: Date | undefined) => {
    if (!date) return true
    const currentDate = new Date()
    currentDate.setHours(0, 0, 0, 0)
    return date >= currentDate
  }, [])

  const handleDateChange = useCallback((field: "startDate" | "endDate", date: Date | undefined) => {
    if (date && !isValidDate(date)) {
      toast.error("Please select a future date")
      return
    }

    setFormState(prev => {
      const newState = { ...prev, [field]: date }

      // Additional validation for end date
      if (field === "endDate" && date && prev.startDate && date < prev.startDate) {
        toast.error("End date must be after start date")
        return prev
      }

      return newState
    })
  }, [isValidDate])

  const handleBudgetChange = useCallback((value: string) => {
    if (Object.values(BUDGET_OPTIONS).includes(value as BudgetOption)) {
      setFormState((prev) => ({
        ...prev,
        budget: value as BudgetOption,
      }));
    } else {
      toast.error("Invalid budget option selected.");
    }
  }, []);
  

  const validatePlace = async (place: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`
      );
  
      if (!response.ok) {
        throw new Error("Failed to fetch place data.");
      }
  
      const data = await response.json();
      if (data.length === 0) {
        toast.error(`"${place}" is not a valid location.`);
        return false;
      }
      return true;
    } catch (error) {
      toast.error("Error validating place. Please check your connection.");
      console.error("Error validating place:", error);
      return false;
    }
  };
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const { source, destination, startDate, endDate, budget, includeWeather, includeRestaurants, includeEvents } =
      formState

    // Validation checks
    if (!source || !destination) {
      toast.error("Please enter both source and destination.")
      setIsLoading(false)
      return
    }

    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates.")
      setIsLoading(false)
      return
    }

    if (startDate > endDate) {
      toast.error("End date must be after the start date.")
      setIsLoading(false)
      return
    }

    // Validate locations
    const isSourceValid = await validatePlace(source)
    if (!isSourceValid) {
      toast.error("Invalid source location.")
      setIsLoading(false)
      return
    }

    const isDestinationValid = await validatePlace(destination)
    if (!isDestinationValid) {
      toast.error("Invalid destination location.")
      setIsLoading(false)
      return
    }

    const duration = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)))

    try {
      toast.success("Generating itinerary for your trip...")
      const response = await axios.post("/api/auth/plan-trip", {
        prompt: `Create a ${duration} day itinerary from ${source} to ${destination} with a budget of ${budget}.${includeWeather ? " Include weather details." : ""
          }${includeRestaurants ? " Include restaurant or hotel details." : ""}${includeEvents ? " Include local events or festival details." : ""
          }`,
      })

      const data = response.data
      setFormState((prev) => ({
        ...prev,
        itinerary: data.reply || "No itinerary generated. Please try again.",
      }))
      toast.success("Itinerary generated successfully below!")
    } catch (error) {
      toast.error("Failed to generate itinerary. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="font-sans bg-gray-50 min-h-screen">
      <Toaster position="top-center" />

      {/* Header Section */}
      <header className="bg-white shadow-md w-full z-50 font-[Montserrat] top-0 sticky">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <img src="/logo.png" alt="CloudVoyage Logo" className="h-10" />
            <span className="ml-2 text-xl font-bold text-blue-600">PlanWanderly</span>
          </div>

          <Button className="bg-blue-600 hover:bg-blue-700">Plan Your Trip Now</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className="bg-gray-900 bg-opacity-50 bg-blend-overlay bg-cover bg-center min-h-[900px] md:min-h-[600px] flex items-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1739323006029-2d8452a47df6?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        }}
      >
        <div className="container mx-auto px-6 text-center font-[Montserrat]">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl text-blue-100 md:text-5xl font-bold text-red mb-4"
          >
            Your Dream Trip, Planned Perfectly
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-blue-100 mb-8"
          >
            Enter your destination, budget, and dates – let us handle the rest.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="bg-white p-6 rounded-lg shadow-lg max-w-4xl mx-auto"
          >
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 text-left">
                <Label htmlFor="source">Source</Label>
                <Input
                  id="source"
                  placeholder="Enter your starting point"
                  value={formState.source}
                  onChange={(e) => handleInputChange("source", e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="space-y-2 text-left">
                <Label htmlFor="destination">Destination</Label>
                <Input
                  id="destination"
                  placeholder="Enter your destination"
                  value={formState.destination}
                  onChange={(e) => handleInputChange("destination", e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="space-y-2 text-left">
                <Label htmlFor="budget">Budget</Label>
                <Select 
                  value={formState.budget}
                  onValueChange={handleBudgetChange}
                >
                  <SelectTrigger id="budget">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(BUDGET_OPTIONS).map(([key, value]) => (
                      <SelectItem key={key} value={value}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 text-left">
                <Label>Date Range</Label>
                <div className="flex space-x-0 md:space-x-2 md:flex-nowrap flex-wrap gap-4 md:gap-0">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-left font-normal ${!formState.startDate && "text-muted-foreground"
                          }`}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formState.startDate ? format(formState.startDate, "PPP") : <span>Start date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formState.startDate}
                        onSelect={(date) => handleDateChange("startDate", date)}
                        disabled={(date) => date < today}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full  justify-start text-left font-normal ${!formState.endDate && "text-muted-foreground"
                          }`}
                      >
                        <CalendarIcon className="mr-2 h-4 w-6" />
                        {formState.endDate ? format(formState.endDate, "PPP") : <span>End date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formState.endDate}
                        onSelect={(date) => handleDateChange("endDate", date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <div className="col-span-full">
                <Label>Additional Information</Label>
                <div className="flex flex-wrap gap-4 mt-2 justify-around">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includeWeather"
                      checked={formState.includeWeather}
                      onCheckedChange={(checked) => handleInputChange("includeWeather", checked)}
                    />
                    <label
                      htmlFor="includeWeather"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Include Weather Details
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includeRestaurants"
                      checked={formState.includeRestaurants}
                      onCheckedChange={(checked) => handleInputChange("includeRestaurants", checked)}
                    />
                    <label
                      htmlFor="includeRestaurants"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Include Restaurant or Hotel Details
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="includeEvents"
                      checked={formState.includeEvents}
                      onCheckedChange={(checked) => handleInputChange("includeEvents", checked)}
                    />
                    <label
                      htmlFor="includeEvents"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Include Local Events or Festival Details
                    </label>
                  </div>
                </div>
              </div>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white col-span-full"
                disabled={isLoading}
              >
                {isLoading ? "Planning..." : "Plan My Trip"}
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto font-[Montserrat] mt-8">
        {formState.itinerary && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <ItinerarySection
              itinerary={formState.itinerary}
            />

          </motion.div>
        )}
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-6 py-16 h-auto font-[Montserrat]">
        <h2 className="text-3xl font-bold text-center mb-8">Why Choose PlanWanderly?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <Sparkles className="w-12 h-12 text-blue-600 mb-4" />,
              title: "Personalized Itineraries",
              description: "Tailored plans based on your preferences and travel style.",
            },
            {
              icon: <PiggyBank className="w-12 h-12 text-blue-600 mb-4" />,
              title: "Budget-Friendly",
              description: "Find the best deals and save money on your dream vacation.",
            },
            {
              icon: <Smile className="w-12 h-12 text-blue-600 mb-4" />,
              title: "Easy to Use",
              description: "Simple steps to plan your perfect trip in minutes.",
            },
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white p-6 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow duration-300"
            >
              <div className="flex justify-center">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-blue-50 py-16 font-[Montserrat]">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">How PlanWanderly Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {[
              {
                icon: <MapPin className="w-12 h-12 text-white" />,
                title: "Enter Details",
                description: "Tell us your destination, budget, and dates.",
              },
              {
                icon: <Compass className="w-12 h-12 text-white" />,
                title: "Get Your Plan",
                description: "Receive a personalized itinerary for your trip.",
              },
              {
                icon: <Plane className="w-12 h-12 text-white" />,
                title: "Enjoy Your Trip",
                description: "Pack your bags and embark on your adventure!",
              },
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="text-center relative"
              >
                <div className="bg-blue-600 text-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 z-10 relative">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold mb-4">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
                {index < 2 && <div className="hidden md:block absolute top-10 left-1/2 w-full h-0.5 bg-blue-300" />}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-16 font-[Montserrat]">
        <div className="container mx-auto px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl font-bold text-white mb-4"
          >
            Ready to Explore the World?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-gray-200 mb-8"
          >
            Start planning your dream trip today and create memories that last a lifetime.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Button className="bg-white text-blue-600 hover:bg-gray-100">Plan Your Adventure Now</Button>
          </motion.div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="bg-gray-800 text-white py-12 font-[Montserrat]">
        <div className="container mx-auto px-6 flex justify-between flex-wrap md:flex-nowrap">
          <div className="md:w-1/2 w-full mb-8">
            <div className="flex items-center mb-4">
              <img src="/logo.png" alt="CloudVoyage Logo" className="h-10" />
              <span className="ml-2 text-xl font-bold text-blue-400">PlanWanderly
              </span>
            </div>
            <p className="text-gray-400">
            PlanWanderly is your ultimate trip planning partner, helping you create unforgettable travel experiences
              tailored to your preferences and budget.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">Contact Us</h3>
            <p className="text-gray-400 mb-2">Email: sarthak.vitmal.dev@gmail.com</p>
            <div className="flex space-x-4">
              <a
                href="https://www.instagram.com/_itzz_sarthak__/"
                className="text-gray-400 hover:text-white transition-colors duration-200"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                    clipRule="evenodd"
                  />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/sarthak-vitmal/"
                target="_blank"
                className="text-gray-400 hover:text-white transition-colors duration-200"
                rel="noreferrer"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.761 0 5-2.239 5-5v-14c0-2.761-2.239-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.286c-.966 0-1.75-.784-1.75-1.75s.784-1.75 1.75-1.75 1.75.784 1.75 1.75-.784 1.75-1.75 1.75zm13.5 11.286h-3v-5.357c0-1.285-.025-2.938-1.792-2.938-1.793 0-2.067 1.4-2.067 2.85v5.445h-3v-10h2.88v1.364h.041c.401-.759 1.379-1.56 2.837-1.56 3.032 0 3.601 1.994 3.601 4.588v5.608z" />
                </svg>
              </a>
              <a
                href="https://sarthakvitmal.vercel.app/"
                target="_blank"
                className="text-gray-400 hover:text-white transition-colors duration-200"
                rel="noreferrer"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2a10 10 0 00-10 10 10 10 0 0010 10 10 10 0 0010-10A10 10 0 0012 2zm-1 17.93a8.001 8.001 0 01-5.475-12.58L10 12V4a8.003 8.003 0 016 12.93A7.946 7.946 0 0111 19.93zM14 12a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="text-center mt-8 text-gray-400">© {date} PlanWanderly. All rights reserved.</div>
      </footer>
    </div>
  )
}

export default CloudVoyageLandingPage


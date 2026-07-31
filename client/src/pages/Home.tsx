import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Phone, Mail, MapPin, Star, CheckCircle2 } from "lucide-react";
import { useState } from "react";

/**
 * True North Window Cleaning - Professional Landing Page
 * 
 * Design Philosophy: Heritage Professional
 * - Navy blue (#1E3A5F) and cream color scheme
 * - Mountain heritage imagery and compass rose branding
 * - Clean, trustworthy, and approachable aesthetic
 * - Arete-inspired layout with service cards and testimonials
 */

export default function Home() {
  const [activeService, setActiveService] = useState(0);

  const services = [
    {
      title: "Interior & Exterior Window Cleaning",
      description: "Professional window cleaning for residential and commercial properties. Streak-free shine, every time.",
      icon: "🪟",
      benefits: ["Crystal clear windows", "Improved curb appeal", "Extended window lifespan"]
    },
    {
      title: "Screen Cleaning & Repair",
      description: "Remove dust, dirt, and allergens from window screens. Professional repair and replacement available.",
      icon: "🔧",
      benefits: ["Remove allergens", "Improved airflow", "Protect from pests"]
    },
    {
      title: "Gutter Cleaning",
      description: "Keep your gutters flowing freely. Prevent water damage and foundation issues with regular maintenance.",
      icon: "🌧️",
      benefits: ["Prevent water damage", "Extend gutter lifespan", "Protect foundation"]
    }
  ];

  const testimonials = [
    {
      quote: "Professional results. Clearly better. These guys transformed our home's appearance!",
      author: "Sarah M.",
      location: "Calgary, AB"
    },
    {
      quote: "Student-owned, but absolutely professional. Reliable, friendly, and great pricing.",
      author: "James T.",
      location: "Calgary, AB"
    },
    {
      quote: "100% satisfaction guaranteed - and they delivered. Highly recommend!",
      author: "Maria L.",
      location: "Calgary, AB"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/manus-storage/logo-compass_da2b273e.png" alt="True North Logo" className="w-8 h-8" />
            <div className="font-display font-bold text-lg text-primary">True North</div>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-foreground hover:text-primary transition-colors">Services</a>
            <a href="#testimonials" className="text-foreground hover:text-primary transition-colors">Testimonials</a>
            <a href="#contact" className="text-foreground hover:text-primary transition-colors">Contact</a>
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Get Free Quote
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-[600px] md:h-[700px] overflow-hidden">
        <img 
          src="/manus-storage/hero-background_7105e4ca.png" 
          alt="Professional window cleaning service" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-black/20" />
        
        <div className="relative container max-w-6xl mx-auto px-4 h-full flex flex-col justify-center">
          <div className="max-w-2xl">
            <p className="text-white/90 text-sm md:text-base font-semibold mb-4 uppercase tracking-wider">
              Local. Reliable. Student-Owned.
            </p>
            <h1 className="text-white text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
              Professional Results.<br />Clearly Better.
            </h1>
            <p className="text-white/95 text-lg md:text-xl mb-8 max-w-xl leading-relaxed">
              True North Window Cleaning brings professional expertise and reliable service to Calgary. Your windows deserve to shine.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground text-base">
                Get Your Free Quote
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Call: 587-966-8739
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 md:py-32 bg-background">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-primary font-semibold uppercase tracking-wider text-sm mb-2">Our Services</p>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground mb-4">
              Complete Window & Exterior Cleaning
            </h2>
            <p className="text-foreground/70 text-lg max-w-2xl mx-auto">
              From crystal-clear windows to pristine gutters, we handle all your exterior cleaning needs with professional precision.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {services.map((service, idx) => (
              <Card 
                key={idx}
                className="p-8 hover:shadow-lg transition-all duration-300 cursor-pointer border-border hover:border-primary/30"
                onClick={() => setActiveService(idx)}
              >
                <div className="text-5xl mb-4">{service.icon}</div>
                <h3 className="text-xl font-display font-bold text-foreground mb-3">
                  {service.title}
                </h3>
                <p className="text-foreground/70 mb-6 leading-relaxed">
                  {service.description}
                </p>
                <ul className="space-y-2">
                  {service.benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>

          {/* Why Choose Us */}
          <div className="bg-primary/5 border border-primary/10 rounded-lg p-8 md:p-12">
            <h3 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-8">
              Why Choose True North?
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">No Obligation Quotes</h4>
                  <p className="text-foreground/70">Get a free estimate with no strings attached. We're confident you'll love our service.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Competitive Pricing</h4>
                  <p className="text-foreground/70">Professional quality at fair prices. Student-owned means better value for you.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Friendly & Reliable</h4>
                  <p className="text-foreground/70">We treat your home with respect and show up when we say we will.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">100% Satisfaction Guaranteed</h4>
                  <p className="text-foreground/70">If you're not completely satisfied, we'll make it right.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 md:py-32 bg-white">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-primary font-semibold uppercase tracking-wider text-sm mb-2">What Our Customers Say</p>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-foreground">
              Trusted by Calgary Homeowners
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <Card key={idx} className="p-8 border-border hover:shadow-md transition-shadow">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-foreground/80 text-lg mb-6 italic leading-relaxed">
                  "{testimonial.quote}"
                </p>
                <div className="border-t border-border pt-4">
                  <p className="font-semibold text-foreground">{testimonial.author}</p>
                  <p className="text-foreground/60 text-sm">{testimonial.location}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-primary text-primary-foreground">
        <div className="container max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-6">
            Ready for Crystal-Clear Windows?
          </h2>
          <p className="text-lg md:text-xl mb-8 opacity-95 max-w-2xl mx-auto">
            Get your free quote today. No obligation, competitive pricing, and 100% satisfaction guaranteed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 text-base font-semibold">
              Get Free Quote
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
            >
              Call Now: 587-966-8739
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-foreground text-primary-foreground py-16 md:py-20">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/manus-storage/logo-compass_da2b273e.png" alt="True North Logo" className="w-8 h-8 invert" />
                <span className="font-display font-bold text-lg">True North</span>
              </div>
              <p className="text-primary-foreground/80 text-sm leading-relaxed">
                Professional window cleaning for Calgary. Local, reliable, student-owned.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-primary-foreground/80">
                <li><a href="#" className="hover:text-primary-foreground transition-colors">Window Cleaning</a></li>
                <li><a href="#" className="hover:text-primary-foreground transition-colors">Screen Repair</a></li>
                <li><a href="#" className="hover:text-primary-foreground transition-colors">Gutter Cleaning</a></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-primary-foreground/80">
                <li><a href="#" className="hover:text-primary-foreground transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-primary-foreground transition-colors">Testimonials</a></li>
                <li><a href="#" className="hover:text-primary-foreground transition-colors">Contact</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-3 text-sm text-primary-foreground/80">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <a href="tel:5879668739" className="hover:text-primary-foreground transition-colors">587-966-8739</a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <a href="mailto:info@truenorth.cleaning" className="hover:text-primary-foreground transition-colors">info@truenorth.cleaning</a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5" />
                  <span>Calgary, AB</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-primary-foreground/20 pt-8">
            <p className="text-center text-sm text-primary-foreground/60">
              © 2026 True North Window Cleaning. All rights reserved. | Local. Reliable. Student-Owned.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

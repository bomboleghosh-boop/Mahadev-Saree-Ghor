import { Layout } from "@/components/layout/Layout";
import { STORE_INFO } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, MessagesSquare, MapPin, Clock } from "lucide-react";

export default function Contact() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">Contact Us</h1>
          <p className="text-xl text-muted-foreground font-serif">যোগাযোগ করুন</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Details */}
          <div className="space-y-8">
            <Card className="bg-card border-border/50 shadow-sm">
              <CardContent className="p-8 space-y-8">
                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-full shrink-0">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">Visit Our Store</h3>
                    <p className="text-foreground/80 mb-1">{STORE_INFO.addressEn}</p>
                    <p className="font-serif text-muted-foreground">{STORE_INFO.addressBn}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-full shrink-0">
                    <Phone className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">Call Us</h3>
                    <p className="text-foreground/80 mb-3">We're here to help you find the perfect outfit.</p>
                    <Button asChild variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                      <a href={`tel:${STORE_INFO.phone}`}>{STORE_INFO.phone}</a>
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-[#25D366]/10 p-3 rounded-full shrink-0">
                    <MessagesSquare className="h-6 w-6 text-[#25D366]" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">WhatsApp</h3>
                    <p className="text-foreground/80 mb-3">Send us a message for quick replies and orders.</p>
                    <Button asChild className="bg-[#25D366] hover:bg-[#128C7E] text-white border-none">
                      <a href={`https://wa.me/${STORE_INFO.whatsapp}`} target="_blank" rel="noreferrer">
                        Message on WhatsApp
                      </a>
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-secondary/10 p-3 rounded-full shrink-0">
                    <Clock className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl mb-2">Store Hours</h3>
                    <p className="text-foreground/80">Everyday: 10:00 AM - 9:00 PM</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Map Embed */}
          <div className="h-full min-h-[400px] rounded-2xl overflow-hidden shadow-sm border border-border/50">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14725.688320499648!2d88.2435773!3d22.6753443!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39f883210ab15967%3A0xcda1df0e79165243!2sChanditala%2C%20West%20Bengal!5e0!3m2!1sen!2sin!4v1709668351536!5m2!1sen!2sin" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Mahadev Saree Ghor Location"
              className="grayscale-[0.2] contrast-[0.9]"
            ></iframe>
          </div>
        </div>
      </div>
    </Layout>
  );
}

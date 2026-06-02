import { STORE_INFO } from "@/lib/constants";
import { Phone, MapPin, MessagesSquare } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-muted text-muted-foreground py-12 border-t mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-serif font-bold text-xl text-foreground mb-2">{STORE_INFO.nameEn}</h3>
            <h4 className="font-serif text-lg mb-4">{STORE_INFO.nameBn}</h4>
            <p className="text-sm max-w-xs">
              A neighborhood Bengali saree and clothing shop. Rich, warm, celebratory, and trustworthy. Every element handpicked for you.
            </p>
          </div>
          
          <div>
            <h3 className="font-serif font-bold text-lg text-foreground mb-4">Contact Info</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span>{STORE_INFO.addressEn}<br/>{STORE_INFO.addressBn}</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <a href={`tel:${STORE_INFO.phone}`} className="hover:text-primary transition-colors">
                  {STORE_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <MessagesSquare className="h-5 w-5 text-primary shrink-0" />
                <a href={`https://wa.me/${STORE_INFO.whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">
                  WhatsApp Order
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-serif font-bold text-lg text-foreground mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-sm hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/products" className="text-sm hover:text-primary transition-colors">Collection</Link></li>
              <li><Link href="/contact" className="text-sm hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="/admin/login" className="text-sm hover:text-primary transition-colors">Admin Login</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} {STORE_INFO.nameEn}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

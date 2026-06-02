import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { CATEGORIES } from "@/lib/constants";

export function ProductCard({ product }: { product: Product }) {
  const categoryInfo = CATEGORIES.find(c => c.id === product.category) || CATEGORIES[0];
  const imageUrl = product.imageUrl ? `/api/storage${product.imageUrl}` : "https://images.unsplash.com/photo-1583391733959-b2f249bd8d8d?q=80&w=600&auto=format&fit=crop";

  return (
    <Link href={`/products/${product.id}`} className="group h-full flex">
      <Card className="flex flex-col h-full overflow-hidden hover:shadow-md transition-shadow duration-300 w-full rounded-xl border-border/60">
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <img 
            src={imageUrl} 
            alt={product.name} 
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {!product.inStock && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center backdrop-blur-[2px]">
              <Badge variant="destructive" className="text-sm px-3 py-1 uppercase tracking-wider font-semibold">
                Out of Stock
              </Badge>
            </div>
          )}
          <Badge className="absolute top-2 right-2 bg-background/90 text-foreground hover:bg-background/90 font-medium">
            {categoryInfo.bn}
          </Badge>
        </div>
        <CardContent className="p-4 flex-1 flex flex-col">
          <h3 className="font-serif font-bold text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-muted-foreground font-serif text-sm mb-2 line-clamp-1">
            {product.nameBn}
          </p>
          <div className="mt-auto pt-2">
            <span className="font-semibold text-lg text-primary">₹{product.price.toLocaleString("en-IN")}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

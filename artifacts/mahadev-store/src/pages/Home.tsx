import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product/ProductCard";
import { useGetFeaturedProducts } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES } from "@/lib/constants";

export default function Home() {
  const { data: products, isLoading } = useGetFeaturedProducts({ limit: 8 });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative w-full h-[80dvh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/40 z-10" />
          <img 
            src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=2000&auto=format&fit=crop" 
            alt="Beautiful Bengali Sarees" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-20 text-center text-white px-4 max-w-4xl mx-auto space-y-6">
          <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tight text-white drop-shadow-lg">
            মহাদেব শাড়ি ঘর
          </h1>
          <p className="text-xl md:text-2xl font-serif text-white/90 drop-shadow-md">
            Celebrate Every Moment With Tradition
          </p>
          <div className="pt-8">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white border-none text-lg px-8 py-6 rounded-full shadow-lg transition-transform hover:scale-105">
              <Link href="/products">Explore Collection</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 container mx-auto px-4">
        <div className="text-center mb-12 space-y-4">
          <h2 className="font-serif text-4xl font-bold text-foreground">Featured Collection</h2>
          <p className="text-muted-foreground font-serif text-lg">আমাদের সেরা কালেকশন</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex flex-col space-y-3">
                <Skeleton className="h-[300px] w-full rounded-xl" />
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            No featured products found.
          </div>
        )}

        <div className="mt-16 text-center">
          <Button asChild variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-white rounded-full">
            <Link href="/products">View All Products</Link>
          </Button>
        </div>
      </section>

      {/* Category Showcase */}
      <section className="py-20 bg-muted/50 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 space-y-4">
            <h2 className="font-serif text-4xl font-bold text-foreground">Shop by Category</h2>
            <p className="text-muted-foreground font-serif text-lg">পছন্দের ধরণ বেছে নিন</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.slice(0, 5).map(cat => (
              <Link key={cat.id} href={`/products?category=${encodeURIComponent(cat.id)}`}>
                <div className="bg-card hover:bg-primary/5 border border-border/50 rounded-xl p-6 text-center transition-all duration-300 hover:shadow-md hover:-translate-y-1 cursor-pointer group">
                  <h3 className="font-serif font-bold text-lg text-foreground group-hover:text-primary transition-colors">{cat.en}</h3>
                  <p className="text-sm text-muted-foreground font-serif mt-1">{cat.bn}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}

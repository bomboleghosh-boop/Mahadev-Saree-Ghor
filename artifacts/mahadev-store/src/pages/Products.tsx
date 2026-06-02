import { Layout } from "@/components/layout/Layout";
import { ProductCard } from "@/components/product/ProductCard";
import { useListProducts } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";
import { CATEGORIES } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 20;

export default function Products() {
  const searchParams = new URLSearchParams(window.location.search);
  const categoryParam = searchParams.get("category") || "all";
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const { data: allProducts, isLoading } = useListProducts({
    category: categoryParam !== "all" ? categoryParam : undefined,
    search: search || undefined,
  });

  const products = allProducts?.slice(0, visibleCount) ?? [];
  const hasMore = (allProducts?.length ?? 0) > visibleCount;

  const handleCategoryChange = (val: string) => {
    setVisibleCount(PAGE_SIZE);
    if (val === "all") {
      window.history.pushState({}, "", "/products");
    } else {
      window.history.pushState({}, "", `/products?category=${encodeURIComponent(val)}`);
    }
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10">
          <div>
            <h1 className="font-serif text-4xl font-bold text-foreground">Our Collection</h1>
            <p className="text-muted-foreground font-serif text-lg mt-2">আমাদের সমগ্র কালেকশন</p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={handleSearchChange}
              className="pl-10 rounded-full border-border/80 focus-visible:ring-primary"
            />
          </div>
        </div>

        <Tabs defaultValue={categoryParam} onValueChange={handleCategoryChange} className="w-full mb-10">
          <TabsList className="w-full flex flex-wrap h-auto bg-transparent justify-start gap-2 p-0">
            <TabsTrigger
              value="all"
              className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-border bg-card hover:bg-muted"
            >
              All (সব)
            </TabsTrigger>
            {CATEGORIES.map((cat) => (
              <TabsTrigger
                key={cat.id}
                value={cat.id}
                className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-border bg-card hover:bg-muted"
              >
                {cat.en} ({cat.bn})
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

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
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-12">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full px-10 border-primary text-primary hover:bg-primary hover:text-white"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  Load More ({(allProducts?.length ?? 0) - visibleCount} more)
                </Button>
              </div>
            )}

            {!hasMore && allProducts && allProducts.length > PAGE_SIZE && (
              <p className="text-center text-muted-foreground mt-10 text-sm">
                Showing all {allProducts.length} products
              </p>
            )}
          </>
        ) : (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-border/50">
            <h3 className="font-serif text-2xl font-bold text-foreground mb-2">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your search or category filter.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

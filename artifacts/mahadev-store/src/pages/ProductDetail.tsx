import { Layout } from "@/components/layout/Layout";
import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { CATEGORIES, STORE_INFO } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Phone, MessagesSquare, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  
  const { data: product, isLoading } = useGetProduct(productId, { 
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) } 
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-2 gap-12">
            <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
            <div className="space-y-6">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-8 w-1/3" />
              <div className="space-y-2 pt-6">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="font-serif text-3xl font-bold mb-4">Product Not Found</h1>
          <Button asChild>
            <Link href="/products">Back to Collection</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const categoryInfo = CATEGORIES.find(c => c.id === product.category) || CATEGORIES[0];
  const imageUrl = product.imageUrl ? `/api/storage${product.imageUrl}` : "https://images.unsplash.com/photo-1583391733959-b2f249bd8d8d?q=80&w=1000&auto=format&fit=crop";

  const messageText = encodeURIComponent(`Hi, I am interested in ${product.name} (${product.nameBn}) - ₹${product.price}`);
  const whatsappUrl = `https://wa.me/${STORE_INFO.whatsapp}?text=${messageText}`;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <Button asChild variant="ghost" className="mb-8 -ml-4 hover:bg-transparent hover:text-primary">
          <Link href="/products" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Collection
          </Link>
        </Button>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
          {/* Image */}
          <div className="relative rounded-2xl overflow-hidden bg-muted border border-border/50 shadow-sm aspect-[3/4] md:aspect-auto md:h-[80vh]">
            <img 
              src={imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
            {!product.inStock && (
              <div className="absolute inset-0 bg-background/60 flex items-center justify-center backdrop-blur-sm">
                <span className="bg-destructive text-destructive-foreground px-6 py-2 rounded-full text-xl font-bold uppercase tracking-wider">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="mb-6">
              <Badge variant="secondary" className="mb-4 text-sm px-3 py-1 bg-secondary/10 text-secondary-foreground border-secondary/20">
                {categoryInfo.en} • {categoryInfo.bn}
              </Badge>
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-3 leading-tight">
                {product.name}
              </h1>
              <h2 className="font-serif text-2xl text-muted-foreground mb-6">
                {product.nameBn}
              </h2>
              
              <div className="flex items-center gap-4 mb-8">
                <span className="text-4xl font-bold text-primary">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                {product.inStock ? (
                  <Badge className="bg-green-500 hover:bg-green-600 text-white">In Stock</Badge>
                ) : (
                  <Badge variant="destructive">Out of Stock</Badge>
                )}
              </div>
            </div>

            <div className="prose prose-stone dark:prose-invert max-w-none mb-10">
              <p className="text-lg leading-relaxed text-foreground/80">{product.description}</p>
              {product.descriptionBn && (
                <p className="text-lg leading-relaxed font-serif text-muted-foreground mt-4">{product.descriptionBn}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-auto space-y-4 pt-8 border-t border-border">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-4">To order, contact us:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button asChild size="lg" className="w-full h-14 text-lg bg-[#25D366] hover:bg-[#128C7E] text-white border-none">
                  <a href={whatsappUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2">
                    <MessagesSquare className="h-5 w-5" />
                    WhatsApp Order
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full h-14 text-lg border-primary text-primary hover:bg-primary hover:text-white">
                  <a href={`tel:${STORE_INFO.phone}`} className="flex items-center justify-center gap-2">
                    <Phone className="h-5 w-5" />
                    Call to Order
                  </a>
                </Button>
              </div>
              {!product.inStock && (
                <p className="text-center text-sm text-destructive mt-4 font-medium">
                  Please call to check when this item will be restocked.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

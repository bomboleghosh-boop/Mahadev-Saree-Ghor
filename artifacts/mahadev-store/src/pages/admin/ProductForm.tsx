import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useGetProduct, useCreateProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { useUpload } from "@/hooks/use-upload";
import { getAdminHeaders } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CATEGORIES } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Upload, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  nameBn: z.string().min(1, "Bengali name is required"),
  description: z.string().min(1, "Description is required"),
  descriptionBn: z.string().optional(),
  price: z.coerce.number().min(0, "Price must be positive"),
  category: z.string().min(1, "Category is required"),
  inStock: z.boolean().default(true),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function ProductForm() {
  const { id } = useParams();
  const isEditing = !!id && id !== "new";
  const productId = parseInt(id || "0", 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { uploadFile, isUploading } = useUpload();
  
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const { data: product, isLoading: isLoadingProduct } = useGetProduct(productId, {
    query: { enabled: isEditing, queryKey: getGetProductQueryKey(productId) }
  });

  const createMutation = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product created successfully" });
        setLocation("/admin");
      },
      onError: () => toast({ title: "Failed to create product", variant: "destructive" })
    }
  });

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      nameBn: "",
      description: "",
      descriptionBn: "",
      price: 0,
      category: "",
      inStock: true,
    }
  });

  useEffect(() => {
    if (isEditing && product) {
      form.reset({
        name: product.name,
        nameBn: product.nameBn,
        description: product.description,
        descriptionBn: product.descriptionBn || "",
        price: product.price,
        category: product.category,
        inStock: product.inStock,
      });
      setImageUrl(product.imageUrl || null);
    }
  }, [isEditing, product, form]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const path = await uploadFile(file);
    if (path) setImageUrl(path);
  };

  const onSubmit = async (values: ProductFormValues) => {
    const payload = { ...values, imageUrl: imageUrl || undefined };
    
    if (isEditing) {
      try {
        const res = await fetch(`/api/products/${productId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...getAdminHeaders()
          },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error("Failed to update");
        queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(productId) });
        toast({ title: "Product updated successfully" });
        setLocation("/admin");
      } catch (err) {
        toast({ title: "Failed to update product", variant: "destructive" });
      }
    } else {
      createMutation.mutate(
        { data: payload },
        { request: { headers: getAdminHeaders() } }
      );
    }
  };

  if (isEditing && isLoadingProduct) {
    return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin"><ArrowLeft className="h-5 w-5" /></Link>
        </Button>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          {isEditing ? "Edit Product" : "Add New Product"}
        </h1>
      </div>

      <Card className="border-border">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Image Upload */}
              <div className="space-y-4">
                <Label>Product Image</Label>
                <div className="flex items-start gap-6">
                  <div className="w-40 h-40 bg-muted rounded-xl border-2 border-dashed border-border flex items-center justify-center overflow-hidden shrink-0">
                    {imageUrl ? (
                      <img src={`/api/storage${imageUrl}`} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="space-y-2 flex-1 pt-4">
                    <Input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload}
                      disabled={isUploading}
                    />
                    <p className="text-sm text-muted-foreground">
                      {isUploading ? "Uploading..." : "Upload a high quality product image."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name (English)</FormLabel>
                      <FormControl><Input {...field} placeholder="e.g. Red Silk Saree" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nameBn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name (Bengali)</FormLabel>
                      <FormControl><Input {...field} placeholder="e.g. লাল সিল্ক শাড়ি" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (₹)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.en} ({cat.bn})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (English)</FormLabel>
                      <FormControl><Textarea {...field} rows={4} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="descriptionBn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Bengali) - Optional</FormLabel>
                      <FormControl><Textarea {...field} rows={4} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="inStock"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">In Stock</FormLabel>
                      <p className="text-sm text-muted-foreground">Is this product currently available?</p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-4">
                <Button asChild variant="outline">
                  <Link href="/admin">Cancel</Link>
                </Button>
                <Button type="submit" disabled={createMutation.isPending || isUploading} className="min-w-[120px]">
                  {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Product"}
                </Button>
              </div>

            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

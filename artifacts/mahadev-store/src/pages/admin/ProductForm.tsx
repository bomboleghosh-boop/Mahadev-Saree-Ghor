import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetProduct,
  useCreateProduct,
  useUpdateProduct,
  getGetProductQueryKey,
  getListProductsQueryKey,
  getGetProductStatsQueryKey,
} from "@workspace/api-client-react";
import { useUpload } from "@/hooks/use-upload";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CATEGORIES } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Camera, Loader2, X } from "lucide-react";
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data: product, isLoading: isLoadingProduct } = useGetProduct(productId, {
    query: { enabled: isEditing, queryKey: getGetProductQueryKey(productId) },
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetProductStatsQueryKey() });
    if (isEditing) {
      queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(productId) });
    }
  };

  const createMutation = useCreateProduct({
    mutation: {
      onSuccess: () => {
        invalidateAll();
        toast({ title: "Product created successfully" });
        setLocation("/admin");
      },
      onError: () => toast({ title: "Failed to create product", variant: "destructive" }),
    },
  });

  const updateMutation = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        invalidateAll();
        toast({ title: "Product updated successfully" });
        setLocation("/admin");
      },
      onError: () => toast({ title: "Failed to update product", variant: "destructive" }),
    },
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
    },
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
      if (product.imageUrl) {
        setImageUrl(product.imageUrl);
        setImagePreview(`/api/storage${product.imageUrl}`);
      }
    }
  }, [isEditing, product, form]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localPreview = URL.createObjectURL(file);
    setImagePreview(localPreview);

    const path = await uploadFile(file);
    if (path) {
      setImageUrl(path);
    } else {
      setImagePreview(imageUrl ? `/api/storage${imageUrl}` : null);
    }
  };

  const clearImage = () => {
    setImageUrl(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = (values: ProductFormValues) => {
    const payload = { ...values, imageUrl: imageUrl ?? undefined };
    if (isEditing) {
      updateMutation.mutate({ id: productId, data: payload });
    } else {
      createMutation.mutate({ data: payload });
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoadingProduct) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          {isEditing ? "Edit Product" : "Add New Product"}
        </h1>
      </div>

      <Card className="border-border">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

              {/* Image Upload — mobile-friendly tap target */}
              <div className="space-y-3">
                <p className="text-sm font-medium leading-none">Product Image</p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                  disabled={isUploading}
                />

                {imagePreview ? (
                  <div className="relative w-full max-w-xs rounded-xl overflow-hidden border border-border">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full aspect-[3/4] object-cover"
                    />
                    {isUploading && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <span className="ml-2 text-sm font-medium">Uploading…</span>
                      </div>
                    )}
                    {!isUploading && (
                      <div className="absolute top-2 right-2 flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="gap-1 shadow"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Camera className="h-4 w-4" /> Change
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          className="h-8 w-8 shadow"
                          onClick={clearImage}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="w-full max-w-xs aspect-[3/4] rounded-xl border-2 border-dashed border-border bg-muted hover:bg-muted/80 active:bg-muted/60 flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer touch-manipulation"
                  >
                    <Camera className="h-10 w-10 text-muted-foreground" />
                    <div className="text-center px-4">
                      <p className="font-medium text-foreground">Tap to upload photo</p>
                      <p className="text-sm text-muted-foreground mt-1">Choose from gallery or camera</p>
                    </div>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name (English)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. Red Silk Saree" />
                      </FormControl>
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
                      <FormControl>
                        <Input {...field} placeholder="e.g. লাল সিল্ক শাড়ি" />
                      </FormControl>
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
                      <FormControl>
                        <Input type="number" inputMode="numeric" {...field} />
                      </FormControl>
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORIES.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.en} ({cat.bn})
                            </SelectItem>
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
                      <FormControl>
                        <Textarea {...field} rows={4} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="descriptionBn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Bengali) — Optional</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={4} />
                      </FormControl>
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
                <Button type="submit" disabled={isSaving || isUploading} className="min-w-[120px]">
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isEditing ? (
                    "Save Changes"
                  ) : (
                    "Add Product"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

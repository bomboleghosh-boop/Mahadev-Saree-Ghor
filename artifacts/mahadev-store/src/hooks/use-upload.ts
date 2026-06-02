import { useState } from "react";
import { useRequestUploadUrl } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const requestUpload = useRequestUploadUrl();
  const { toast } = useToast();

  const uploadFile = async (file: File): Promise<string | null> => {
    setIsUploading(true);
    try {
      // 1. Request presigned URL
      const { uploadURL, objectPath } = await requestUpload.mutateAsync({
        data: {
          name: file.name,
          size: file.size,
          contentType: file.type,
        }
      });

      // 2. Upload file directly to GCS
      const res = await fetch(uploadURL, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!res.ok) {
        throw new Error("Failed to upload to storage");
      }

      return objectPath;
    } catch (err) {
      console.error("Upload error:", err);
      toast({
        title: "Upload Failed",
        description: "There was an error uploading your image.",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadFile, isUploading };
}

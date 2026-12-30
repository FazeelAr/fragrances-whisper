import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { cloudinary };

export async function uploadProductImage(
  fileBase64: string,
  productSlug: string
): Promise<{ url: string; publicId: string; isFallback?: boolean }> {
  try {
    const result = await cloudinary.uploader.upload(fileBase64, {
      folder: `fragrance-whisper/products/${productSlug}`,
      transformation: [
        { width: 800, height: 800, crop: "fill", gravity: "center" },
        { quality: "auto", fetch_format: "auto" },
      ],
    });
    return { url: result.secure_url, publicId: result.public_id };
  } catch (err: any) {
    console.warn(
      "Cloudinary product upload unavailable, using database data URL fallback:",
      err?.message || err
    );
    return { url: fileBase64, publicId: "", isFallback: true };
  }
}

export async function uploadCategoryImage(
  fileBase64: string,
  categorySlug: string
): Promise<{ url: string; publicId: string; isFallback?: boolean }> {
  try {
    const result = await cloudinary.uploader.upload(fileBase64, {
      folder: `fragrance-whisper/categories/${categorySlug}`,
      transformation: [
        { width: 800, height: 800, crop: "fill", gravity: "center" },
        { quality: "auto", fetch_format: "auto" },
      ],
    });
    return { url: result.secure_url, publicId: result.public_id };
  } catch (err: any) {
    console.warn(
      "Cloudinary category upload unavailable, using database data URL fallback:",
      err?.message || err
    );
    return { url: fileBase64, publicId: "", isFallback: true };
  }
}

export async function uploadPaymentReceipt(
  fileBase64: string,
  orderNumber: string
): Promise<{ url: string; publicId: string }> {
  const result = await cloudinary.uploader.upload(fileBase64, {
    folder: `fragrance-whisper/receipts/${orderNumber}`,
    resource_type: "auto",
  });
  return { url: result.secure_url, publicId: result.public_id };
}

export async function deleteProductImage(publicId: string): Promise<void> {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId);
}

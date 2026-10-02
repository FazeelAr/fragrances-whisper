import { db } from "@/src/lib/db";
import { NextRequest, NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{ orderNumber: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { orderNumber } = await params;

    if (!orderNumber) {
      return new NextResponse("Order number is required", { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { orderNumber },
      select: { paymentReceiptUrl: true, orderNumber: true },
    });

    if (!order || !order.paymentReceiptUrl) {
      return new NextResponse("Receipt not found for this order", { status: 404 });
    }

    // If it's a Cloudinary or external URL, redirect directly
    if (order.paymentReceiptUrl.startsWith("http://") || order.paymentReceiptUrl.startsWith("https://")) {
      return NextResponse.redirect(order.paymentReceiptUrl);
    }

    // If it's a base64 Data URL, decode and serve with appropriate mime type
    if (order.paymentReceiptUrl.startsWith("data:")) {
      const commaIdx = order.paymentReceiptUrl.indexOf(",");
      if (commaIdx === -1) {
        return new NextResponse("Invalid receipt format", { status: 500 });
      }

      const header = order.paymentReceiptUrl.substring(0, commaIdx);
      const base64Data = order.paymentReceiptUrl.substring(commaIdx + 1);

      const mimeMatch = header.match(/data:(.*?);/);
      const contentType = mimeMatch ? mimeMatch[1] : "image/jpeg";

      const buffer = Buffer.from(base64Data, "base64");

      return new NextResponse(buffer, {
        headers: {
          "Content-Type": contentType,
          "Content-Length": buffer.length.toString(),
          "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
          "Content-Disposition": `inline; filename="receipt-${orderNumber}.${contentType.split("/")[1] || "jpg"}"`,
        },
      });
    }

    return new NextResponse("Receipt format not recognized", { status: 500 });
  } catch (err: any) {
    console.error("Receipt API error:", err);
    return new NextResponse("Internal server error", { status: 500 });
  }
}

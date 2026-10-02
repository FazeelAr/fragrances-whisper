"use client";

import { useState } from "react";
import {
  BANK_NAME,
  BANK_ACCOUNT_TITLE,
  BANK_ACCOUNT_NUMBER,
  BANK_IBAN,
  EASYPAISA_NUMBER,
  EASYPAISA_TITLE,
  WHATSAPP_NUMBER,
  WHATSAPP_DISPLAY,
  STORE_NAME,
} from "@/src/lib/constants";
import {
  Building2,
  Smartphone,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  UploadCloud,
  Loader2,
  CheckCircle2,
  FileImage,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { uploadOrderReceiptAction } from "@/src/features/orders/actions";

interface PaymentDetailsCardProps {
  orderNumber: string;
  totalFormatted: string;
  rawTotal: number;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  items: Array<{ name: string; quantity: number }>;
  initialReceiptUrl?: string | null;
}

export default function PaymentDetailsCard({
  orderNumber,
  totalFormatted,
  rawTotal,
  customerName,
  customerPhone,
  shippingAddress,
  items,
  initialReceiptUrl = null,
}: PaymentDetailsCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Receipt upload state
  const [receiptUrl, setReceiptUrl] = useState<string | null>(initialReceiptUrl);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(!!initialReceiptUrl);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);

    if (!file) return;

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setUploadError("Please select an image file (PNG, JPG, WEBP) or PDF.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setUploadError("File size exceeds 8MB. Please choose a smaller image.");
      return;
    }

    setSelectedFile(file);

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUploadReceipt = async () => {
    if (!selectedFile) {
      setUploadError("Please select a receipt screenshot or photo first.");
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        const res = await uploadOrderReceiptAction(orderNumber, base64Data);

        if (res.success && res.receiptUrl) {
          setReceiptUrl(res.receiptUrl);
          setUploadSuccess(true);
          setSelectedFile(null);
        } else {
          setUploadError(res.error || "Failed to upload receipt. Please try again.");
        }
        setIsUploading(false);
      };
      reader.onerror = () => {
        setUploadError("Could not read file. Please select another image.");
        setIsUploading(false);
      };
    } catch (err: any) {
      setUploadError(err.message || "An unexpected error occurred during upload.");
      setIsUploading(false);
    }
  };

  const itemsListText = items
    .map((item) => `• ${item.name} (x${item.quantity})`)
    .join("\n");

  const receiptAttachedText = receiptUrl
    ? `\n*App Receipt Record:* ${receiptUrl}\n(Receipt uploaded to database on ${STORE_NAME})`
    : `\n[I have attached the screenshot of my transfer receipt below]`;

  const whatsappMessage = `Hello ${STORE_NAME},

I have transferred the payment for my order. Here are the details:

*Order Number:* ${orderNumber}
*Customer:* ${customerName}
*Total Amount:* PKR ${rawTotal.toLocaleString()}
*Phone:* ${customerPhone}
*Shipping Address:* ${shippingAddress}

*Items:*
${itemsListText}
${receiptAttachedText}`;

  const formattedWhatsAppNumber = WHATSAPP_NUMBER.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${formattedWhatsAppNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="space-y-6 pt-1">
      {/* Step Indicator Header */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg p-4 text-xs font-sans text-stone-700 space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-amber-900 uppercase tracking-wide">
          <ShieldCheck className="h-4 w-4 text-amber-700" />
          <span>Complete Your Order Confirmation</span>
        </div>
        <p className="leading-relaxed">
          Please transfer <strong className="text-stone-900 font-semibold">{totalFormatted}</strong> to either account below,{" "}
          <strong className="text-amber-900">upload the payment receipt here on the app</strong>, and then share it on WhatsApp so we have the verified record on both sides.
        </p>
      </div>

      {/* STEP 1: Payment Accounts */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 text-[10px] font-bold text-white">
            1
          </span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
            Transfer Amount: {totalFormatted}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Allied Bank */}
          <div className="bg-stone-50/80 border border-stone-200/80 rounded-xl p-4 flex flex-col justify-between space-y-3 relative hover:border-amber-400/60 transition-colors">
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                      {BANK_NAME}
                    </h4>
                    <span className="text-[10px] text-stone-500">Bank Transfer</span>
                  </div>
                </div>
                <span className="text-[10px] bg-blue-100/80 text-blue-800 font-semibold px-2 py-0.5 rounded-full">
                  Direct ABL
                </span>
              </div>

              <div className="space-y-2 text-xs font-sans">
                <div>
                  <span className="text-[10px] text-stone-500 uppercase tracking-wider block">
                    Account Title
                  </span>
                  <span className="font-semibold text-stone-900">{BANK_ACCOUNT_TITLE}</span>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-500 uppercase tracking-wider">
                      Account Number
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("bank_acc", BANK_ACCOUNT_NUMBER)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 hover:text-amber-800"
                    >
                      {copiedKey === "bank_acc" ? (
                        <>
                          <Check className="h-3 w-3 text-green-600" />
                          <span className="text-green-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <span className="font-mono font-bold text-stone-900 text-xs block bg-white px-2 py-1 rounded border border-stone-200/60 mt-0.5 select-all">
                    {BANK_ACCOUNT_NUMBER}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-500 uppercase tracking-wider">IBAN</span>
                    <button
                      type="button"
                      onClick={() => handleCopy("bank_iban", BANK_IBAN)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 hover:text-amber-800"
                    >
                      {copiedKey === "bank_iban" ? (
                        <>
                          <Check className="h-3 w-3 text-green-600" />
                          <span className="text-green-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <span className="font-mono font-bold text-stone-900 text-[11px] block bg-white px-2 py-1 rounded border border-stone-200/60 mt-0.5 select-all break-all">
                    {BANK_IBAN}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Easypaisa */}
          <div className="bg-stone-50/80 border border-stone-200/80 rounded-xl p-4 flex flex-col justify-between space-y-3 relative hover:border-emerald-400/60 transition-colors">
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-stone-900 uppercase tracking-wide">
                      Easypaisa
                    </h4>
                    <span className="text-[10px] text-stone-500">Mobile Wallet</span>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-100/80 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
                  Instant Wallet
                </span>
              </div>

              <div className="space-y-2 text-xs font-sans">
                <div>
                  <span className="text-[10px] text-stone-500 uppercase tracking-wider block">
                    Account Title
                  </span>
                  <span className="font-semibold text-stone-900">{EASYPAISA_TITLE}</span>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-500 uppercase tracking-wider">
                      Easypaisa Mobile Number
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy("easypaisa", EASYPAISA_NUMBER)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800"
                    >
                      {copiedKey === "easypaisa" ? (
                        <>
                          <Check className="h-3 w-3 text-green-600" />
                          <span className="text-green-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <span className="font-mono font-bold text-stone-900 text-sm block bg-white px-2 py-1.5 rounded border border-stone-200/60 mt-0.5 select-all text-emerald-900">
                    {EASYPAISA_NUMBER}
                  </span>
                </div>

                <div className="pt-2 text-[11px] text-stone-500 leading-normal">
                  Send via Easypaisa App or *786# to mobile account number above.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STEP 2: Upload Receipt on App */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
              receiptUrl ? "bg-green-600 text-white" : "bg-amber-600 text-white"
            }`}>
              {receiptUrl ? "✓" : "2"}
            </span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
              Upload Payment Receipt on App
            </h3>
          </div>
          {receiptUrl && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
              <CheckCircle2 className="h-3 w-3 text-green-600" />
              Receipt Saved to Order
            </span>
          )}
        </div>

        {receiptUrl ? (
          /* Receipt Already Uploaded Card */
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg border border-emerald-300 bg-white overflow-hidden flex-shrink-0 flex items-center justify-center">
                  <img
                    src={receiptUrl}
                    alt="Uploaded payment receipt"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-emerald-950">
                    Receipt Attached to Order #{orderNumber}
                  </h4>
                  <p className="text-[11px] text-emerald-700">
                    Saved in store database. You can now confirm on WhatsApp.
                  </p>
                </div>
              </div>
              <a
                href={receiptUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-emerald-800 hover:text-emerald-900 underline inline-flex items-center gap-0.5 flex-shrink-0"
              >
                View <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Option to replace */}
            <div className="pt-2 border-t border-emerald-200/60 flex items-center justify-between text-[11px] text-stone-500">
              <span>Uploaded the wrong receipt?</span>
              <button
                type="button"
                onClick={() => {
                  setReceiptUrl(null);
                  setPreviewUrl(null);
                  setSelectedFile(null);
                  setUploadSuccess(false);
                }}
                className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline"
              >
                <RefreshCw className="h-3 w-3" /> Upload Different File
              </button>
            </div>
          </div>
        ) : (
          /* Upload Card */
          <div className="bg-stone-50/90 border border-dashed border-stone-300 hover:border-amber-500/60 rounded-xl p-4 transition-colors space-y-4">
            <div className="space-y-1">
              <label
                htmlFor="receipt-upload"
                className="block text-xs font-semibold text-stone-800 cursor-pointer"
              >
                Select Transfer Screenshot / Receipt Image:
              </label>
              <p className="text-[11px] text-stone-500">
                Supports JPG, PNG, WEBP or PDF (max 8MB). Uploading creates a verified record on your order.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <label
                htmlFor="receipt-upload"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 px-4 py-2 text-xs font-medium text-stone-700 cursor-pointer shadow-xs transition-colors"
              >
                <FileImage className="h-4 w-4 text-amber-600" />
                <span>{selectedFile ? "Change Image" : "Choose Screenshot"}</span>
              </label>
              <input
                id="receipt-upload"
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="sr-only"
                disabled={isUploading}
              />

              <span className="text-xs text-stone-600 truncate max-w-xs">
                {selectedFile ? selectedFile.name : "No file selected"}
              </span>

              {selectedFile && (
                <button
                  type="button"
                  onClick={handleUploadReceipt}
                  disabled={isUploading}
                  className="w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center gap-2 rounded-lg bg-amber-600 hover:bg-amber-700 active:bg-amber-800 px-4 py-2 text-xs font-bold text-white transition-all shadow-sm disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-3.5 w-3.5" />
                      <span>Upload Receipt Now</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Live Image Preview */}
            {previewUrl && (
              <div className="relative rounded-lg border border-stone-200 bg-white p-2 flex items-center gap-3">
                <img
                  src={previewUrl}
                  alt="Receipt Preview"
                  className="h-16 w-16 object-cover rounded-md border border-stone-200 flex-shrink-0"
                />
                <div className="text-xs text-stone-600">
                  <p className="font-semibold text-stone-900 truncate">{selectedFile?.name}</p>
                  <p className="text-[11px] text-stone-400">
                    Ready to upload. Click <strong className="text-amber-700">"Upload Receipt Now"</strong> to save to order record.
                  </p>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* STEP 3: WhatsApp Action Section */}
      <div className="space-y-3 pt-3 border-t border-stone-200">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
            3
          </span>
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">
            Send on WhatsApp for Verification
          </h3>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-stone-700 font-sans">
            {receiptUrl
              ? "Your receipt is safely uploaded to our app! Now send on WhatsApp for priority processing:"
              : "Next, send your receipt details to WhatsApp for instant confirmation:"}
          </p>
          <p className="text-[11px] text-stone-500 font-sans">
            Official WhatsApp:{" "}
            <span className="font-semibold text-stone-700">{WHATSAPP_DISPLAY}</span>.
          </p>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 px-6 py-3.5 text-sm font-semibold text-white transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.665.989 3.637 1.51 5.353 1.512 5.464 0 9.91-4.444 9.913-9.913.002-2.65-1.02-5.14-2.877-6.998C17.18 1.895 14.69 1.872 12.01 1.872c-5.467 0-9.913 4.446-9.916 9.913-.001 1.907.493 3.77 1.42 5.41l-.995 3.637 3.528-.928zM17.586 14.39c-.3-.149-1.777-.878-2.05-.976-.272-.1-.47-.149-.667.149-.198.298-.767.977-.94 1.175-.173.197-.347.223-.647.075-.3-.149-1.266-.466-2.41-1.487-.89-.794-1.49-1.775-1.665-2.073-.173-.299-.018-.46.131-.609.135-.133.3-.347.449-.52.149-.174.198-.298.298-.497.1-.2.05-.373-.025-.52-.075-.149-.667-1.61-.915-2.203-.24-.579-.486-.5-.667-.51-.173-.008-.371-.01-.57-.01-.197 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.778-.726 2.025-1.429.247-.702.247-1.306.173-1.429-.074-.124-.272-.198-.57-.347z"/>
          </svg>
          <span>
            {receiptUrl ? "Send Order & Receipt on WhatsApp" : "Send Receipt on WhatsApp"}
          </span>
          <ExternalLink className="h-4 w-4 ml-1 opacity-80" />
        </a>
      </div>
    </div>
  );
}

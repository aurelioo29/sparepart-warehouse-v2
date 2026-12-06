export type InvoicePaperSize = "large" | "small";

export function getInvoicePdfUrl(saleId: string, paper: InvoicePaperSize) {
  const query = new URLSearchParams({
    paper,
  });

  return `/api/sales/${saleId}/invoice-pdf?${query.toString()}`;
}

export async function printInvoicePdf(saleId: string, paper: InvoicePaperSize) {
  const response = await fetch(getInvoicePdfUrl(saleId, paper), {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Gagal mengambil invoice PDF");
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);

  const iframe = document.createElement("iframe");

  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.src = blobUrl;

  document.body.appendChild(iframe);

  const cleanup = () => {
    window.setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }

      URL.revokeObjectURL(blobUrl);
    }, 1500);
  };

  iframe.onload = () => {
    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        cleanup();
      }
    }, 500);
  };
}

export function downloadInvoicePdf(saleId: string, paper: InvoicePaperSize) {
  window.open(getInvoicePdfUrl(saleId, paper), "_blank", "noopener,noreferrer");
}

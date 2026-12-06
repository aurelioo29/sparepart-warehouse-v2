import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { SaleInvoicePdfProps } from "./sale-invoice-pdf";

const SMALL_PAGE_SIZE: [number, number] = [684, 396];

const ITEMS_PER_PAGE = 8;

function toNumber(value: string | number | null | undefined) {
  const numberValue = Number(value || 0);

  return Number.isNaN(numberValue) ? 0 : numberValue;
}

function formatNumber(value: string | number | null | undefined) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(toNumber(value));
}

function formatDate(value: Date | string | null | undefined) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatPercent(value: string | number | null | undefined) {
  const numberValue = toNumber(value);

  if (numberValue <= 0) {
    return "";
  }

  if (Number.isInteger(numberValue)) {
    return `${numberValue}%`;
  }

  return `${numberValue.toFixed(2)}%`;
}

function getDiscountText(item: SaleInvoicePdfProps["sale"]["items"][number]) {
  const discountAmount = toNumber(item.discountAmount);

  if (discountAmount <= 0) {
    return "-";
  }

  const discounts = [
    formatPercent(item.discountPercent),
    formatPercent(item.additionalDiscountPercent),
    formatPercent(item.additionalDiscountPercent2),
  ].filter(Boolean);

  if (discounts.length === 0) {
    return formatNumber(discountAmount);
  }

  return discounts.join("+");
}

function truncateText(value: string | null | undefined, maxLength = 48) {
  const cleanValue = value?.trim() || "-";

  if (cleanValue.length <= maxLength) {
    return cleanValue;
  }

  return `${cleanValue.slice(0, maxLength - 3)}...`;
}

function chunkArray<T>(items: T[], size: number) {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }

  return chunks.length > 0 ? chunks : [[]];
}

const styles = StyleSheet.create({
  page: {
    paddingTop: 12,
    paddingRight: 104,
    paddingBottom: 7,
    paddingLeft: 40,
    fontFamily: "Courier",
    fontSize: 9,
    color: "#000000",
    backgroundColor: "#ffffff",
  },

  /**
   * HEADER
   */
  header: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
  },

  headerSide: {
    width: "25%",
  },

  title: {
    width: "50%",
    fontFamily: "Courier-Bold",
    fontSize: 13.5,
    letterSpacing: 0.4,
    textAlign: "center",
  },

  pageNumber: {
    width: "25%",
    paddingRight: 24,
    fontFamily: "Courier-Bold",
    fontSize: 8.5,
    textAlign: "right",
  },

  headerRule: {
    borderTopWidth: 0.8,
    borderTopColor: "#000000",
    marginTop: 3,
    marginBottom: 6,
  },

  /**
   * INFORMASI INVOICE
   */
  invoiceInfoArea: {
    flexDirection: "row",
    minHeight: 42,
    marginBottom: 6,
  },

  invoiceInfoLeft: {
    width: "50%",
    paddingRight: 7,
  },

  invoiceInfoRight: {
    width: "50%",
    paddingLeft: 7,
  },

  infoRow: {
    flexDirection: "row",
    marginBottom: 3,
  },

  infoLabel: {
    width: 64,
    fontFamily: "Courier",
    fontSize: 8.5,
  },

  infoSeparator: {
    width: 8,
    fontFamily: "Courier",
    fontSize: 8.5,
  },

  infoValue: {
    flex: 1,
    fontFamily: "Courier-Bold",
    fontSize: 8.5,
  },

  /**
   * TABEL BARANG
   */
  table: {
    width: "100%",
  },

  tableRow: {
    flexDirection: "row",
  },

  tableHeader: {
    height: 20,
    borderTopWidth: 0.8,
    borderBottomWidth: 0.8,
    borderLeftWidth: 0.8,
    borderColor: "#000000",

    paddingTop: 4,
    paddingRight: 2,
    paddingBottom: 3,
    paddingLeft: 2,

    fontFamily: "Courier-Bold",
    fontSize: 8,
    textAlign: "center",
  },

  tableHeaderLast: {
    borderRightWidth: 0.8,
  },

  tableCell: {
    height: 19,
    borderBottomWidth: 0.6,
    borderLeftWidth: 0.8,
    borderColor: "#000000",

    paddingTop: 3,
    paddingRight: 2,
    paddingBottom: 2,
    paddingLeft: 2,

    fontFamily: "Courier",
    fontSize: 8.5,
  },

  tableCellLast: {
    borderRightWidth: 0.8,
  },

  productName: {
    fontFamily: "Courier",
    fontSize: 8.5,
  },

  textCenter: {
    textAlign: "center",
  },

  textRight: {
    textAlign: "right",
  },

  discountText: {
    fontFamily: "Courier",
    fontSize: 8,
    textAlign: "center",
  },

  /**
   * HALAMAN BERIKUTNYA
   */
  continuationArea: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
  },

  continuationText: {
    fontFamily: "Courier-Bold",
    fontSize: 8,
  },

  /**
   * TOTAL DAN DITERIMA OLEH
   */
  bottomArea: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 6,
  },

  rightBottomSection: {
    width: "44%",
  },

  totalBox: {
    flexDirection: "row",
    borderTopWidth: 0.8,
    borderBottomWidth: 0.8,
    borderColor: "#000000",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },

  totalLabel: {
    width: "35%",
    fontFamily: "Courier-Bold",
    fontSize: 9,
  },

  totalValue: {
    width: "65%",
    fontFamily: "Courier-Bold",
    fontSize: 9,
    textAlign: "right",
  },

  receivedSection: {
    minHeight: 61,
    marginTop: 5,
    borderWidth: 0.8,
    borderColor: "#000000",
    paddingTop: 5,
    paddingRight: 6,
    paddingBottom: 5,
    paddingLeft: 6,
  },

  receivedTitle: {
    fontFamily: "Courier-Bold",
    fontSize: 8.5,
  },

  receivedLine: {
    width: "72%",
    alignSelf: "center",
    marginTop: 32,
    borderTopWidth: 0.8,
    borderTopColor: "#000000",
  },
});

function InvoiceHeader({
  sale,
  pageNumber,
  totalPages,
}: {
  sale: SaleInvoicePdfProps["sale"];
  pageNumber: number;
  totalPages: number;
}) {
  return (
    <>
      <View style={styles.header} wrap={false}>
        <View style={styles.headerSide} />

        <Text style={styles.title}>NOTA PENJUALAN</Text>

        <Text style={styles.pageNumber}>
          Page {pageNumber} / {totalPages}
        </Text>
      </View>

      <View style={styles.headerRule} />

      <View style={styles.invoiceInfoArea} wrap={false}>
        <View style={styles.invoiceInfoLeft}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>No. Faktur</Text>

            <Text style={styles.infoSeparator}>:</Text>

            <Text style={styles.infoValue}>{sale.invoiceNumber}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tgl. Faktur</Text>

            <Text style={styles.infoSeparator}>:</Text>

            <Text style={styles.infoValue}>{formatDate(sale.saleDate)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Jatuh Tempo</Text>

            <Text style={styles.infoSeparator}>:</Text>

            <Text style={styles.infoValue}>{formatDate(sale.dueDate)}</Text>
          </View>
        </View>

        <View style={styles.invoiceInfoRight}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Customer</Text>

            <Text style={styles.infoSeparator}>:</Text>

            <Text style={styles.infoValue}>
              {truncateText(sale.customer?.name || "Walk-in Customer", 22)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Alamat</Text>

            <Text style={styles.infoSeparator}>:</Text>

            <Text style={styles.infoValue}>
              {truncateText(sale.customer?.address || "-", 22)}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Salesman</Text>

            <Text style={styles.infoSeparator}>:</Text>

            <Text style={styles.infoValue}>
              {truncateText(sale.salesman?.name || "-", 22)}
            </Text>
          </View>
        </View>
      </View>
    </>
  );
}

function ItemsTable({
  items,
  startIndex,
}: {
  items: SaleInvoicePdfProps["sale"]["items"];
  startIndex: number;
}) {
  const emptyRowCount = Math.max(ITEMS_PER_PAGE - items.length, 0);

  return (
    <View style={styles.table} wrap={false}>
      <View style={styles.tableRow} wrap={false}>
        <Text
          style={[
            styles.tableHeader,
            {
              width: "5%",
            },
          ]}
        >
          No
        </Text>

        <Text
          style={[
            styles.tableHeader,
            {
              width: "51%",
            },
          ]}
        >
          Nama Barang
        </Text>

        <Text
          style={[
            styles.tableHeader,
            {
              width: "6%",
            },
          ]}
        >
          Qty
        </Text>

        <Text
          style={[
            styles.tableHeader,
            {
              width: "14%",
            },
          ]}
        >
          @Harga Jual
        </Text>

        <Text
          style={[
            styles.tableHeader,
            {
              width: "11%",
            },
          ]}
        >
          Disc
        </Text>

        <Text
          style={[
            styles.tableHeader,
            styles.tableHeaderLast,
            {
              width: "13%",
            },
          ]}
        >
          Sub Total
        </Text>
      </View>

      {items.map((item, index) => (
        <View key={item.id} style={styles.tableRow} wrap={false}>
          <Text
            style={[
              styles.tableCell,
              styles.textCenter,
              {
                width: "5%",
              },
            ]}
          >
            {startIndex + index + 1}
          </Text>

          <Text
            style={[
              styles.tableCell,
              styles.productName,
              {
                width: "51%",
              },
            ]}
          >
            {truncateText(item.product.name)}
          </Text>

          <Text
            style={[
              styles.tableCell,
              styles.textCenter,
              {
                width: "6%",
              },
            ]}
          >
            {formatNumber(item.quantity)}
          </Text>

          <Text
            style={[
              styles.tableCell,
              styles.textRight,
              {
                width: "14%",
              },
            ]}
          >
            {formatNumber(item.unitPrice)}
          </Text>

          <Text
            style={[
              styles.tableCell,
              styles.discountText,
              {
                width: "11%",
              },
            ]}
          >
            {getDiscountText(item)}
          </Text>

          <Text
            style={[
              styles.tableCell,
              styles.tableCellLast,
              styles.textRight,
              {
                width: "13%",
              },
            ]}
          >
            {formatNumber(item.totalPrice)}
          </Text>
        </View>
      ))}

      {Array.from({
        length: emptyRowCount,
      }).map((_, index) => (
        <View key={`empty-row-${index}`} style={styles.tableRow} wrap={false}>
          <Text
            style={[
              styles.tableCell,
              {
                width: "5%",
              },
            ]}
          >
            {" "}
          </Text>

          <Text
            style={[
              styles.tableCell,
              {
                width: "51%",
              },
            ]}
          >
            {" "}
          </Text>

          <Text
            style={[
              styles.tableCell,
              {
                width: "6%",
              },
            ]}
          >
            {" "}
          </Text>

          <Text
            style={[
              styles.tableCell,
              {
                width: "14%",
              },
            ]}
          >
            {" "}
          </Text>

          <Text
            style={[
              styles.tableCell,
              {
                width: "11%",
              },
            ]}
          >
            {" "}
          </Text>

          <Text
            style={[
              styles.tableCell,
              styles.tableCellLast,
              {
                width: "13%",
              },
            ]}
          >
            {" "}
          </Text>
        </View>
      ))}
    </View>
  );
}

function InvoiceBottom({
  sale,
  isLastPage,
}: {
  sale: SaleInvoicePdfProps["sale"];
  isLastPage: boolean;
}) {
  if (!isLastPage) {
    return (
      <View style={styles.continuationArea} wrap={false}>
        <Text style={styles.continuationText}>
          Bersambung ke halaman berikutnya...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.bottomArea} wrap={false}>
      <View style={styles.rightBottomSection} wrap={false}>
        <View style={styles.totalBox} wrap={false}>
          <Text style={styles.totalLabel}>Total</Text>

          <Text style={styles.totalValue}>
            Rp {formatNumber(sale.totalAmount)}
          </Text>
        </View>

        <View style={styles.receivedSection} wrap={false}>
          <Text style={styles.receivedTitle}>Diterima Oleh,</Text>

          <View style={styles.receivedLine} />
        </View>
      </View>
    </View>
  );
}

export default function SaleInvoiceSmallPdf({ sale }: SaleInvoicePdfProps) {
  const itemPages = chunkArray(sale.items, ITEMS_PER_PAGE);

  const totalPages = itemPages.length;

  return (
    <Document>
      {itemPages.map((items, pageIndex) => {
        const pageNumber = pageIndex + 1;
        const startIndex = pageIndex * ITEMS_PER_PAGE;

        const isLastPage = pageIndex === totalPages - 1;

        return (
          <Page
            key={`small-invoice-page-${pageNumber}`}
            size={SMALL_PAGE_SIZE}
            style={styles.page}
            wrap={false}
          >
            <InvoiceHeader
              sale={sale}
              pageNumber={pageNumber}
              totalPages={totalPages}
            />

            <ItemsTable items={items} startIndex={startIndex} />

            <InvoiceBottom sale={sale} isLastPage={isLastPage} />
          </Page>
        );
      })}
    </Document>
  );
}

"use client";

import { useState } from "react";
import { Button, Dropdown, message } from "antd";
import type { MenuProps } from "antd";
import {
  DownOutlined,
  FilePdfOutlined,
  PrinterOutlined,
} from "@ant-design/icons";

import { downloadInvoicePdf, printInvoicePdf } from "@/lib/print-invoice-pdf";
import type { InvoicePaperSize } from "@/lib/print-invoice-pdf";

type PrintInvoiceButtonProps = {
  saleId: string;
  disabled?: boolean;
  iconOnly?: boolean;
};

export default function PrintInvoiceButton({
  saleId,
  disabled = false,
  iconOnly = false,
}: PrintInvoiceButtonProps) {
  const [printing, setPrinting] = useState(false);

  async function handlePrint(paper: InvoicePaperSize) {
    try {
      setPrinting(true);

      await printInvoicePdf(saleId, paper);
    } catch (error) {
      console.error(error);

      message.error(
        error instanceof Error ? error.message : "Gagal print invoice",
      );
    } finally {
      setPrinting(false);
    }
  }

  const items: MenuProps["items"] = [
    {
      type: "group",
      label: "Pilih ukuran kertas",
      children: [
        {
          key: "print-large",
          icon: <PrinterOutlined />,
          label: "Kertas Besar (A4)",
          onClick: () => void handlePrint("large"),
        },
        {
          key: "print-small",
          icon: <PrinterOutlined />,
          label: "Kertas Kecil (9,5 × 5,5 inci)",
          onClick: () => void handlePrint("small"),
        },
      ],
    },
    {
      type: "divider",
    },
    {
      key: "download-large",
      icon: <FilePdfOutlined />,
      label: "Download PDF Kertas Besar",
      onClick: () => downloadInvoicePdf(saleId, "large"),
    },
    {
      key: "download-small",
      icon: <FilePdfOutlined />,
      label: "Download PDF Kertas Kecil",
      onClick: () => downloadInvoicePdf(saleId, "small"),
    },
  ];

  return (
    <Dropdown
      trigger={["click"]}
      disabled={disabled || printing}
      menu={{ items }}
    >
      {iconOnly ? (
        <Button
          type="link"
          size="small"
          icon={<PrinterOutlined />}
          loading={printing}
          disabled={disabled}
          className="dashboard-table-action-btn"
          aria-label="Print Invoice"
        />
      ) : (
        <Button
          size="small"
          icon={<PrinterOutlined />}
          loading={printing}
          disabled={disabled}
        >
          Print Invoice
          <DownOutlined className="text-[10px]" />
        </Button>
      )}
    </Dropdown>
  );
}

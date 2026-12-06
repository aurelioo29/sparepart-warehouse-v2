"use client";

import { useState } from "react";
import { App, Button, Dropdown, Space } from "antd";
import type { MenuProps } from "antd";
import {
  ArrowLeftOutlined,
  DownOutlined,
  FilePdfOutlined,
  PrinterOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";

import { downloadInvoicePdf, printInvoicePdf } from "@/lib/print-invoice-pdf";
import type { InvoicePaperSize } from "@/lib/print-invoice-pdf";

type InvoicePrintActionsProps = {
  saleId: string;
};

export default function InvoicePrintActions({
  saleId,
}: InvoicePrintActionsProps) {
  const router = useRouter();
  const { message } = App.useApp();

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
    <div className="no-print mb-4 flex items-center justify-between">
      <Button icon={<ArrowLeftOutlined />} onClick={() => router.back()}>
        Back
      </Button>

      <Space>
        <Dropdown trigger={["click"]} disabled={printing} menu={{ items }}>
          <Button type="primary" icon={<PrinterOutlined />} loading={printing}>
            Print Invoice
            <DownOutlined className="text-[10px]" />
          </Button>
        </Dropdown>
      </Space>
    </div>
  );
}

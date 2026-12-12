"use client";

import { useState } from "react";
import { Printer } from "lucide-react";
import { certificateCopy } from "@/data/certificate";
import { Notice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import type { CertificateReady } from "@/lib/certificate";

type CertificateDownloadProps = {
  certificate: CertificateReady;
};

export function CertificateDownload({ certificate }: CertificateDownloadProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDownload() {
    setBusy(true);
    setError(null);
    try {
      // Loaded on click so the PDF library stays out of the first page render.
      const { downloadCertificatePdf } = await import("@/components/certificate/certificate-pdf");
      await downloadCertificatePdf(certificate);
    } catch {
      setError(certificateCopy.downloadError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button
          type="button"
          size="lg"
          className="h-11 w-full px-5 sm:w-auto"
          disabled={busy}
          aria-busy={busy}
          onClick={() => {
            void onDownload();
          }}
        >
          {busy ? certificateCopy.preparing : certificateCopy.download}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11 w-full px-5 sm:w-auto"
          onClick={() => {
            window.print();
          }}
        >
          <Printer aria-hidden="true" />
          Print certificate
        </Button>
      </div>
      {error ? (
        <Notice tone="danger" role="alert">
          {error}
        </Notice>
      ) : null}
    </div>
  );
}

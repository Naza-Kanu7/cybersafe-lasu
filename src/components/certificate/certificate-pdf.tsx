"use client";

import { Document, Image as PdfImage, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { certificateCopy } from "@/data/certificate";
import type { CertificateReady, CertificateScore } from "@/lib/certificate";

/** Same placeholder values as the theme tokens in globals.css. */
const fallbackPalette = {
  blue: "#0b3a6e",
  blueDeep: "#072848",
  gold: "#c4a35a",
  ink: "#1a1c1f",
  muted: "#3e4c5c",
  paper: "#ffffff",
} as const;

type CertificatePalette = { [Key in keyof typeof fallbackPalette]: string };

type CertificateDocumentProps = {
  certificate: CertificateReady;
  palette: CertificatePalette;
  logo: string | null;
};

export async function downloadCertificatePdf(certificate: CertificateReady): Promise<void> {
  const palette = readPalette();
  const logo = await readLogo();
  const blob = await pdf(
    <CertificateDocument certificate={certificate} palette={palette} logo={logo} />,
  ).toBlob();

  if (blob.size < 500) {
    throw new Error("Empty certificate PDF.");
  }

  saveBlob(blob, certificateCopy.fileName);
}

function CertificateDocument({ certificate, palette, logo }: CertificateDocumentProps) {
  const styles = createStyles(palette);
  const nameSize = certificate.studentName.length > 36 ? 20 : 26;

  return (
    <Document
      title={certificateCopy.pdfTitle}
      author={certificateCopy.institution}
      subject={certificateCopy.documentTitle}
      language="en"
    >
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.frame}>
          <View style={styles.mid}>
            <View style={styles.inner}>
            <View style={styles.header}>
              {logo ? <PdfImage src={logo} style={styles.logo} /> : null}
              <Text style={styles.institution}>{certificateCopy.institution}</Text>
              <Text style={styles.programme}>{certificateCopy.programme}</Text>
              <Text style={styles.title}>{certificateCopy.documentTitle}</Text>
              <View style={styles.rule} />
              <View style={styles.sealWrap}>
                <View style={styles.seal}>
                  <Text style={styles.sealMark}>LASU</Text>
                  <Text style={styles.sealSub}>CERTIFIED</Text>
                </View>
              </View>
              <Text style={styles.certifies}>{certificateCopy.certifies}</Text>
              <Text style={[styles.name, { fontSize: nameSize }]}>{certificate.studentName}</Text>
              <Text style={styles.statement}>{certificateCopy.statement}</Text>
              <Text style={styles.dateLabel}>{certificateCopy.dateLabel}</Text>
              <Text style={styles.date}>{certificate.issuedOnLabel}</Text>
            </View>
            <View style={styles.scores}>
              <View style={styles.column}>
                <Text style={styles.scoresTitle}>{certificateCopy.scoresTitle}</Text>
                {certificate.assessments.map((score) => (
                  <ScoreRow key={score.id} score={score} styles={styles} />
                ))}
              </View>
              {certificate.quizzes.length > 0 ? (
                <View style={styles.column}>
                  <Text style={styles.scoresTitle}>{certificateCopy.quizzesTitle}</Text>
                  {certificate.quizzes.map((score) => (
                    <ScoreRow key={score.id} score={score} styles={styles} />
                  ))}
                </View>
              ) : null}
            </View>
            <Text style={styles.footer}>
              {certificateCopy.programme} · {certificateCopy.institution}
            </Text>
          </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

function ScoreRow({
  score,
  styles,
}: {
  score: CertificateScore;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{score.label}</Text>
      <Text style={styles.rowValue}>
        {score.percentage}% · {score.detail}
      </Text>
    </View>
  );
}

function createStyles(palette: CertificatePalette) {
  return StyleSheet.create({
    page: {
      padding: 22,
      backgroundColor: palette.paper,
      fontFamily: "Helvetica",
      color: palette.ink,
    },
    frame: {
      flex: 1,
      borderWidth: 8,
      borderColor: palette.gold,
      padding: 4,
    },
    mid: {
      flex: 1,
      borderWidth: 2,
      borderColor: palette.blue,
      padding: 3,
    },
    inner: {
      flex: 1,
      borderWidth: 1,
      borderColor: palette.gold,
      paddingTop: 16,
      paddingBottom: 12,
      paddingHorizontal: 28,
    },
    header: {
      alignItems: "center",
    },
    logo: {
      width: 48,
      height: 48,
      marginBottom: 8,
      borderRadius: 24,
    },
    institution: {
      fontFamily: "Helvetica-Bold",
      fontSize: 11,
      letterSpacing: 1.2,
      color: palette.blue,
      textTransform: "uppercase",
    },
    programme: {
      marginTop: 3,
      fontSize: 10,
      color: palette.muted,
    },
    title: {
      marginTop: 10,
      fontFamily: "Times-Bold",
      fontSize: 26,
      color: palette.blueDeep,
    },
    rule: {
      width: 64,
      height: 3,
      marginTop: 8,
      backgroundColor: palette.gold,
    },
    sealWrap: {
      marginTop: 8,
      alignItems: "center",
    },
    seal: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: palette.blue,
      borderWidth: 3,
      borderColor: palette.gold,
      alignItems: "center",
      justifyContent: "center",
    },
    sealMark: {
      color: palette.gold,
      fontFamily: "Helvetica-Bold",
      fontSize: 9,
      letterSpacing: 1,
    },
    sealSub: {
      marginTop: 1,
      color: "#ffffff",
      fontSize: 5,
      letterSpacing: 0.6,
    },
    certifies: {
      marginTop: 12,
      fontSize: 10,
      color: palette.muted,
    },
    name: {
      marginTop: 4,
      fontFamily: "Times-Bold",
      color: palette.blueDeep,
      textAlign: "center",
    },
    statement: {
      marginTop: 8,
      maxWidth: 460,
      fontSize: 11,
      lineHeight: 1.45,
      textAlign: "center",
    },
    dateLabel: {
      marginTop: 10,
      fontSize: 9,
      color: palette.muted,
    },
    date: {
      marginTop: 2,
      fontFamily: "Helvetica-Bold",
      fontSize: 12,
      color: palette.blue,
    },
    scores: {
      flexDirection: "row",
      marginTop: 16,
    },
    column: {
      flex: 1,
      paddingRight: 16,
    },
    scoresTitle: {
      fontFamily: "Helvetica-Bold",
      fontSize: 11,
      color: palette.blue,
      marginBottom: 4,
    },
    row: {
      borderTopWidth: 0.5,
      borderTopColor: "#d5dbe3",
      paddingTop: 4,
      paddingBottom: 4,
    },
    rowLabel: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10,
    },
    rowValue: {
      marginTop: 1,
      fontSize: 9,
      color: palette.muted,
    },
    footer: {
      marginTop: "auto",
      paddingTop: 10,
      fontSize: 9,
      textAlign: "center",
      color: palette.muted,
    },
  });
}

function readPalette(): CertificatePalette {
  const style = getComputedStyle(document.documentElement);
  return {
    blue: readColor(style, "--lasu-blue", fallbackPalette.blue),
    blueDeep: readColor(style, "--lasu-blue-deep", fallbackPalette.blueDeep),
    gold: readColor(style, "--lasu-gold", fallbackPalette.gold),
    ink: readColor(style, "--foreground", fallbackPalette.ink),
    muted: readColor(style, "--muted-foreground", fallbackPalette.muted),
    paper: readColor(style, "--card", fallbackPalette.paper),
  };
}

function readColor(style: CSSStyleDeclaration, variable: string, fallback: string): string {
  const value = style.getPropertyValue(variable).trim();
  if (/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value)) {
    return value;
  }

  return fallback;
}

async function readLogo(): Promise<string | null> {
  try {
    const response = await fetch("/lasu-logo.png");
    if (!response.ok) {
      return null;
    }

    const blob = await response.blob();
    const dataUrl = await blobToDataUrl(blob);
    return dataUrl.startsWith("data:image/") ? dataUrl : null;
  } catch {
    return null;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === "string" ? reader.result : "");
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("Could not read the logo."));
    };
    reader.readAsDataURL(blob);
  });
}

function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

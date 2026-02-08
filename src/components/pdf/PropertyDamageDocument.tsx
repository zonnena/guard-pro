import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { DamageReportData } from "@/lib/reports/pdf-utils";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10 },
  header: { marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", color: "#1e40af" },
  subtitle: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  metaText: { fontSize: 9, color: "#9ca3af", marginTop: 8 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 13, fontWeight: "bold", color: "#111827", marginBottom: 8, borderBottom: "1 solid #e5e7eb", paddingBottom: 4 },
  row: { flexDirection: "row", borderBottom: "0.5 solid #e5e7eb", paddingVertical: 8 },
  label: { width: "35%", fontSize: 10, fontWeight: "bold", color: "#374151", backgroundColor: "#f9fafb", paddingHorizontal: 10, paddingVertical: 6 },
  value: { width: "65%", fontSize: 10, color: "#374151", paddingHorizontal: 10, paddingVertical: 6 },
  description: { marginTop: 12, padding: 12, backgroundColor: "#f9fafb", borderRadius: 6 },
  descLabel: { fontSize: 10, fontWeight: "bold", color: "#374151", marginBottom: 4 },
  descText: { fontSize: 10, color: "#4b5563", lineHeight: 1.5 },
  statusBadge: { fontSize: 9, paddingVertical: 3, paddingHorizontal: 10, borderRadius: 10, alignSelf: "flex-start" },
  emergencyAlert: { padding: 12, backgroundColor: "#fef2f2", borderLeft: "3 solid #dc2626", borderRadius: 4, marginTop: 12 },
  emergencyText: { fontSize: 10, color: "#991b1b" },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, textAlign: "center", fontSize: 8, color: "#9ca3af", borderTop: "0.5 solid #e5e7eb", paddingTop: 8 },
});

const statusStyles: Record<string, { bg: string; text: string }> = {
  OPEN: { bg: "#fef2f2", text: "#991b1b" },
  IN_REVIEW: { bg: "#fef3c7", text: "#92400e" },
  RESOLVED: { bg: "#dcfce7", text: "#166534" },
  CLOSED: { bg: "#f3f4f6", text: "#374151" },
};

export default function PropertyDamageDocument({ data }: { data: DamageReportData }) {
  const sStyle = statusStyles[data.status] || statusStyles.OPEN;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Property Damage Report</Text>
          <Text style={styles.subtitle}>{data.propertyName}</Text>
          <Text style={styles.metaText}>Reported: {data.reportedAt}</Text>
        </View>

        <View style={{ ...styles.statusBadge, backgroundColor: sStyle.bg, marginBottom: 16 }}>
          <Text style={{ fontSize: 9, fontWeight: "bold", color: sStyle.text, textTransform: "uppercase" }}>
            {data.status.replace(/_/g, " ")}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Report Details</Text>
          <View style={{ border: "1 solid #e5e7eb", borderRadius: 6, overflow: "hidden" }}>
            <View style={styles.row}>
              <Text style={styles.label}>Title</Text>
              <Text style={styles.value}>{data.title}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Reported By</Text>
              <Text style={styles.value}>{data.reportedBy}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Location</Text>
              <Text style={styles.value}>{data.location || "—"}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Items Damaged</Text>
              <Text style={styles.value}>{data.itemsDamaged || "—"}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Witness</Text>
              <Text style={styles.value}>
                {data.witnessName ? `${data.witnessName}${data.witnessContact ? ` (${data.witnessContact})` : ""}` : "—"}
              </Text>
            </View>
            <View style={{ ...styles.row, borderBottom: "none" }}>
              <Text style={styles.label}>Actions Taken</Text>
              <Text style={styles.value}>{data.actionsTaken || "—"}</Text>
            </View>
          </View>
        </View>

        <View style={styles.description}>
          <Text style={styles.descLabel}>Description</Text>
          <Text style={styles.descText}>{data.description}</Text>
        </View>

        {data.emergencyServicesCalled && (
          <View style={styles.emergencyAlert}>
            <Text style={{ ...styles.emergencyText, fontWeight: "bold", marginBottom: 4 }}>Emergency Services Called</Text>
            <Text style={styles.emergencyText}>{data.emergencyServicesDetails || "No additional details provided."}</Text>
          </View>
        )}

        {data.photoUrls.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos ({data.photoUrls.length})</Text>
            <Text style={{ fontSize: 9, color: "#6b7280" }}>
              {data.photoUrls.length} photo(s) attached. View full-resolution images in the web application.
            </Text>
          </View>
        )}

        <Text style={styles.footer} fixed>
          GuardPro — Property Damage Report — {data.propertyName}
        </Text>
      </Page>
    </Document>
  );
}

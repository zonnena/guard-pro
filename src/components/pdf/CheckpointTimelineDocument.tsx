import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { CheckpointTimelineData } from "@/lib/reports/pdf-utils";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10 },
  header: { marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", color: "#1e40af" },
  subtitle: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  metaText: { fontSize: 9, color: "#9ca3af", marginTop: 8 },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 13, fontWeight: "bold", color: "#111827", marginBottom: 8, borderBottom: "1 solid #e5e7eb", paddingBottom: 4 },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: "#f9fafb", borderRadius: 6, padding: 12, alignItems: "center" },
  statValue: { fontSize: 20, fontWeight: "bold", color: "#2563eb" },
  statLabel: { fontSize: 8, color: "#6b7280", marginTop: 2, textTransform: "uppercase" },
  table: { width: "100%", marginTop: 4 },
  tableHeader: { flexDirection: "row", backgroundColor: "#f3f4f6", borderBottom: "1 solid #d1d5db", paddingVertical: 6, paddingHorizontal: 8 },
  tableRow: { flexDirection: "row", borderBottom: "0.5 solid #e5e7eb", paddingVertical: 5, paddingHorizontal: 8 },
  th: { fontWeight: "bold", fontSize: 8, color: "#374151", textTransform: "uppercase" },
  td: { fontSize: 9, color: "#374151" },
  gapRow: { flexDirection: "row", borderBottom: "0.5 solid #e5e7eb", paddingVertical: 5, paddingHorizontal: 8, backgroundColor: "#fef2f2" },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, textAlign: "center", fontSize: 8, color: "#9ca3af", borderTop: "0.5 solid #e5e7eb", paddingTop: 8 },
});

export default function CheckpointTimelineDocument({ data }: { data: CheckpointTimelineData }) {
  const completionRate = data.totalExpected > 0
    ? Math.round((data.totalActual / data.totalExpected) * 100)
    : 0;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Checkpoint Timeline Report</Text>
          <Text style={styles.subtitle}>{data.propertyName}</Text>
          <Text style={styles.metaText}>Report Date: {data.date}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{data.totalExpected}</Text>
            <Text style={styles.statLabel}>Expected</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={{ ...styles.statValue, color: completionRate >= 90 ? "#16a34a" : completionRate >= 70 ? "#ca8a04" : "#dc2626" }}>{data.totalActual}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={{ ...styles.statValue, color: data.gaps.length > 0 ? "#dc2626" : "#16a34a" }}>{data.gaps.length}</Text>
            <Text style={styles.statLabel}>Gaps</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={{ ...styles.statValue, color: completionRate >= 90 ? "#16a34a" : completionRate >= 70 ? "#ca8a04" : "#dc2626" }}>{completionRate}%</Text>
            <Text style={styles.statLabel}>Completion</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Checkpoints ({data.checkpoints.length})</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={{ ...styles.th, width: "40%" }}>Checkpoint</Text>
              <Text style={{ ...styles.th, width: "20%" }}>Expected</Text>
              <Text style={{ ...styles.th, width: "20%" }}>Actual</Text>
              <Text style={{ ...styles.th, width: "20%" }}>Rate</Text>
            </View>
            {data.checkpoints.map((cp, i) => {
              const rate = cp.expected > 0 ? Math.round((cp.actual / cp.expected) * 100) : 0;
              return (
                <View key={i} style={styles.tableRow}>
                  <Text style={{ ...styles.td, width: "40%" }}>{cp.name}</Text>
                  <Text style={{ ...styles.td, width: "20%" }}>{cp.expected}</Text>
                  <Text style={{ ...styles.td, width: "20%" }}>{cp.actual}</Text>
                  <Text style={{ ...styles.td, width: "20%", color: rate >= 90 ? "#16a34a" : rate >= 70 ? "#ca8a04" : "#dc2626" }}>{rate}%</Text>
                </View>
              );
            })}
          </View>
        </View>

        {data.gaps.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gaps Detected ({data.gaps.length})</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={{ ...styles.th, width: "30%" }}>Checkpoint</Text>
                <Text style={{ ...styles.th, width: "25%" }}>Last Scan</Text>
                <Text style={{ ...styles.th, width: "25%" }}>Next Scan</Text>
                <Text style={{ ...styles.th, width: "20%" }}>Gap (min)</Text>
              </View>
              {data.gaps.map((gap, i) => (
                <View key={i} style={styles.gapRow}>
                  <Text style={{ ...styles.td, width: "30%" }}>{gap.checkpointName}</Text>
                  <Text style={{ ...styles.td, width: "25%" }}>{gap.lastScan}</Text>
                  <Text style={{ ...styles.td, width: "25%" }}>{gap.nextScan}</Text>
                  <Text style={{ ...styles.td, width: "20%", color: "#dc2626", fontWeight: "bold" }}>{gap.gapMinutes}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <Text style={styles.footer} fixed>
          GuardPro — Checkpoint Timeline — {data.propertyName} — {data.date}
        </Text>
      </Page>
    </Document>
  );
}

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type { DarData } from "@/lib/reports/pdf-utils";

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", fontSize: 10 },
  header: { marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", color: "#1e40af" },
  subtitle: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  metaText: { fontSize: 9, color: "#9ca3af" },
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
  badge: { fontSize: 8, paddingVertical: 2, paddingHorizontal: 6, borderRadius: 10 },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, textAlign: "center", fontSize: 8, color: "#9ca3af", borderTop: "0.5 solid #e5e7eb", paddingTop: 8 },
});

const severityColors: Record<string, { bg: string; text: string }> = {
  LOW: { bg: "#dcfce7", text: "#166534" },
  MEDIUM: { bg: "#fef3c7", text: "#92400e" },
  HIGH: { bg: "#fed7aa", text: "#9a3412" },
  CRITICAL: { bg: "#fecaca", text: "#991b1b" },
};

const statusColors: Record<string, { bg: string; text: string }> = {
  ACTIVE: { bg: "#dcfce7", text: "#166534" },
  COMPLETED: { bg: "#dbeafe", text: "#1e40af" },
  ABANDONED: { bg: "#fecaca", text: "#991b1b" },
};

export default function DarDocument({ data }: { data: DarData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Daily Activity Report</Text>
          <Text style={styles.subtitle}>{data.propertyName} — {data.propertyAddress}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>Report Date: {data.date}</Text>
            <Text style={styles.metaText}>Generated: {data.generatedAt}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{data.totalShifts}</Text>
            <Text style={styles.statLabel}>Shifts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{data.totalScans}</Text>
            <Text style={styles.statLabel}>Scans</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={{ ...styles.statValue, color: data.totalIncidents > 0 ? "#dc2626" : "#2563eb" }}>{data.totalIncidents}</Text>
            <Text style={styles.statLabel}>Incidents</Text>
          </View>
        </View>

        {/* Shifts Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shifts ({data.shifts.length})</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={{ ...styles.th, width: "30%" }}>Officer</Text>
              <Text style={{ ...styles.th, width: "25%" }}>Started</Text>
              <Text style={{ ...styles.th, width: "25%" }}>Ended</Text>
              <Text style={{ ...styles.th, width: "20%" }}>Status</Text>
            </View>
            {data.shifts.map((shift, i) => {
              const sc = statusColors[shift.status] || { bg: "#f3f4f6", text: "#374151" };
              return (
                <View key={i} style={styles.tableRow}>
                  <Text style={{ ...styles.td, width: "30%" }}>{shift.officerName}</Text>
                  <Text style={{ ...styles.td, width: "25%" }}>{shift.startedAt}</Text>
                  <Text style={{ ...styles.td, width: "25%" }}>{shift.endedAt || "—"}</Text>
                  <Text style={{ ...styles.badge, width: "20%", backgroundColor: sc.bg, color: sc.text }}>{shift.status}</Text>
                </View>
              );
            })}
            {data.shifts.length === 0 && (
              <View style={styles.tableRow}>
                <Text style={{ ...styles.td, width: "100%", textAlign: "center", color: "#9ca3af" }}>No shifts recorded</Text>
              </View>
            )}
          </View>
        </View>

        {/* Scans Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Checkpoint Scans ({data.scans.length})</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={{ ...styles.th, width: "30%" }}>Checkpoint</Text>
              <Text style={{ ...styles.th, width: "25%" }}>Officer</Text>
              <Text style={{ ...styles.th, width: "25%" }}>Time</Text>
              <Text style={{ ...styles.th, width: "20%" }}>GPS</Text>
            </View>
            {data.scans.slice(0, 40).map((scan, i) => (
              <View key={i} style={styles.tableRow}>
                <Text style={{ ...styles.td, width: "30%" }}>{scan.checkpointName}</Text>
                <Text style={{ ...styles.td, width: "25%" }}>{scan.officerName}</Text>
                <Text style={{ ...styles.td, width: "25%" }}>{scan.scannedAt}</Text>
                <Text style={{ ...styles.td, width: "20%", color: scan.isVerified ? "#166534" : "#9ca3af" }}>
                  {scan.isVerified ? "Verified" : "N/A"}
                </Text>
              </View>
            ))}
            {data.scans.length === 0 && (
              <View style={styles.tableRow}>
                <Text style={{ ...styles.td, width: "100%", textAlign: "center", color: "#9ca3af" }}>No scans recorded</Text>
              </View>
            )}
            {data.scans.length > 40 && (
              <View style={styles.tableRow}>
                <Text style={{ ...styles.td, width: "100%", textAlign: "center", color: "#6b7280" }}>
                  ... and {data.scans.length - 40} more scans
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Incidents Table */}
        {data.incidents.length > 0 && (
          <View style={styles.section} break={data.scans.length > 20}>
            <Text style={styles.sectionTitle}>Incidents ({data.incidents.length})</Text>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={{ ...styles.th, width: "25%" }}>Title</Text>
                <Text style={{ ...styles.th, width: "15%" }}>Severity</Text>
                <Text style={{ ...styles.th, width: "15%" }}>Category</Text>
                <Text style={{ ...styles.th, width: "20%" }}>Reported By</Text>
                <Text style={{ ...styles.th, width: "15%" }}>Time</Text>
                <Text style={{ ...styles.th, width: "10%" }}>Status</Text>
              </View>
              {data.incidents.map((inc, i) => {
                const sevColor = severityColors[inc.severity] || { bg: "#f3f4f6", text: "#374151" };
                return (
                  <View key={i} style={styles.tableRow}>
                    <Text style={{ ...styles.td, width: "25%" }}>{inc.title}</Text>
                    <Text style={{ ...styles.badge, width: "15%", backgroundColor: sevColor.bg, color: sevColor.text }}>{inc.severity}</Text>
                    <Text style={{ ...styles.td, width: "15%" }}>{inc.category}</Text>
                    <Text style={{ ...styles.td, width: "20%" }}>{inc.reportedBy}</Text>
                    <Text style={{ ...styles.td, width: "15%" }}>{inc.createdAt}</Text>
                    <Text style={{ ...styles.td, width: "10%" }}>{inc.status}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer} fixed>
          GuardPro — Daily Activity Report — {data.propertyName} — {data.date}
        </Text>
      </Page>
    </Document>
  );
}

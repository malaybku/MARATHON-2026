import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#101828",
    backgroundColor: "#ffffff",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#E31E24",
    paddingBottom: 12,
    marginBottom: 14,
  },
  logo: { width: 64, height: 64, marginRight: 14 },
  titleBlock: { flex: 1 },
  title: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#E31E24" },
  org: { fontSize: 12, fontFamily: "Helvetica-Bold", color: "#182EAB", marginTop: 2 },
  tagline: { fontSize: 8, color: "#62C52B", marginTop: 2, fontFamily: "Helvetica-Bold" },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#182EAB",
    marginTop: 12,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#d9dee8",
    paddingBottom: 3,
  },
  row: { flexDirection: "row", marginBottom: 4 },
  label: { width: 130, color: "#5a6472" },
  value: { flex: 1, fontFamily: "Helvetica-Bold" },
  qrBlock: { alignItems: "center", width: 120 },
  qr: { width: 96, height: 96 },
  qrCaption: { fontSize: 7, color: "#5a6472", textAlign: "center", marginTop: 4 },
  statusBadge: {
    alignSelf: "flex-start",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    backgroundColor: "#eef2ff",
    color: "#182EAB",
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
  },
  footer: {
    marginTop: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  signLine: { borderTopWidth: 1, borderTopColor: "#101828", paddingTop: 4, width: 180, textAlign: "center", fontSize: 8 },
  note: { fontSize: 7.5, color: "#5a6472", marginTop: 16 },
});

export interface ReceiptData {
  eventName: string;
  organization: string;
  tagline: string;
  registrationId: string;
  bibNumber: string | null;
  fullName: string;
  age: number | null;
  gender: string | null;
  raceCategory: string | null;
  tShirtSize: string | null;
  mobileNumber: string;
  registrationDate: string;
  eventDate: string;
  startingLocation: string;
  registrationFee: string;
  paymentStatus: string;
  transactionId: string | null;
  registrationStatus: string;
  qrDataUrl: string;
  signatory: string;
  logoDataUrl: string | null;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function ReceiptDocument({ data }: { data: ReceiptData }) {
  return (
    <Document title={`Receipt ${data.registrationId}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow} fixed>
          {data.logoDataUrl ? <Image style={styles.logo} src={data.logoDataUrl} /> : null}
          <View style={styles.titleBlock}>
            <Text style={styles.title}>{data.eventName}</Text>
            <Text style={styles.org}>{data.organization}</Text>
            <Text style={styles.tagline}>{data.tagline}</Text>
          </View>
          <View style={styles.qrBlock}>
            <Image style={styles.qr} src={data.qrDataUrl} />
            <Text style={styles.qrCaption}>Scan to verify registration</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontSize: 12, fontFamily: "Helvetica-Bold" }}>
            Registration Receipt — {data.registrationId}
          </Text>
          <Text style={styles.statusBadge}>{data.registrationStatus.replace(/_/g, " ").toUpperCase()}</Text>
        </View>

        <Text style={styles.sectionTitle}>Participant Details</Text>
        <Field label="Participant Name" value={data.fullName} />
        <Field label="Registration ID" value={data.registrationId} />
        <Field label="BIB Number" value={data.bibNumber ?? "To be assigned"} />
        <Field label="Age" value={data.age !== null ? String(data.age) : "—"} />
        <Field label="Gender" value={data.gender ?? "—"} />
        <Field label="Mobile Number" value={data.mobileNumber} />

        <Text style={styles.sectionTitle}>Race Details</Text>
        <Field label="Race Category" value={data.raceCategory ?? "—"} />
        <Field label="T-shirt Size" value={data.tShirtSize ?? "—"} />
        <Field label="Event Date" value={data.eventDate} />
        <Field label="Starting Location" value={data.startingLocation} />
        <Field label="Registration Date" value={data.registrationDate} />

        <Text style={styles.sectionTitle}>Payment</Text>
        <Field label="Registration Fee" value={data.registrationFee} />
        <Field label="Payment Status" value={data.paymentStatus.replace(/_/g, " ").toUpperCase()} />
        <Field label="Transaction ID" value={data.transactionId ?? "—"} />

        <View style={styles.footer}>
          <Text style={{ fontSize: 7.5, color: "#5a6472", maxWidth: 220 }}>
            This is a computer-generated receipt. Carry a printed copy along with a
            government photo ID on race day. {data.organization}
          </Text>
          <View style={styles.signLine}>
            <Text>{data.signatory}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

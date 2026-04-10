import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, TextInput, Platform, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

// Cross-platform scanner:
// - Mobile: uses Expo Camera barcode scanning
// - Web: supports camera scan if permitted, with manual fallback
const BarcodeScanner = ({ onScanned }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [webMode, setWebMode] = useState("camera"); // camera | manual

  const isWeb = useMemo(() => Platform.OS === "web", []);

  const handleManualSubmit = () => {
    const value = manualCode.trim();
    if (!value) return;
    onScanned(value);
    setManualCode("");
  };

  const handleBarCodeScanned = (event) => {
    if (scanned) return;
    const payload = event?.data || event?.barcodes?.[0]?.data;
    if (!payload) return;
    setScanned(true);
    onScanned(payload);
  };

  if (isWeb && webMode === "manual") {
    return (
      <View style={styles.panel}>
        <View style={styles.modeRow}>
          <TouchableOpacity style={styles.modeBtn} onPress={() => setWebMode("camera")}>
            <Text style={styles.modeBtnText}>Use Camera</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.infoText}>Web mode: enter barcode/QR value manually</Text>
        <TextInput
          value={manualCode}
          onChangeText={setManualCode}
          onSubmitEditing={handleManualSubmit}
          placeholder="Enter barcode value"
          placeholderTextColor="#94a3b8"
          style={styles.input}
        />
        <TouchableOpacity onPress={handleManualSubmit} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Search Product</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!permission) {
    return (
      <View style={styles.panelCenter}>
        <Text style={styles.infoText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.panelCenter}>
        <Text style={styles.errorText}>Camera access is required to scan barcodes.</Text>
        <View style={styles.permissionActions}>
          <TouchableOpacity style={styles.primaryBtnSmall} onPress={requestPermission}>
            <Text style={styles.primaryBtnText}>Grant Permission</Text>
          </TouchableOpacity>
          {isWeb && (
            <TouchableOpacity style={styles.secondaryBtnSmall} onPress={() => setWebMode("manual")}>
              <Text style={styles.secondaryBtnText}>Manual Input</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.cameraWrap}>
      {isWeb && (
        <View style={styles.webHeader}>
          <Text style={styles.webHeaderText}>Web camera scan active</Text>
          <TouchableOpacity style={styles.modeBtnDark} onPress={() => setWebMode("manual")}>
            <Text style={styles.modeBtnDarkText}>Manual</Text>
          </TouchableOpacity>
        </View>
      )}
      <CameraView
        barcodeScannerSettings={{
          barcodeTypes: ["qr", "ean13", "code128", "code39", "upc_a", "upc_e"]
        }}
        onBarcodeScanned={handleBarCodeScanned}
        style={styles.camera}
      />
      {scanned && (
        <TouchableOpacity onPress={() => setScanned(false)} style={styles.primaryBtnOverlay}>
          <Text style={styles.primaryBtnText}>Tap to scan again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 14,
    justifyContent: "center"
  },
  panelCenter: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  infoText: { color: "#334155", fontWeight: "600", marginBottom: 8, textAlign: "center" },
  modeRow: { alignItems: "flex-end", marginBottom: 8 },
  modeBtn: { backgroundColor: "#e2e8f0", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  modeBtnText: { color: "#334155", fontSize: 12, fontWeight: "700" },
  errorText: { color: "#dc2626", textAlign: "center", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: "#0f172a"
  },
  cameraWrap: { flex: 1, borderRadius: 18, borderWidth: 1, borderColor: "#e2e8f0", overflow: "hidden" },
  camera: { flex: 1 },
  webHeader: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    zIndex: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  webHeaderText: { color: "#fff", fontWeight: "700", fontSize: 12, backgroundColor: "rgba(15,23,42,0.55)", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  modeBtnDark: { backgroundColor: "rgba(15,23,42,0.7)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  modeBtnDarkText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  primaryBtn: { marginTop: 10, borderRadius: 12, backgroundColor: "#2563eb", paddingVertical: 12, alignItems: "center" },
  primaryBtnSmall: { borderRadius: 12, backgroundColor: "#2563eb", paddingHorizontal: 14, paddingVertical: 10, alignItems: "center" },
  secondaryBtnSmall: { borderRadius: 12, backgroundColor: "#e2e8f0", paddingHorizontal: 14, paddingVertical: 10, alignItems: "center" },
  secondaryBtnText: { color: "#334155", fontWeight: "700" },
  permissionActions: { flexDirection: "row", gap: 8 },
  primaryBtnOverlay: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
    borderRadius: 12,
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    alignItems: "center"
  },
  primaryBtnText: { color: "#fff", fontWeight: "700" }
});

export default BarcodeScanner;


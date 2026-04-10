import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import BarcodeScanner from "../components/BarcodeScanner";
import { addProduct } from "../redux/productSlice";
import { saveData, STORAGE_KEYS } from "../utils/storage";
import { LOW_STOCK_THRESHOLD, isLowStock } from "../utils/inventory";
import { generateBarcode as createBarcode } from "../utils/barcodeGenerator";

const AddProductScreen = () => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.products || []);

  const [form, setForm] = useState({
    name: "",
    price: "",
    quantity: "",
    barcode: ""
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const recentProducts = useMemo(
    () => [...products].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 3),
    [products]
  );

  const validate = () => {
    const next = {};
    const trimmedName = form.name.trim();
    const trimmedBarcode = form.barcode.trim();
    const price = Number(form.price);
    const quantity = Number(form.quantity);

    if (!trimmedName) next.name = "Product name is required";
    if (!form.price || Number.isNaN(price) || price <= 0) {
      next.price = "Price must be a positive number";
    }
    if (form.quantity === "" || Number.isNaN(quantity) || quantity < 0) {
      next.quantity = "Quantity must be 0 or greater";
    }
    if (!trimmedBarcode) {
      next.barcode = "Barcode / SKU is required";
    } else if (products.some((item) => String(item.barcode || "").trim() === trimmedBarcode)) {
      next.barcode = "Barcode already exists";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const generateBarcode = () => {
    let candidate = "";
    do {
      candidate = `SKU-${createBarcode()}`;
    } while (products.some((item) => item.barcode === candidate));

    updateField("barcode", candidate);
  };

  const onScan = (scanned) => {
    updateField("barcode", String(scanned));
    setShowScanner(false);
  };

  const handleSave = async () => {
    if (saving) return;
    if (!validate()) return;

    setSaving(true);

    const product = {
      name: form.name.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity),
      barcode: form.barcode.trim(),
      createdAt: Date.now()
    };

    try {
      dispatch(addProduct(product));
      await saveData(STORAGE_KEYS.products, [...products, product]);
      if (isLowStock(product.quantity)) {
        Alert.alert(
          "Product added",
          `${product.name} saved. Low stock warning: quantity is ${LOW_STOCK_THRESHOLD} or below.`
        );
      } else {
        Alert.alert("Product added", `${product.name} saved to inventory.`);
      }
      setForm({ name: "", price: "", quantity: "", barcode: "" });
      setErrors({});
    } catch (error) {
      Alert.alert("Save failed", "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const hasAnyError = Object.keys(errors).length > 0;
  const basicReady =
    form.name.trim() &&
    form.barcode.trim() &&
    Number(form.price) > 0 &&
    form.quantity !== "" &&
    Number(form.quantity) >= 0;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      className="flex-1 bg-slate-100"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.brandWrap}>
            <View style={styles.brandIcon}>
              <Ionicons name="cube" size={17} color="#4338ca" />
            </View>
            <Text style={styles.brandText}>Add Product</Text>
          </View>
          <TouchableOpacity style={styles.iconCircle}>
            <Ionicons name="notifications-outline" size={19} color="#334155" />
          </TouchableOpacity>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroCircle}>
            <Ionicons name="add" size={28} color="#4338ca" />
          </View>
          <Text style={styles.heroTitle}>Curate Your Catalog</Text>
          <Text style={styles.heroSub}>Populate your inventory with precision.</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionLabel}>IDENTITY & DETAILS</Text>

          <Text style={styles.fieldLabel}>Product Name</Text>
          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            value={form.name}
            onChangeText={(value) => updateField("name", value)}
            placeholder="e.g. Minimalist Oak Desk"
            placeholderTextColor="#9ca3af"
          />
          {!!errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

          <View style={styles.row}>
            <View style={styles.rowCol}>
              <Text style={styles.fieldLabel}>Price ($)</Text>
              <TextInput
                style={[styles.input, errors.price && styles.inputError]}
                value={form.price}
                onChangeText={(value) => updateField("price", value)}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor="#9ca3af"
              />
              {!!errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
            </View>

            <View style={styles.rowColNoGap}>
              <Text style={styles.fieldLabel}>Quantity</Text>
              <TextInput
                style={[styles.input, errors.quantity && styles.inputError]}
                value={form.quantity}
                onChangeText={(value) => updateField("quantity", value)}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor="#9ca3af"
              />
              {!!errors.quantity && <Text style={styles.errorText}>{errors.quantity}</Text>}
            </View>
          </View>

          <Text style={styles.sectionLabelSpacing}>TRACKING & LOGIC</Text>

          <Text style={styles.fieldLabel}>Barcode/QR Value</Text>
          <View style={styles.barcodeRow}>
            <TextInput
              style={[styles.input, styles.barcodeInput, errors.barcode && styles.inputError]}
              value={form.barcode}
              onChangeText={(value) => updateField("barcode", value)}
              placeholder="Scan or enter code"
              placeholderTextColor="#9ca3af"
            />
            <TouchableOpacity style={styles.smallBtn} onPress={() => setShowScanner(true)}>
              <Ionicons name="scan-outline" size={16} color="#0f172a" />
              <Text style={styles.smallBtnText}>Scan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.smallBtn} onPress={generateBarcode}>
              <Ionicons name="sparkles-outline" size={16} color="#0f172a" />
              <Text style={styles.smallBtnText}>Generate</Text>
            </TouchableOpacity>
          </View>
          {!!errors.barcode && <Text style={styles.errorText}>{errors.barcode}</Text>}

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Ionicons name="save-outline" size={18} color="#ffffff" />
            <Text style={styles.saveBtnText}>{saving ? "Saving..." : "Save Product"}</Text>
          </TouchableOpacity>

          <View
            style={[
              styles.statusCard,
              hasAnyError ? styles.statusError : basicReady ? styles.statusSuccess : styles.statusNeutral
            ]}
          >
            <Ionicons
              name={hasAnyError ? "alert-circle" : basicReady ? "checkmark-circle" : "information-circle"}
              size={18}
              color={hasAnyError ? "#b91c1c" : basicReady ? "#047857" : "#1d4ed8"}
            />
            <Text
              style={[
                styles.statusText,
                hasAnyError ? styles.statusTextError : basicReady ? styles.statusTextOk : styles.statusTextNeutral
              ]}
            >
              {hasAnyError
                ? "Please fix required fields before saving."
                : basicReady
                ? "Validation complete: all checks passed."
                : "Fill all fields to complete validation."}
            </Text>
          </View>
        </View>

        <View style={styles.insightCard}>
          <Text style={styles.insightTitle}>Inventory Standards</Text>
          <Text style={styles.insightText}>
            Generated codes follow your internal tracking standard for better shelf analytics and cleaner billing.
          </Text>
        </View>

        <View style={styles.recentCard}>
          <Text style={styles.recentTitle}>Recent Entries</Text>
          {recentProducts.length === 0 ? (
            <Text style={styles.recentEmpty}>No recent entries</Text>
          ) : (
            recentProducts.map((item) => (
              <View key={item.barcode} style={styles.recentItem}>
                <View>
                  <Text style={styles.recentName}>{item.name}</Text>
                  <Text style={styles.recentMeta}>SKU: {item.barcode}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={showScanner} animationType="slide">
        <View style={styles.modalRoot}>
          <View style={styles.modalHead}>
            <Text style={styles.modalTitle}>Scan Barcode / QR</Text>
            <TouchableOpacity onPress={() => setShowScanner(false)}>
              <Ionicons name="close" size={24} color="#0f172a" />
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <BarcodeScanner onScanned={onScan} />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f5fa"
  },
  scrollContent: {
    paddingBottom: 26
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  brandWrap: {
    flexDirection: "row",
    alignItems: "center"
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e0e7ff",
    marginRight: 10
  },
  brandText: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "900"
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center"
  },
  heroCard: {
    marginTop: 12,
    marginHorizontal: 16,
    borderRadius: 18,
    backgroundColor: "#dbe4f4",
    alignItems: "center",
    paddingVertical: 22,
    paddingHorizontal: 16
  },
  heroCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center"
  },
  heroTitle: {
    marginTop: 12,
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 17
  },
  heroSub: {
    marginTop: 4,
    color: "#475569"
  },
  formCard: {
    marginTop: 14,
    marginHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 14
  },
  sectionLabel: {
    color: "#6b7280",
    fontSize: 12,
    letterSpacing: 1.5,
    fontWeight: "700"
  },
  sectionLabelSpacing: {
    marginTop: 16,
    color: "#6b7280",
    fontSize: 12,
    letterSpacing: 1.5,
    fontWeight: "700"
  },
  fieldLabel: {
    marginTop: 12,
    marginBottom: 6,
    color: "#1e293b",
    fontSize: 15,
    fontWeight: "600"
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#dbeafe",
    backgroundColor: "#dbeafe",
    paddingHorizontal: 14,
    color: "#0f172a",
    fontSize: 16
  },
  inputError: {
    borderColor: "#fca5a5",
    backgroundColor: "#fee2e2"
  },
  row: {
    marginTop: 2,
    flexDirection: "row"
  },
  rowCol: {
    flex: 1,
    marginRight: 10
  },
  rowColNoGap: {
    flex: 1
  },
  barcodeRow: {
    flexDirection: "row",
    alignItems: "center"
  },
  barcodeInput: {
    flex: 1,
    marginRight: 8
  },
  smallBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#e0e7ff",
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginLeft: 6
  },
  smallBtnText: {
    marginLeft: 5,
    color: "#0f172a",
    fontSize: 12,
    fontWeight: "800"
  },
  saveBtn: {
    marginTop: 16,
    backgroundColor: "#4338ca",
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row"
  },
  saveBtnDisabled: {
    opacity: 0.75
  },
  saveBtnText: {
    marginLeft: 8,
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "800"
  },
  statusCard: {
    marginTop: 12,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center"
  },
  statusSuccess: {
    backgroundColor: "#dcfce7"
  },
  statusNeutral: {
    backgroundColor: "#dbeafe"
  },
  statusError: {
    backgroundColor: "#fee2e2"
  },
  statusText: {
    marginLeft: 8,
    fontSize: 13,
    fontWeight: "600"
  },
  statusTextOk: {
    color: "#065f46"
  },
  statusTextError: {
    color: "#991b1b"
  },
  statusTextNeutral: {
    color: "#1e40af"
  },
  errorText: {
    marginTop: 5,
    color: "#b91c1c",
    fontSize: 12,
    fontWeight: "600"
  },
  insightCard: {
    marginTop: 14,
    marginHorizontal: 16,
    borderRadius: 16,
    backgroundColor: "#d1fae5",
    borderWidth: 1,
    borderColor: "#a7f3d0",
    padding: 14
  },
  insightTitle: {
    color: "#065f46",
    fontWeight: "800",
    fontSize: 16
  },
  insightText: {
    marginTop: 6,
    color: "#047857",
    lineHeight: 20
  },
  recentCard: {
    marginTop: 14,
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 12
  },
  recentTitle: {
    color: "#64748b",
    fontSize: 12,
    letterSpacing: 1,
    fontWeight: "700",
    marginBottom: 2
  },
  recentEmpty: {
    marginTop: 8,
    color: "#94a3b8"
  },
  recentItem: {
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    backgroundColor: "#f8fafc",
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  recentName: {
    color: "#0f172a",
    fontWeight: "700"
  },
  recentMeta: {
    marginTop: 2,
    color: "#64748b",
    fontSize: 12
  },
  modalRoot: {
    flex: 1,
    backgroundColor: "#f8fafc"
  },
  modalHead: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0"
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a"
  },
  modalBody: {
    flex: 1,
    padding: 16
  }
});

export default AddProductScreen;

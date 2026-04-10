import React, { useState } from "react";
import {
  Alert,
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
import { getBarcodeCandidates, isBarcodeMatch, normalizeBarcode } from "../utils/barcode";
import { isLowStock } from "../utils/inventory";
import { addToCart } from "../redux/cartSlice";
import { saveData, STORAGE_KEYS } from "../utils/storage";

const ScanScreen = () => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.products || []);
  const cartItems = useSelector((state) => state.cart.items || []);
  const [foundProduct, setFoundProduct] = useState(null);
  const [manualValue, setManualValue] = useState("");
  const [showManual, setShowManual] = useState(false);

  const isWeb = Platform.OS === "web";

  const findProduct = (value) => {
    const normalized = normalizeBarcode(value);
    const candidates = getBarcodeCandidates(normalized);

    const result = products.find((item) =>
      candidates.some((candidate) => isBarcodeMatch(item.barcode, candidate))
    );

    if (!result) {
      setFoundProduct(null);
      Alert.alert("Product not found", "Unknown or invalid barcode.");
      return;
    }

    setFoundProduct(result);
  };

  const addFoundToCart = async () => {
    if (!foundProduct) return;

    const current = cartItems.find((item) => item.barcode === foundProduct.barcode);
    const currentQty = current ? current.quantity : 0;

    if (currentQty + 1 > Number(foundProduct.quantity || 0)) {
      Alert.alert("Insufficient stock", "Cart quantity exceeds available inventory.");
      return;
    }

    const payload = {
      barcode: foundProduct.barcode,
      name: foundProduct.name,
      price: Number(foundProduct.price),
      quantity: 1
    };

    dispatch(addToCart(payload));

    const updatedCart = current
      ? cartItems.map((item) =>
          item.barcode === foundProduct.barcode
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...cartItems, payload];

    await saveData(STORAGE_KEYS.cart, updatedCart);
    Alert.alert("Added to cart", `${foundProduct.name} added to cart.`);
  };

  const handleManualSearch = () => {
    if (!manualValue.trim()) return;
    findProduct(manualValue);
  };

  return (
    <View style={styles.screen} className="flex-1 bg-slate-100">
      <View style={styles.header}>
        <View style={styles.brandWrap}>
          <View style={styles.brandIcon}>
            <Ionicons name="scan" size={17} color="#4338ca" />
          </View>
          <Text style={styles.brandText}>Scan Inventory</Text>
        </View>
        <TouchableOpacity
          style={styles.iconCircle}
          activeOpacity={0.85}
          onPress={() => Alert.alert("Tip", "Scan clearly in bright light for best accuracy.")}
        >
          <Ionicons name="help-circle-outline" size={20} color="#334155" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, isWeb && styles.scrollContentWeb]}
      >
        <View style={[styles.mainWrap, isWeb && styles.mainWrapWeb]}>
          <View style={[styles.scannerCard, isWeb && styles.scannerCardWeb]}>
            <View style={[styles.scannerWrap, isWeb && styles.scannerWrapWeb]}>
              <BarcodeScanner onScanned={findProduct} />
              <View style={styles.frame}>
                <View style={[styles.corner, styles.cornerTl]} />
                <View style={[styles.corner, styles.cornerTr]} />
                <View style={[styles.corner, styles.cornerBl]} />
                <View style={[styles.corner, styles.cornerBr]} />
              </View>
              <View style={styles.hintPill}>
                <Text style={styles.hintText}>Align barcode inside frame</Text>
              </View>
            </View>

            <View style={styles.controlsRow}>
              <TouchableOpacity
                style={styles.roundBtn}
                onPress={() => Alert.alert("Flash", "Flashlight availability depends on your device/browser.")}
              >
                <Ionicons name="flashlight-outline" size={19} color="#0f172a" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.manualBtn}
                onPress={() => setShowManual((prev) => !prev)}
                activeOpacity={0.9}
              >
                <Ionicons name="keypad-outline" size={19} color="#0f172a" />
                <Text style={styles.manualBtnText}>Manual Entry</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.roundBtn}
                onPress={() => Alert.alert("Help", "Use scan or manual entry to match a product by barcode/SKU.")}
              >
                <Ionicons name="information-circle-outline" size={20} color="#0f172a" />
              </TouchableOpacity>
            </View>

            {showManual ? (
              <View style={styles.manualRow}>
                <TextInput
                  style={styles.manualInput}
                  value={manualValue}
                  onChangeText={setManualValue}
                  onSubmitEditing={handleManualSearch}
                  placeholder="Type barcode / QR value"
                  placeholderTextColor="#94a3b8"
                />
                <TouchableOpacity style={styles.searchBtn} onPress={handleManualSearch}>
                  <Text style={styles.searchBtnText}>Search</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          <View style={[styles.resultCard, isWeb && styles.resultCardWeb]}>
            <Text style={styles.resultTitle}>Matched Product</Text>

            {foundProduct ? (
              <View style={styles.productCard}>
                <View style={styles.productTop}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {foundProduct.name}
                  </Text>
                  <View
                    style={[
                      styles.badge,
                      isLowStock(foundProduct.quantity) ? styles.badgeLow : styles.badgeOk
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        isLowStock(foundProduct.quantity) ? styles.badgeTextLow : styles.badgeTextOk
                      ]}
                    >
                      {isLowStock(foundProduct.quantity) ? "LOW STOCK" : "IN STOCK"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.sku}>SKU: {foundProduct.barcode}</Text>

              <View style={styles.productBottom}>
                <View>
                  <Text style={styles.metaLabel}>Quantity</Text>
                    <Text style={styles.metaValuePrimary}>{foundProduct.quantity} units</Text>
                  </View>
                  <View>
                    <Text style={styles.metaLabel}>Price</Text>
                  <Text style={styles.metaValue}>${Number(foundProduct.price || 0).toFixed(2)}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.cartBtn} onPress={addFoundToCart}>
                <Ionicons name="cart-outline" size={17} color="#ffffff" />
                <Text style={styles.cartBtnText}>Add to Cart</Text>
              </TouchableOpacity>
            </View>
          ) : (
              <View style={styles.emptyBox}>
                <Ionicons name="cube-outline" size={30} color="#94a3b8" />
                <Text style={styles.emptyTitle}>No product selected</Text>
                <Text style={styles.emptyText}>
                  Scan a barcode or use manual search to display product details.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f5fa"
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
    backgroundColor: "#e0e7ff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10
  },
  brandText: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "900"
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center"
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28
  },
  scrollContentWeb: {
    alignItems: "center"
  },
  mainWrap: {
    width: "100%"
  },
  mainWrapWeb: {
    maxWidth: 1100,
    flexDirection: "row",
    alignItems: "flex-start"
  },
  scannerCard: {
    borderRadius: 20,
    backgroundColor: "#0f274d",
    padding: 12
  },
  scannerCardWeb: {
    flex: 1,
    marginRight: 16,
    minWidth: 540
  },
  scannerWrap: {
    height: 340,
    borderRadius: 18,
    overflow: "hidden",
    position: "relative"
  },
  scannerWrapWeb: {
    height: 410
  },
  frame: {
    position: "absolute",
    top: 24,
    left: 18,
    right: 18,
    bottom: 76,
    borderWidth: 1,
    borderColor: "rgba(110,231,183,0.5)"
  },
  corner: {
    position: "absolute",
    width: 34,
    height: 34,
    borderColor: "#6ee7b7",
    borderWidth: 4
  },
  cornerTl: { top: -1, left: -1, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTr: { top: -1, right: -1, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBl: { bottom: -1, left: -1, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBr: { bottom: -1, right: -1, borderLeftWidth: 0, borderTopWidth: 0 },
  hintPill: {
    position: "absolute",
    bottom: 14,
    alignSelf: "center",
    backgroundColor: "rgba(15,23,42,0.78)",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  hintText: {
    color: "#e2e8f0",
    fontSize: 12,
    fontWeight: "700"
  },
  controlsRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  roundBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.86)",
    alignItems: "center",
    justifyContent: "center"
  },
  manualBtn: {
    flex: 1,
    marginHorizontal: 10,
    height: 50,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center"
  },
  manualBtnText: {
    marginLeft: 8,
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 15
  },
  manualRow: {
    marginTop: 10,
    flexDirection: "row"
  },
  manualInput: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    paddingHorizontal: 12,
    color: "#0f172a"
  },
  searchBtn: {
    marginLeft: 8,
    borderRadius: 12,
    backgroundColor: "#4338ca",
    height: 46,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center"
  },
  searchBtnText: {
    color: "#ffffff",
    fontWeight: "800"
  },
  resultCard: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 14
  },
  resultCardWeb: {
    marginTop: 0,
    width: 360,
    alignSelf: "flex-start"
  },
  resultTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "800"
  },
  emptyBox: {
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    backgroundColor: "#f8fafc",
    padding: 14,
    alignItems: "center"
  },
  emptyTitle: {
    marginTop: 8,
    color: "#1e293b",
    fontWeight: "700"
  },
  emptyText: {
    marginTop: 6,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20
  },
  productCard: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
    padding: 12
  },
  productTop: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  productName: {
    flex: 1,
    marginRight: 8,
    color: "#0f172a",
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "900"
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  badgeLow: {
    backgroundColor: "#fee2e2"
  },
  badgeOk: {
    backgroundColor: "#d1fae5"
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.8
  },
  badgeTextLow: {
    color: "#b91c1c"
  },
  badgeTextOk: {
    color: "#047857"
  },
  sku: {
    marginTop: 8,
    color: "#64748b",
    fontSize: 13,
    fontWeight: "600"
  },
  productBottom: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  metaLabel: {
    color: "#64748b",
    fontSize: 12,
    marginBottom: 3
  },
  metaValuePrimary: {
    color: "#4338ca",
    fontSize: 22,
    fontWeight: "900"
  },
  metaValue: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "900"
  },
  cartBtn: {
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: "#4338ca",
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row"
  },
  cartBtnText: {
    marginLeft: 6,
    color: "#ffffff",
    fontWeight: "800"
  }
});

export default ScanScreen;

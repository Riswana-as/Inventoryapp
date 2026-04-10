import React from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../redux/cartSlice";
import { saveData, STORAGE_KEYS } from "../utils/storage";

const BillingScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.products || []);
  const cartItems = useSelector((state) => state.cart.items || []);

  const addItem = async (product) => {
    const existing = cartItems.find((item) => item.barcode === product.barcode);
    const currentQty = existing ? existing.quantity : 0;

    if (currentQty + 1 > Number(product.quantity || 0)) {
      Alert.alert("Insufficient stock", "Cart quantity exceeds available inventory.");
      return;
    }

    const payload = {
      barcode: product.barcode,
      name: product.name,
      price: Number(product.price),
      quantity: 1
    };

    dispatch(addToCart(payload));

    const nextCart = existing
      ? cartItems.map((item) =>
          item.barcode === product.barcode
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...cartItems, payload];

    await saveData(STORAGE_KEYS.cart, nextCart);
  };

  return (
    <View style={styles.screen} className="flex-1 bg-slate-100">
      <View style={styles.headerCard}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerLabel}>Checkout Counter</Text>
            <Text style={styles.headerTitle}>Billing</Text>
            <Text style={styles.headerSub}>Add products to cart and confirm purchase.</Text>
          </View>
          <TouchableOpacity style={styles.cartBtn} onPress={() => navigation.navigate("Cart")}>
            <Ionicons name="cart-outline" size={18} color="#ffffff" />
            <Text style={styles.cartBtnText}>Cart</Text>
          </TouchableOpacity>
        </View>
      </View>

      {products.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No products available</Text>
          <Text style={styles.emptyText}>Add products first, then come back to billing.</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.barcode}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.productCard}>
              <View style={styles.productMeta}>
                <Text style={styles.productName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.productLine}>SKU: {item.barcode}</Text>
                <Text style={styles.productLine}>Stock: {item.quantity}</Text>
                <Text style={styles.productPrice}>${Number(item.price || 0).toFixed(2)}</Text>
              </View>

              <TouchableOpacity style={styles.addBtn} onPress={() => addItem(item)}>
                <Ionicons name="add" size={18} color="#ffffff" />
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f5fa",
    padding: 16
  },
  headerCard: {
    borderRadius: 18,
    backgroundColor: "#0f766e",
    padding: 14,
    marginBottom: 12
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  headerLabel: {
    color: "#ccfbf1",
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: "700"
  },
  headerTitle: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 4
  },
  headerSub: {
    marginTop: 4,
    color: "#ccfbf1"
  },
  cartBtn: {
    backgroundColor: "#4338ca",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  cartBtnText: {
    marginLeft: 5,
    color: "#ffffff",
    fontWeight: "800"
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 16
  },
  emptyTitle: {
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 18,
    textAlign: "center"
  },
  emptyText: {
    marginTop: 6,
    textAlign: "center",
    color: "#64748b"
  },
  listContent: {
    paddingBottom: 30
  },
  productCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  productMeta: {
    flex: 1,
    paddingRight: 10
  },
  productName: {
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 17
  },
  productLine: {
    marginTop: 2,
    color: "#64748b",
    fontSize: 12
  },
  productPrice: {
    marginTop: 6,
    color: "#4338ca",
    fontSize: 24,
    fontWeight: "900"
  },
  addBtn: {
    borderRadius: 12,
    backgroundColor: "#2563eb",
    minWidth: 74,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row"
  },
  addBtnText: {
    marginLeft: 4,
    color: "#ffffff",
    fontWeight: "800"
  }
});

export default BillingScreen;

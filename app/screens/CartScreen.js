import React from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import CartItem from "../components/CartItem";
import { clearCart, removeFromCart, updateCartQuantity } from "../redux/cartSlice";
import { applyPurchase } from "../redux/productSlice";
import { saveData, STORAGE_KEYS } from "../utils/storage";
import { LOW_STOCK_THRESHOLD, isLowStock } from "../utils/inventory";

const CartScreen = () => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.products || []);
  const cartItems = useSelector((state) => state.cart.items || []);

  const persistCart = async (items) => {
    await saveData(STORAGE_KEYS.cart, items);
  };

  const increaseQty = async (item) => {
    const product = products.find((p) => p.barcode === item.barcode);
    if (!product) return;

    if (item.quantity + 1 > Number(product.quantity || 0)) {
      Alert.alert("Insufficient stock", "Cannot exceed available stock.");
      return;
    }

    dispatch(updateCartQuantity({ barcode: item.barcode, quantity: item.quantity + 1 }));
    const updated = cartItems.map((c) =>
      c.barcode === item.barcode ? { ...c, quantity: c.quantity + 1 } : c
    );
    await persistCart(updated);
  };

  const decreaseQty = async (item) => {
    if (item.quantity <= 1) return;

    dispatch(updateCartQuantity({ barcode: item.barcode, quantity: item.quantity - 1 }));
    const updated = cartItems.map((c) =>
      c.barcode === item.barcode ? { ...c, quantity: c.quantity - 1 } : c
    );
    await persistCart(updated);
  };

  const removeItem = async (item) => {
    dispatch(removeFromCart(item.barcode));
    const updated = cartItems.filter((c) => c.barcode !== item.barcode);
    await persistCart(updated);
  };

  const checkout = async () => {
    if (cartItems.length === 0) return;

    const hasInsufficient = cartItems.some((cartItem) => {
      const product = products.find((item) => item.barcode === cartItem.barcode);
      return !product || Number(product.quantity || 0) < cartItem.quantity;
    });

    if (hasInsufficient) {
      Alert.alert("Cannot checkout", "One or more items exceed available stock.");
      return;
    }

    const updatedProducts = products.map((item) => {
      const cartItem = cartItems.find((c) => c.barcode === item.barcode);
      if (!cartItem) return item;

      return {
        ...item,
        quantity: Math.max(0, Number(item.quantity || 0) - cartItem.quantity)
      };
    });

    dispatch(applyPurchase(cartItems));
    dispatch(clearCart());

    await saveData(STORAGE_KEYS.products, updatedProducts);
    await persistCart([]);

    const lowStockProducts = updatedProducts.filter((item) => isLowStock(item.quantity));
    if (lowStockProducts.length > 0) {
      Alert.alert(
        "Purchase complete",
        `Inventory updated. Low stock alert: ${lowStockProducts.length} product(s) are ${LOW_STOCK_THRESHOLD} or below.`
      );
    } else {
      Alert.alert("Purchase complete", "Inventory quantities have been updated.");
    }
  };

  const grandTotal = cartItems.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <View style={styles.screen} className="flex-1 bg-slate-100">
      <View style={styles.headerCard}>
        <Text style={styles.headerLabel}>PURCHASE SUMMARY</Text>
        <Text style={styles.headerTitle}>Cart</Text>
        <Text style={styles.headerSub}>Review line items and complete checkout.</Text>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Cart is empty</Text>
          <Text style={styles.emptyText}>Add products from Billing to proceed.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.barcode}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <CartItem
                item={item}
                onIncrease={() => increaseQty(item)}
                onDecrease={() => decreaseQty(item)}
                onRemove={() => removeItem(item)}
              />
            )}
          />

          <View style={styles.footerCard}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>${grandTotal.toFixed(2)}</Text>
            </View>
            <TouchableOpacity style={styles.checkoutBtn} onPress={checkout}>
              <Text style={styles.checkoutText}>Checkout / Purchase</Text>
            </TouchableOpacity>
          </View>
        </>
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
    backgroundColor: "#0f172a",
    padding: 14,
    marginBottom: 12
  },
  headerLabel: {
    color: "#cbd5e1",
    fontSize: 11,
    letterSpacing: 1.4,
    fontWeight: "700"
  },
  headerTitle: {
    marginTop: 4,
    color: "#ffffff",
    fontWeight: "900",
    fontSize: 28
  },
  headerSub: {
    marginTop: 4,
    color: "#cbd5e1"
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
    textAlign: "center",
    fontWeight: "800",
    fontSize: 18
  },
  emptyText: {
    marginTop: 6,
    color: "#64748b",
    textAlign: "center"
  },
  listContent: {
    paddingBottom: 16
  },
  footerCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 12
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },
  totalLabel: {
    color: "#0f172a",
    fontSize: 17,
    fontWeight: "700"
  },
  totalValue: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "900"
  },
  checkoutBtn: {
    height: 46,
    borderRadius: 12,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center"
  },
  checkoutText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15
  }
});

export default CartScreen;

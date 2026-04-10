import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

const CartItem = ({ item, onIncrease, onDecrease, onRemove }) => {
  const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.nameWrap}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.meta}>SKU: {item.barcode}</Text>
        </View>

        <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
          <Ionicons name="trash-outline" size={14} color="#b91c1c" />
          <Text style={styles.removeText}>Remove</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.qtyWrap}>
          <TouchableOpacity style={styles.qtyBtn} onPress={onDecrease}>
            <Text style={styles.qtyBtnText}>-</Text>
          </TouchableOpacity>

          <Text style={styles.qtyValue}>{item.quantity}</Text>

          <TouchableOpacity style={styles.qtyBtn} onPress={onIncrease}>
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <View>
          <Text style={styles.eachPrice}>${Number(item.price || 0).toFixed(2)} each</Text>
          <Text style={styles.lineTotal}>${lineTotal.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
    padding: 12,
    marginBottom: 10
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  nameWrap: {
    flex: 1,
    paddingRight: 10
  },
  name: {
    color: "#0f172a",
    fontSize: 17,
    fontWeight: "800"
  },
  meta: {
    marginTop: 2,
    color: "#64748b",
    fontSize: 12
  },
  removeBtn: {
    backgroundColor: "#fee2e2",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center"
  },
  removeText: {
    marginLeft: 4,
    color: "#b91c1c",
    fontWeight: "700",
    fontSize: 12
  },
  bottomRow: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    backgroundColor: "#f8fafc",
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  qtyWrap: {
    flexDirection: "row",
    alignItems: "center"
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center"
  },
  qtyBtnText: {
    color: "#334155",
    fontWeight: "800",
    fontSize: 18
  },
  qtyValue: {
    width: 32,
    textAlign: "center",
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "800"
  },
  eachPrice: {
    color: "#64748b",
    fontSize: 12,
    textAlign: "right"
  },
  lineTotal: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "900",
    textAlign: "right"
  }
});

export default CartItem;

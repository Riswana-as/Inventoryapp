import React from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { isLowStock } from "../utils/inventory";

const ProductCard = ({
  product,
  onPress,
  showActions,
  isEditing,
  editDraft,
  editErrors,
  onChangeEdit,
  onEditPress,
  onDeletePress,
  onSaveEdit,
  onCancelEdit
}) => {
  const quantity = Number(product.quantity || 0);
  const lowStock = isLowStock(quantity);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.92} onPress={onPress}>
      <View style={styles.topRow}>
        <View style={styles.topLeft}>
          <Text style={styles.sku}>SKU: {product.barcode}</Text>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
        </View>

        <View style={[styles.badge, lowStock ? styles.badgeLow : styles.badgeOk]}>
          <Text style={[styles.badgeText, lowStock ? styles.badgeTextLow : styles.badgeTextOk]}>
            {lowStock ? "LOW STOCK" : "IN STOCK"}
          </Text>
        </View>
      </View>

      {isEditing ? (
        <View style={styles.editWrap}>
          <Text style={styles.fieldLabel}>Name</Text>
          <TextInput
            style={styles.input}
            value={editDraft?.name || ""}
            onChangeText={(value) => onChangeEdit?.("name", value)}
            placeholder="Product name"
            placeholderTextColor="#94a3b8"
          />
          {!!editErrors?.name && <Text style={styles.error}>{editErrors.name}</Text>}

          <View style={styles.editRow}>
            <View style={styles.editCol}>
              <Text style={styles.fieldLabel}>Price</Text>
              <TextInput
                style={styles.input}
                value={editDraft?.price || ""}
                onChangeText={(value) => onChangeEdit?.("price", value)}
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
              />
              {!!editErrors?.price && <Text style={styles.error}>{editErrors.price}</Text>}
            </View>
            <View style={styles.editCol}>
              <Text style={styles.fieldLabel}>Qty</Text>
              <TextInput
                style={styles.input}
                value={editDraft?.quantity || ""}
                onChangeText={(value) => onChangeEdit?.("quantity", value)}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#94a3b8"
              />
              {!!editErrors?.quantity && <Text style={styles.error}>{editErrors.quantity}</Text>}
            </View>
          </View>

          <View style={styles.editActions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancelEdit}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={onSaveEdit}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.footerRow}>
          <View style={styles.metricCol}>
            <Text style={styles.metricLabel}>Price</Text>
            <Text style={styles.metricPrimary}>${Number(product.price || 0).toFixed(2)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.metricCol}>
            <Text style={styles.metricLabel}>Quantity</Text>
            <Text style={[styles.metricQuantity, lowStock && styles.metricQuantityLow]}>{quantity} units</Text>
          </View>

          {showActions ? (
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.iconBtn} onPress={onEditPress}>
                <Ionicons name="create-outline" size={17} color="#3730a3" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.iconBtn, styles.iconDelete]} onPress={onDeletePress}>
                <Ionicons name="trash-outline" size={17} color="#b91c1c" />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 14
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between"
  },
  topLeft: {
    flex: 1,
    paddingRight: 10
  },
  sku: {
    color: "#64748b",
    fontSize: 12,
    letterSpacing: 0.8,
    fontWeight: "700"
  },
  name: {
    color: "#0f172a",
    fontSize: 22,
    lineHeight: 28,
    marginTop: 6,
    fontWeight: "900"
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    alignItems: "center"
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
  footerRow: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center"
  },
  metricCol: {
    flex: 1
  },
  metricLabel: {
    color: "#64748b",
    fontSize: 13,
    fontWeight: "600"
  },
  metricPrimary: {
    color: "#4338ca",
    marginTop: 4,
    fontSize: 26,
    fontWeight: "900"
  },
  metricQuantity: {
    color: "#0f172a",
    marginTop: 4,
    fontSize: 24,
    fontWeight: "900"
  },
  metricQuantityLow: {
    color: "#b91c1c"
  },
  divider: {
    width: 1,
    alignSelf: "stretch",
    backgroundColor: "#e2e8f0",
    marginHorizontal: 10
  },
  actionButtons: {
    marginLeft: 8
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#eef2ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6
  },
  iconDelete: {
    backgroundColor: "#fee2e2",
    marginBottom: 0
  },
  editWrap: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 12
  },
  fieldLabel: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: 0.7
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#0f172a"
  },
  editRow: {
    flexDirection: "row",
    marginTop: 12
  },
  editCol: {
    flex: 1,
    marginRight: 8
  },
  editActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12
  },
  cancelBtn: {
    backgroundColor: "#e2e8f0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginRight: 8
  },
  cancelText: {
    color: "#334155",
    fontWeight: "800"
  },
  saveBtn: {
    backgroundColor: "#4338ca",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9
  },
  saveText: {
    color: "#ffffff",
    fontWeight: "800"
  },
  error: {
    marginTop: 4,
    color: "#dc2626",
    fontSize: 12,
    fontWeight: "600"
  }
});

export default ProductCard;

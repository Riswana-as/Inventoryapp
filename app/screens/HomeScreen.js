import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import ProductCard from "../components/ProductCard";
import { deleteProduct, updateProduct } from "../redux/productSlice";
import { saveData, STORAGE_KEYS } from "../utils/storage";
import { LOW_STOCK_THRESHOLD, isLowStock } from "../utils/inventory";

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.products || []);

  const [search, setSearch] = useState("");
  const [editingBarcode, setEditingBarcode] = useState(null);
  const [editDraft, setEditDraft] = useState({});
  const [editErrors, setEditErrors] = useState({});

  const lowStockCount = useMemo(
    () => products.filter((item) => isLowStock(item.quantity)).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toUpperCase();
    const list = [...products].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!q) return list;
    return list.filter((p) => {
      const name = String(p.name || "").toUpperCase();
      const sku = String(p.barcode || "").toUpperCase();
      return name.includes(q) || sku.includes(q);
    });
  }, [products, search]);

  const beginEdit = (product) => {
    setEditingBarcode(product.barcode);
    setEditDraft({
      name: product.name,
      price: String(product.price),
      quantity: String(product.quantity)
    });
    setEditErrors({});
  };

  const cancelEdit = () => {
    setEditingBarcode(null);
    setEditDraft({});
    setEditErrors({});
  };

  const validateEdit = () => {
    const next = {};
    if (!editDraft.name?.trim()) next.name = "Name is required";
    if (!editDraft.price || Number(editDraft.price) <= 0) {
      next.price = "Enter a positive price";
    }
    if (editDraft.quantity === "" || Number(editDraft.quantity) < 0) {
      next.quantity = "Quantity cannot be negative";
    }
    setEditErrors(next);
    return Object.keys(next).length === 0;
  };

  const saveEdit = async () => {
    if (!validateEdit()) return;

    const payload = {
      barcode: editingBarcode,
      name: editDraft.name.trim(),
      price: Number(editDraft.price),
      quantity: Number(editDraft.quantity)
    };

    dispatch(updateProduct(payload));

    const updatedProducts = products.map((item) =>
      item.barcode === editingBarcode ? { ...item, ...payload } : item
    );
    await saveData(STORAGE_KEYS.products, updatedProducts);

    cancelEdit();
  };

  const confirmDelete = (product) => {
    Alert.alert("Delete product", `Remove \"${product.name}\" from inventory?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          dispatch(deleteProduct(product.barcode));
          const updatedProducts = products.filter((item) => item.barcode !== product.barcode);
          await saveData(STORAGE_KEYS.products, updatedProducts);
        }
      }
    ]);
  };

  return (
    <View style={styles.screen} className="flex-1 bg-slate-100">
      <View style={styles.header}>
        <View style={styles.brandWrap}>
          <View style={styles.brandIcon}>
            <Ionicons name="cube" size={18} color="#4338ca" />
          </View>
          <Text style={styles.brandText}>Inventory</Text>
        </View>

        <TouchableOpacity style={styles.iconCircle} activeOpacity={0.85}>
          <Ionicons name="notifications-outline" size={20} color="#334155" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar} className="rounded-2xl">
        <Ionicons name="search" size={19} color="#64748b" />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search products, SKUs..."
          placeholderTextColor="#94a3b8"
        />
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Products</Text>
          <Text style={styles.summaryValue}>{products.length}</Text>
        </View>
        <View style={[styles.summaryCard, styles.summaryCardLow]}>
          <Text style={styles.summaryLabel}>{`Low Stock (<=${LOW_STOCK_THRESHOLD})`}</Text>
          <Text style={[styles.summaryValue, styles.summaryLowValue]}>{lowStockCount}</Text>
        </View>
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Active Stock</Text>
        <Text style={styles.sectionSub}>SORTED BY: RECENT</Text>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.barcode}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            showActions
            isEditing={editingBarcode === item.barcode}
            editDraft={editDraft}
            editErrors={editErrors}
            onChangeEdit={(field, value) =>
              setEditDraft((prev) => ({ ...prev, [field]: value }))
            }
            onEditPress={() => beginEdit(item)}
            onDeletePress={() => confirmDelete(item)}
            onSaveEdit={saveEdit}
            onCancelEdit={cancelEdit}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyCard}>
            <Ionicons name="archive-outline" size={28} color="#94a3b8" />
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={styles.emptySub}>
              Add products from the Add Product tab to start managing stock.
            </Text>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.9}
        onPress={() => navigation.navigate("Scan")}
      >
        <Ionicons name="scan" size={24} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f5fa",
    paddingTop: 12
  },
  header: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  brandWrap: {
    flexDirection: "row",
    alignItems: "center"
  },
  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10
  },
  brandText: {
    fontSize: 22,
    color: "#0f172a",
    fontWeight: "900"
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center"
  },
  searchBar: {
    marginTop: 16,
    marginHorizontal: 16,
    backgroundColor: "#dbeafe",
    borderRadius: 16,
    height: 54,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center"
  },
  searchInput: {
    marginLeft: 10,
    flex: 1,
    color: "#0f172a",
    fontSize: 16
  },
  summaryRow: {
    marginTop: 14,
    marginHorizontal: 16,
    flexDirection: "row"
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 12,
    marginRight: 10
  },
  summaryCardLow: {
    marginRight: 0,
    backgroundColor: "#fff7ed"
  },
  summaryLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "700"
  },
  summaryValue: {
    marginTop: 4,
    color: "#0f172a",
    fontSize: 26,
    fontWeight: "900"
  },
  summaryLowValue: {
    color: "#b45309"
  },
  sectionHead: {
    marginTop: 18,
    marginBottom: 10,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end"
  },
  sectionTitle: {
    color: "#0f172a",
    fontWeight: "900",
    fontSize: 24
  },
  sectionSub: {
    color: "#64748b",
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: "700",
    marginBottom: 6
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110
  },
  emptyCard: {
    marginTop: 20,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 18,
    alignItems: "center"
  },
  emptyTitle: {
    marginTop: 8,
    color: "#0f172a",
    fontWeight: "800",
    fontSize: 17
  },
  emptySub: {
    marginTop: 4,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20
  },
  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#4338ca",
    alignItems: "center",
    justifyContent: "center"
  }
});

export default HomeScreen;

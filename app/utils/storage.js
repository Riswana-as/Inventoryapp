import AsyncStorage from "@react-native-async-storage/async-storage";

export const STORAGE_KEYS = {
  products: "@inventory_products",
  cart: "@inventory_cart",
  // Backwards-compatible aliases (some screens used uppercase keys).
  PRODUCTS: "@inventory_products",
  CART: "@inventory_cart"
};

export const getData = async (key, fallback = []) => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value != null ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Failed to read storage", error);
    return fallback;
  }
};

export const saveData = async (key, value) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("Failed to write storage", error);
    return false;
  }
};

export const clearData = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error("Failed to clear storage", error);
    return false;
  }
};

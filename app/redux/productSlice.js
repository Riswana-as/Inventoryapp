import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: []
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setProducts: (state, action) => {
      state.products = action.payload || [];
    },
    addProduct: (state, action) => {
      const product = action.payload;
      const duplicate = state.products.some(
        (p) => (p.barcode || "").trim() === (product.barcode || "").trim()
      );
      if (duplicate) return;
      state.products.push(product);
    },
    updateProduct: (state, action) => {
      // Supports payload shapes:
      // 1) { barcode, changes: { name?, price?, quantity? } }
      // 2) { barcode, name?, price?, quantity? }  (back-compat)
      const { barcode } = action.payload;
      const changes = action.payload.changes || action.payload;
      const product = state.products.find((p) => p.barcode === barcode);
      if (!product) return;
      if (changes.name !== undefined) product.name = changes.name;
      if (changes.price !== undefined) product.price = changes.price;
      if (changes.quantity !== undefined) product.quantity = changes.quantity;
    },
    deleteProduct: (state, action) => {
      state.products = state.products.filter((p) => p.barcode !== action.payload);
    },
    updateProductQuantity: (state, action) => {
      const { barcode, delta } = action.payload;
      const product = state.products.find((p) => p.barcode === barcode);
      if (!product) return;
      product.quantity = Math.max(0, product.quantity + delta);
    },
    applyPurchase: (state, action) => {
      // payload: [{ barcode, quantity }]
      action.payload.forEach((item) => {
        const product = state.products.find(
          (p) => p.barcode === item.barcode
        );
        if (product) {
          product.quantity = Math.max(0, product.quantity - item.quantity);
        }
      });
    },
    clearProducts: (state) => {
      state.products = [];
    }
  }
});

export const {
  setProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  updateProductQuantity,
  applyPurchase,
  clearProducts
} = productSlice.actions;

export default productSlice.reducer;

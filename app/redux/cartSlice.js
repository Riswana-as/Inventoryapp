import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: []
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload || [];
    },
    addToCart: (state, action) => {
      const item = action.payload; // {barcode, name, price, quantity}
      const existing = state.items.find((c) => c.barcode === item.barcode);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        state.items.push(item);
      }
    },
    updateCartQuantity: (state, action) => {
      const { barcode, quantity } = action.payload;
      const existing = state.items.find((c) => c.barcode === barcode);
      if (existing) {
        existing.quantity = Math.max(1, quantity);
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => item.barcode !== action.payload
      );
    },
    clearCart: (state) => {
      state.items = [];
    }
  }
});

export const {
  setCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart
} = cartSlice.actions;

export default cartSlice.reducer;

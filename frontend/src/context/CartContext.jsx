import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';

const CartContext = createContext();

const CART_KEY = 'kadoma_cart';

function cartReducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return action.payload || [];
    case 'ADD': {
      const existing = state.find((i) => i.id === action.payload.id);
      const maxQty = action.payload.stock_quantity;
      if (existing) {
        const newQty = Math.min(existing.quantity + 1, maxQty);
        if (newQty === existing.quantity) return state;
        return state.map((i) =>
          i.id === action.payload.id ? { ...i, quantity: newQty } : i
        );
      }
      if (maxQty < 1) return state;
      return [...state, { ...action.payload, quantity: 1 }];
    }
    case 'SET_QTY': {
      const { id, quantity } = action.payload;
      if (quantity < 1) return state.filter((i) => i.id !== id);
      return state.map((i) =>
        i.id === id ? { ...i, quantity: Math.min(quantity, i.stock_quantity) } : i
      );
    }
    case 'REMOVE':
      return state.filter((i) => i.id !== action.payload);
    case 'CLEAR':
      return [];
    case 'SYNC_STOCK':
      return state
        .map((item) => {
          const updated = action.payload.find((p) => p.id === item.id);
          if (!updated) return item;
          return {
            ...item,
            stock_quantity: updated.stock_quantity,
            price_rwf: updated.price_rwf,
            stock_status: updated.stock_status,
            quantity: Math.min(item.quantity, updated.stock_quantity),
          };
        })
        .filter((i) => i.stock_quantity > 0 && i.quantity > 0);
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) dispatch({ type: 'LOAD', payload: JSON.parse(saved) });
    } catch {
      localStorage.removeItem(CART_KEY);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    if (product.stock_quantity <= 0) return false;
    dispatch({ type: 'ADD', payload: product });
    return true;
  };

  const updateQuantity = (id, quantity) => {
    dispatch({ type: 'SET_QTY', payload: { id, quantity } });
  };

  const removeFromCart = (id) => dispatch({ type: 'REMOVE', payload: id });
  const clearCart = () => dispatch({ type: 'CLEAR' });
  const syncStock = useCallback((products) => {
    dispatch({ type: 'SYNC_STOCK', payload: products });
  }, []);

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price_rwf * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        syncStock,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

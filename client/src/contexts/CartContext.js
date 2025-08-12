import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  // Загрузка корзины из localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Ошибка загрузки корзины:', error);
        setCart([]);
      }
    }
  }, []);

  // Сохранение корзины в localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1, customOptions = null) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => 
        item.product._id === product._id && 
        JSON.stringify(item.customOptions) === JSON.stringify(customOptions)
      );

      if (existingItem) {
        // Обновляем количество существующего товара
        const updatedCart = prevCart.map(item =>
          item.product._id === product._id && 
          JSON.stringify(item.customOptions) === JSON.stringify(customOptions)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
        
        toast.success(`Количество товара "${product.name}" увеличено`);
        return updatedCart;
      } else {
        // Добавляем новый товар
        const newItem = {
          product,
          quantity,
          customOptions,
          price: product.price
        };
        
        toast.success(`"${product.name}" добавлен в корзину`);
        return [...prevCart, newItem];
      }
    });
  };

  const removeFromCart = (productId, customOptions = null) => {
    setCart(prevCart => {
      const updatedCart = prevCart.filter(item => 
        !(item.product._id === productId && 
          JSON.stringify(item.customOptions) === JSON.stringify(customOptions))
      );
      
      const removedItem = prevCart.find(item => 
        item.product._id === productId && 
        JSON.stringify(item.customOptions) === JSON.stringify(customOptions)
      );
      
      if (removedItem) {
        toast.success(`"${removedItem.product.name}" удалён из корзины`);
      }
      
      return updatedCart;
    });
  };

  const updateQuantity = (productId, quantity, customOptions = null) => {
    if (quantity <= 0) {
      removeFromCart(productId, customOptions);
      return;
    }

    setCart(prevCart => 
      prevCart.map(item =>
        item.product._id === productId && 
        JSON.stringify(item.customOptions) === JSON.stringify(customOptions)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    toast.success('Корзина очищена');
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const getCartItems = () => {
    return cart;
  };

  const isInCart = (productId, customOptions = null) => {
    return cart.some(item => 
      item.product._id === productId && 
      JSON.stringify(item.customOptions) === JSON.stringify(customOptions)
    );
  };

  const value = {
    cart,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    getCartItems,
    isInCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

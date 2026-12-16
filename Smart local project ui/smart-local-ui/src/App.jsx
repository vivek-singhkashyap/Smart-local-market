import React, { useState, useEffect } from "react";
import {
  ShoppingBag,
  Store,
  Package,
  MapPin,
  Plus,
  Trash2,
  Sparkles,
  Image as ImageIcon,
  LogIn,
  Scale,
  ArrowRight,
  Layers,
  Upload,
  X,
  Pencil,
  Eye,
} from "lucide-react";
import { api } from "./services/api";

const EMPTY_PRODUCT_FORM = {
  name: "",
  category: "",
  description: "",
  basePrice: "",
  baseUnit: "KG",
  baseQuantity: 1,
  stockAvailable: "",
  minOrderQuantity: 0.25,
  supportsCustomQuantity: true,
  imageUrl: "",
};

export default function App() {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    fullName: "",
    mobileNumber: "",
    email: "",
    password: "",
    role: "ROLE_CUSTOMER",
  });

  // Modals: Add Shop, Add/Edit Item, and Open Product Details
  const [showShopModal, setShowShopModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [openedProduct, setOpenedProduct] = useState(null);

  // Marketplace State
  const [marketType, setMarketType] = useState("RETAIL");
  const [shops, setShops] = useState([]);
  const [selectedShop, setSelectedShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [customQuantities, setCustomQuantities] = useState({});

  // Add Shop Form
  const [newShop, setNewShop] = useState({
    shopName: "",
    shopType: "RETAIL",
    address: "",
    latitude: 12.9716,
    longitude: 77.5946,
  });

  // Add / Edit Item Form (no default image)
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT_FORM);

  // Cart & Orders State
  const [cart, setCart] = useState([]);
  const [fulfillmentOption, setFulfillmentOption] = useState("SELF_PICKUP");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [orders, setOrders] = useState([]);

  const loadShops = async () => {
    try {
      const data = await api.getNearbyShops(marketType);
      setShops(data);
      if (data.length > 0) {
        setSelectedShop((prev) =>
          prev && data.some((s) => s.id === prev.id) ? prev : data[0]
        );
      } else {
        setSelectedShop(null);
        setProducts([]);
      }
    } catch (err) {
      console.error("Failed to fetch shops:", err);
    }
  };

  useEffect(() => {
    loadShops();
  }, [marketType]);

  useEffect(() => {
    if (!selectedShop) {
      setProducts([]);
      return;
    }
    api
      .getProductsByShop(selectedShop.id)
      .then(setProducts)
      .catch((err) => console.error("Failed to fetch products:", err));
  }, [selectedShop]);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    if (user.role === "ROLE_CUSTOMER") {
      api.getMyOrders().then(setOrders).catch(console.error);
    } else if (user.shopId) {
      api.getShopOrders(user.shopId).then(setOrders).catch(console.error);
    }
  }, [user]);

  const handleQuickLogin = async (presetRole, labelName) => {
    const emailByRole = {
      ROLE_CUSTOMER: "customer@smartmarket.com",
      ROLE_RETAILER: "retailer@smartmarket.com",
      ROLE_WHOLESALER: "wholesaler@smartmarket.com",
    };
    const email = emailByRole[presetRole];
    const password = "pass123";

    try {
      const data = await api.login(email, password);
      if (data.token) localStorage.setItem("token", data.token);
      setUser({
        id: data.userId || data.id,
        fullName: data.fullName || labelName,
        email: data.email || email,
        role: data.role || presetRole,
        shopId: data.shopId || null,
      });
    } catch {
      try {
        await api.register({
          fullName: labelName,
          mobileNumber: String(Math.floor(9000000000 + Math.random() * 999999999)),
          email,
          password,
          role: presetRole,
        });
        const data = await api.login(email, password);
        if (data.token) localStorage.setItem("token", data.token);
        setUser({
          id: data.userId || data.id,
          fullName: data.fullName || labelName,
          email: data.email || email,
          role: data.role || presetRole,
          shopId: data.shopId || null,
        });
      } catch (err) {
        alert("Quick login failed: " + err.message);
      }
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (authMode === "login") {
        const data = await api.login(authForm.email, authForm.password);
        if (data.token) localStorage.setItem("token", data.token);
        setUser({
          id: data.userId || data.id,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
          shopId: data.shopId,
        });
        setShowAuthModal(false);
      } else {
        await api.register(authForm);
        alert("Account created! Please sign in.");
        setAuthMode("login");
      }
    } catch (err) {
      alert("Auth failed: " + err.message);
    }
  };

  const handleCreateShop = async (e) => {
    e.preventDefault();
    try {
      const savedShop = await api.registerShop({
        shopName: newShop.shopName,
        shopType: newShop.shopType,
        address: newShop.address,
        latitude: parseFloat(newShop.latitude),
        longitude: parseFloat(newShop.longitude),
      });
      setUser((prev) => (prev ? { ...prev, shopId: savedShop.id } : prev));
      setMarketType(savedShop.shopType);
      setSelectedShop(savedShop);
      await loadShops();
      setNewShop({
        shopName: "",
        shopType: marketType,
        address: "",
        latitude: 12.9716,
        longitude: 77.5946,
      });
      setShowShopModal(false);
    } catch (err) {
      alert("Could not add shop: " + err.message);
    }
  };

  const handleImageFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewProduct((prev) => ({ ...prev, imageUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const openAddItemModal = () => {
    setEditingProductId(null);
    setNewProduct(EMPTY_PRODUCT_FORM);
    setShowItemModal(true);
  };

  const openEditItemModal = (product) => {
    setEditingProductId(product.id);
    setNewProduct({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      basePrice: product.basePrice ?? "",
      baseUnit: product.baseUnit || "KG",
      baseQuantity: product.baseQuantity ?? 1,
      stockAvailable: product.stockAvailable ?? "",
      minOrderQuantity: product.minOrderQuantity ?? 0.25,
      supportsCustomQuantity: Boolean(product.supportsCustomQuantity),
      imageUrl: product.imageUrl || "",
    });
    setShowItemModal(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    const payload = {
      name: newProduct.name,
      category: newProduct.category,
      description: newProduct.description,
      imageUrl: newProduct.imageUrl || null,
      basePrice: parseFloat(newProduct.basePrice),
      baseUnit: newProduct.baseUnit,
      baseQuantity: parseFloat(newProduct.baseQuantity),
      stockAvailable: parseFloat(newProduct.stockAvailable),
      minOrderQuantity: parseFloat(newProduct.minOrderQuantity),
      supportsCustomQuantity: newProduct.supportsCustomQuantity,
    };

    try {
      if (editingProductId) {
        const updated = await api.updateProduct(editingProductId, payload);
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProductId ? updated : p))
        );
        if (openedProduct?.id === editingProductId) {
          setOpenedProduct(updated);
        }
      } else {
        const saved = await api.addProduct(payload);
        setProducts((prev) => [saved, ...prev]);
      }
      setEditingProductId(null);
      setNewProduct(EMPTY_PRODUCT_FORM);
      setShowItemModal(false);
    } catch (err) {
      alert(
        (editingProductId ? "Could not update item: " : "Could not add item: ") +
          err.message
      );
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await api.deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((c) => c.product.id !== productId));
      if (openedProduct?.id === productId) {
        setOpenedProduct(null);
      }
    } catch (err) {
      alert("Could not delete item: " + err.message);
    }
  };

  const getCalculatedPrice = (product, qty) => {
    const ratio = qty / (product.baseQuantity || 1);
    return +(product.basePrice * ratio).toFixed(2);
  };

  const handleQuantityChange = (productId, val) => {
    const num = parseFloat(val);
    setCustomQuantities((prev) => ({
      ...prev,
      [productId]: isNaN(num) || num <= 0 ? "" : num,
    }));
  };

  const handleAddToCart = (product) => {
    const qty = customQuantities[product.id] || product.minOrderQuantity || 1;
    const price = getCalculatedPrice(product, qty);

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.quantity === qty
      );
      if (existing) {
        return prev.map((item) =>
          item === existing
            ? {
                ...item,
                totalPrice: +(item.totalPrice + price).toFixed(2),
                count: item.count + 1,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: qty,
          unit: product.baseUnit,
          totalPrice: price,
          count: 1,
        },
      ];
    });
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0 || !selectedShop) return;
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    try {
      const created = await api.checkout({
        shopId: selectedShop.id,
        fulfillmentType: fulfillmentOption,
        deliveryAddress:
          fulfillmentOption === "DELIVERY" ? deliveryAddress : "Self Pickup",
        items: cart.map((c) => ({
          productId: c.product.id,
          quantity: c.quantity,
          unit: c.unit,
        })),
      });
      setOrders((prev) => [created, ...prev]);
      setCart([]);
    } catch (err) {
      alert("Order failed: " + err.message);
    }
  };

  const handleAdvanceStatus = async (orderId, status) => {
    try {
      const updated = await api.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      alert("Status update failed: " + err.message);
    }
  };

  const subtotal = cart.reduce((acc, item) => acc + item.totalPrice, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-amber-50 to-teal-50 text-slate-800 font-sans">
      {/* Top Bar: Coral Crimson to Sunset Amber */}
      <header className="bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow">
              <ShoppingBag className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">
                Smart Local Marketplace
              </h1>
              <p className="text-xs text-rose-100">
                Buy the Quantity You Need, From the Shop You Trust
              </p>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowShopModal(true)}
              className="px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-extrabold text-xs md:text-sm shadow transition flex items-center gap-1.5"
            >
              <Store className="w-4 h-4" />
              + Add Shop
            </button>

            <button
              type="button"
              onClick={openAddItemModal}
              className="px-4 py-2 rounded-xl bg-white hover:bg-amber-50 text-rose-700 font-extrabold text-xs md:text-sm shadow transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              + Add Item
            </button>

            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-950/35 hover:bg-slate-950/50 text-white font-bold text-xs md:text-sm border border-white/25 transition flex items-center gap-1.5"
            >
              <LogIn className="w-4 h-4 text-amber-200" />
              {user
                ? `${user.fullName} (${user.role.replace("ROLE_", "")})`
                : "Login"}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Quick Test Accounts Strip */}
        <div className="bg-gradient-to-r from-amber-100 via-yellow-100 to-rose-100 border border-amber-300 rounded-2xl px-4 py-3 flex flex-wrap items-center gap-2.5 shadow-sm">
          <span className="text-xs font-extrabold text-slate-900 mr-1 flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-rose-600" />
            Quick Test Accounts:
          </span>
          <button
            type="button"
            onClick={() => handleQuickLogin("ROLE_CUSTOMER", "Vivek Customer")}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-slate-900 font-bold text-xs shadow-sm border border-amber-200 transition"
          >
            Login as Customer
          </button>
          <button
            type="button"
            onClick={() => handleQuickLogin("ROLE_RETAILER", "Ramesh Store Owner")}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-slate-900 font-bold text-xs shadow-sm border border-amber-200 transition"
          >
            Login as Retailer
          </button>
          <button
            type="button"
            onClick={() =>
              handleQuickLogin("ROLE_WHOLESALER", "Gupta Wholesale Traders")
            }
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-slate-900 font-bold text-xs shadow-sm border border-amber-200 transition"
          >
            Login as Wholesaler
          </button>
        </div>

        {/* Retail Marketplace / Wholesale Hub Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-4 border-b border-rose-200/80 pb-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMarketType("RETAIL")}
              className={`px-5 py-2.5 rounded-xl text-sm font-extrabold transition flex items-center gap-2 ${
                marketType === "RETAIL"
                  ? "bg-gradient-to-r from-rose-600 to-amber-500 text-white shadow-md"
                  : "bg-white text-slate-600 hover:text-rose-600 border border-rose-100"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Retail Marketplace
            </button>
            <button
              type="button"
              onClick={() => setMarketType("WHOLESALE")}
              className={`px-5 py-2.5 rounded-xl text-sm font-extrabold transition flex items-center gap-2 ${
                marketType === "WHOLESALE"
                  ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-md"
                  : "bg-white text-slate-600 hover:text-teal-700 border border-teal-100"
              }`}
            >
              <Layers className="w-4 h-4" />
              Wholesale Hub
            </button>
          </div>
        </div>

        {/* 3-Column Workflow */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Column 1: Available Shops */}
          <section className="lg:col-span-3 bg-white/95 rounded-3xl p-5 shadow-md border border-rose-100 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">
                  1. Available Shops
                </h2>
                <button
                  type="button"
                  onClick={() => setShowShopModal(true)}
                  className="text-xs font-extrabold text-rose-600 hover:underline"
                >
                  + Add Shop
                </button>
              </div>

              {shops.length === 0 ? (
                <div className="p-5 rounded-2xl bg-rose-50/70 border border-dashed border-rose-200 text-center space-y-2">
                  <MapPin className="w-6 h-6 mx-auto text-rose-500" />
                  <p className="text-xs text-slate-600 font-medium">
                    No shops added yet. Click <strong>+ Add Shop</strong> to
                    register a {marketType.toLowerCase()} shop.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {shops.map((shop) => {
                    const isSelected = selectedShop?.id === shop.id;
                    return (
                      <div
                        key={shop.id}
                        onClick={() => setSelectedShop(shop)}
                        className={`cursor-pointer p-3.5 rounded-2xl border-2 transition ${
                          isSelected
                            ? "border-rose-500 bg-rose-50/70 shadow-sm"
                            : "border-slate-100 bg-white hover:border-rose-200"
                        }`}
                      >
                        <h3 className="font-extrabold text-sm text-slate-900">
                          {shop.shopName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {shop.address}
                        </p>
                        {shop.distanceKm !== undefined && (
                          <span className="inline-block mt-2 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-teal-100 text-teal-800">
                            {shop.distanceKm} km away
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowShopModal(true)}
              className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold text-xs transition"
            >
              + Register New Shop
            </button>
          </section>

          {/* Column 2: Products & Custom Quantities (with Open, Update & Delete) */}
          <section className="lg:col-span-6 bg-white/95 rounded-3xl p-5 shadow-md border border-amber-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                2. Products & Custom Quantities
              </h2>
              <button
                type="button"
                onClick={openAddItemModal}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-bold text-xs shadow hover:opacity-95 transition flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            {!selectedShop ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                Select or add a shop on the left to view and add products.
              </div>
            ) : products.length === 0 ? (
              <div className="py-12 px-4 rounded-2xl bg-amber-50/70 border border-dashed border-amber-300 text-center space-y-2">
                <Package className="w-9 h-9 mx-auto text-amber-500" />
                <p className="text-sm font-bold text-slate-700">
                  No items in {selectedShop.shopName} yet
                </p>
                <p className="text-xs text-slate-500">
                  Click <strong>+ Add Item</strong> above to upload an image and
                  list a product.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {products.map((product) => {
                  const qty =
                    customQuantities[product.id] !== undefined
                      ? customQuantities[product.id]
                      : product.minOrderQuantity || 1;
                  const price = getCalculatedPrice(product, qty || 0);
                  const shopLabel =
                    product.shop?.shopName || selectedShop.shopName;

                  return (
                    <div
                      key={product.id}
                      className="rounded-2xl border border-amber-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div>
                        {/* Image Box (No default image) */}
                        <div className="h-36 bg-slate-100 flex items-center justify-center relative overflow-hidden">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="text-center text-slate-400">
                              <ImageIcon className="w-7 h-7 mx-auto mb-1 opacity-50" />
                              <span className="text-[11px] font-semibold">
                                No Image
                              </span>
                            </div>
                          )}

                          {/* Shop Name Badge */}
                          <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-900/85 text-white">
                            {shopLabel}
                          </span>
                        </div>

                        <div className="p-3.5 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-extrabold text-sm text-slate-900">
                              {product.name}
                            </h3>
                            <span className="text-xs font-extrabold text-teal-700 whitespace-nowrap">
                              ₹{product.basePrice}/{product.baseUnit}
                            </span>
                          </div>

                          {product.supportsCustomQuantity && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {[0.25, 0.5, 0.75, 1].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() =>
                                    handleQuantityChange(product.id, preset)
                                  }
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                    qty === preset
                                      ? "bg-rose-600 text-white"
                                      : "bg-amber-100 text-amber-950 hover:bg-amber-200"
                                  }`}
                                >
                                  {preset} {product.baseUnit}
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-1 gap-2">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                step="0.05"
                                min={product.minOrderQuantity}
                                disabled={!product.supportsCustomQuantity}
                                value={qty}
                                onChange={(e) =>
                                  handleQuantityChange(product.id, e.target.value)
                                }
                                className="w-20 px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold"
                              />
                              <span className="text-[11px] font-bold text-slate-500">
                                {product.baseUnit}
                              </span>
                            </div>
                            <span className="text-sm font-extrabold text-rose-600">
                              ₹{price}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {/* Open, Update & Delete Buttons */}
                        <div className="grid grid-cols-3 gap-1.5 px-3">
                          <button
                            type="button"
                            onClick={() => setOpenedProduct(product)}
                            className="py-1.5 rounded-lg bg-teal-100 hover:bg-teal-200 text-teal-950 font-bold text-[11px] transition flex items-center justify-center gap-1"
                          >
                            <Eye className="w-3 h-3" /> Open
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditItemModal(product)}
                            className="py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-[11px] transition flex items-center justify-center gap-1"
                          >
                            <Pencil className="w-3 h-3" /> Update
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            className="py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-[11px] transition flex items-center justify-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          className="w-full py-2.5 bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 text-white font-bold text-xs hover:opacity-95 transition flex items-center justify-center gap-1"
                        >
                          <Scale className="w-3.5 h-3.5" /> Add to Cart • ₹{price}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Column 3: Cart & Order */}
          <section className="lg:col-span-3 bg-white/95 rounded-3xl p-5 shadow-md border border-teal-200 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">
                3. Cart & Order
              </h2>

              {cart.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 border-b border-slate-100">
                  Cart is empty.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-52 overflow-y-auto border-b border-slate-100 pb-3">
                  {cart.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs bg-teal-50/80 p-2.5 rounded-xl border border-teal-100"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {item.product.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.quantity} {item.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-rose-600">
                          ₹{item.totalPrice}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-sm font-extrabold text-slate-900">
                <span>Subtotal:</span>
                <span className="text-teal-700">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">
                  Fulfillment Option:
                </label>
                <select
                  value={fulfillmentOption}
                  onChange={(e) => setFulfillmentOption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                >
                  <option value="SELF_PICKUP">Self-Pickup (Free)</option>
                  <option value="DELIVERY">Home Delivery</option>
                </select>
              </div>

              {fulfillmentOption === "DELIVERY" && (
                <input
                  type="text"
                  placeholder="Enter delivery address..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              )}
            </div>

            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:opacity-95 text-white font-extrabold text-sm shadow-md transition flex items-center justify-center gap-1.5"
            >
              Place Order <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        </div>

        {/* Bottom Section: My Orders & Tracking */}
        <section className="bg-white/95 rounded-3xl p-6 shadow-md border border-rose-100 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            My Orders & Tracking
          </h2>

          {!user ? (
            <p className="text-sm text-slate-500">
              Log in as a customer or shopkeeper to view and track orders.
            </p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-xs font-extrabold text-rose-700">
                      Order #{order.id} • {order.fulfillmentType}
                    </span>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      Total: ₹{order.finalAmount} • Status:{" "}
                      <span className="text-teal-700">{order.status}</span>
                    </p>
                  </div>

                  {user.role !== "ROLE_CUSTOMER" && (
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "ORDER_ACCEPTED",
                        "ORDER_BEING_PREPARED",
                        "ORDER_PACKED",
                        "COMPLETED",
                      ].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleAdvanceStatus(order.id, st)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            order.status === st
                              ? "bg-teal-600 text-white"
                              : "bg-white text-slate-700 border border-slate-200 hover:bg-amber-50"
                          }`}
                        >
                          {st.replaceAll("_", " ")}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Modal: Open Product Detail View */}
      {openedProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="h-48 bg-slate-100 flex items-center justify-center relative">
              {openedProduct.imageUrl ? (
                <img
                  src={openedProduct.imageUrl}
                  alt={openedProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center text-slate-400">
                  <ImageIcon className="w-9 h-9 mx-auto mb-1 opacity-50" />
                  <span className="text-xs font-semibold">No Image</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setOpenedProduct(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 text-slate-800 shadow"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                  {openedProduct.shop?.shopName ||
                    selectedShop?.shopName ||
                    "Shop"}
                </span>
                <span className="text-sm font-extrabold text-teal-700">
                  ₹{openedProduct.basePrice} / {openedProduct.baseQuantity}{" "}
                  {openedProduct.baseUnit}
                </span>
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">
                {openedProduct.name}
              </h3>
              {openedProduct.category && (
                <p className="text-xs font-bold text-amber-700">
                  Category: {openedProduct.category}
                </p>
              )}
              <p className="text-sm text-slate-600">
                {openedProduct.description || "No description provided."}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-bold text-slate-700 bg-slate-50 p-3 rounded-2xl">
                <div>
                  Stock: {openedProduct.stockAvailable} {openedProduct.baseUnit}
                </div>
                <div>
                  Min Qty: {openedProduct.minOrderQuantity}{" "}
                  {openedProduct.baseUnit}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = openedProduct;
                    setOpenedProduct(null);
                    openEditItemModal(target);
                  }}
                  className="py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs"
                >
                  Update Item
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(openedProduct.id)}
                  className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs"
                >
                  Delete Item
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: + Add Shop */}
      {showShopModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                Register a Shop
              </h3>
              <button
                type="button"
                onClick={() => setShowShopModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateShop} className="space-y-3">
              <input
                required
                type="text"
                placeholder="Shop Name"
                value={newShop.shopName}
                onChange={(e) =>
                  setNewShop({ ...newShop, shopName: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <select
                value={newShop.shopType}
                onChange={(e) =>
                  setNewShop({ ...newShop, shopType: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="RETAIL">RETAIL</option>
                <option value="WHOLESALE">WHOLESALE</option>
              </select>
              <input
                required
                type="text"
                placeholder="Shop Address"
                value={newShop.address}
                onChange={(e) =>
                  setNewShop({ ...newShop, address: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="any"
                  placeholder="Latitude"
                  value={newShop.latitude}
                  onChange={(e) =>
                    setNewShop({ ...newShop, latitude: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  step="any"
                  placeholder="Longitude"
                  value={newShop.longitude}
                  onChange={(e) =>
                    setNewShop({ ...newShop, longitude: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-extrabold text-sm shadow"
              >
                Save Shop
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: + Add / Update Item */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingProductId ? "Update Item" : "Add New Item & Image"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowItemModal(false);
                  setEditingProductId(null);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-3">
              <div className="border-2 border-dashed border-rose-200 rounded-2xl p-4 text-center bg-rose-50/40 space-y-2.5">
                {newProduct.imageUrl ? (
                  <div>
                    <img
                      src={newProduct.imageUrl}
                      alt="Item Preview"
                      className="w-full h-36 object-cover rounded-xl mx-auto"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setNewProduct({ ...newProduct, imageUrl: "" })
                      }
                      className="mt-1.5 text-xs font-bold text-rose-600 hover:underline"
                    >
                      Clear Image
                    </button>
                  </div>
                ) : (
                  <div className="text-rose-500 py-2">
                    <Upload className="w-7 h-7 mx-auto mb-1" />
                    <p className="text-xs font-bold">
                      Upload an image file or paste an image URL
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="cursor-pointer px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition">
                    Upload File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Paste image URL (optional)..."
                    value={newProduct.imageUrl}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, imageUrl: e.target.value })
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-rose-200 text-xs bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="text"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, category: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="Base Price (₹)"
                  value={newProduct.basePrice}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, basePrice: e.target.value })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  required
                  type="number"
                  step="0.01"
                  placeholder="Base Qty"
                  value={newProduct.baseQuantity}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      baseQuantity: e.target.value,
                    })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={newProduct.baseUnit}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, baseUnit: e.target.value })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="KG">KG</option>
                  <option value="GRAM">GRAM</option>
                  <option value="LITRE">LITRE</option>
                  <option value="ML">ML</option>
                  <option value="PIECE">PIECE</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="number"
                  step="0.05"
                  placeholder="Min Order Qty"
                  value={newProduct.minOrderQuantity}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      minOrderQuantity: e.target.value,
                    })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  required
                  type="number"
                  step="0.1"
                  placeholder="Stock Available"
                  value={newProduct.stockAvailable}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      stockAvailable: e.target.value,
                    })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <textarea
                rows={2}
                placeholder="Description..."
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={newProduct.supportsCustomQuantity}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      supportsCustomQuantity: e.target.checked,
                    })
                  }
                />
                Support custom quantity selection
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-extrabold text-sm shadow"
              >
                {editingProductId ? "Save Changes" : "Save Item"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Login / Register */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">
                {authMode === "login" ? "Login" : "Register"}
              </h3>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === "login" ? "bg-white shadow" : "text-slate-500"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("register")}
                className={`py-2 rounded-lg text-xs font-bold ${
                  authMode === "register" ? "bg-white shadow" : "text-slate-500"
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authMode === "register" && (
                <>
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    value={authForm.fullName}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, fullName: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border text-sm"
                  />
                  <input
                    required
                    type="tel"
                    placeholder="Mobile Number"
                    value={authForm.mobileNumber}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, mobileNumber: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border text-sm"
                  />
                  <select
                    value={authForm.role}
                    onChange={(e) =>
                      setAuthForm({ ...authForm, role: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border text-sm bg-white"
                  >
                    <option value="ROLE_CUSTOMER">ROLE_CUSTOMER</option>
                    <option value="ROLE_RETAILER">ROLE_RETAILER</option>
                    <option value="ROLE_WHOLESALER">ROLE_WHOLESALER</option>
                  </select>
                </>
              )}
              <input
                required
                type="email"
                placeholder="Email"
                value={authForm.email}
                onChange={(e) =>
                  setAuthForm({ ...authForm, email: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border text-sm"
              />
              <input
                required
                type="password"
                placeholder="Password"
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-extrabold text-sm"
              >
                {authMode === "login" ? "Sign In" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
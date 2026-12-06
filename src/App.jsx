import "./App.css";
import { flushSync } from "react-dom";
import Header from "./components/Header/Header";
import MenuFilters from "./components/MenuFilters/MenuFilters";
import Panel from "./components/Panel/Panel";
import OrderHistory from "./components/OrderHistory/OrderHistory";
import CheckoutForm from "./components/CheckoutForm/CheckoutForm";
import OrderSummary from "./components/OrderSummary/OrderSummary";
import SuccessMessage from "./components/SuccessMessage/SuccessMessage";
import OnlineBanner from "./components/OnlineBanner/OnlineBanner";
import Cart from "./components/Cart/Cart";
import ReviewsPanel from "./components/ReviewsPanel/ReviewsPanel";
import { fetchMenu } from "./api";
import MenuList from "./components/MenuList/MenuList";
import { useState, useRef, useEffect } from "react";

export default function App() {
  const categories = ["All", "Coffee", "Tea", "Bakery"];

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState("default");

  const [menu, setMenu] = useState([]);
  const [menuStatus, setMenuStatus] = useState("loading");
  const [retryCount, setRetryCount] = useState(0);

  const [reviewItemId, setReviewItemId] = useState(null);

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
    }

    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const placeTimeoutRef = useRef(null);
  const debounceRef = useRef(null);
  const nextOrderIdRef = useRef(1);
  const searchInputRef = useRef(null);

  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const streetInputRef = useRef(null);
  const cityInputRef = useRef(null);

  const cartLineRefs = useRef(new Map());

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    note: "",
    address: {
      street: "",
      city: "",
    },
  });

  const [coupon, setCoupon] = useState("");
  const [status, setStatus] = useState("idle");
  const [orders, setOrders] = useState([]);
  const [lastOrder, setLastOrder] = useState(null);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    return () => {
      clearTimeout(placeTimeoutRef.current);
      clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadMenu() {
      setMenuStatus("loading");

      try {
        const data = await fetchMenu();

        if (!ignore) {
          setMenu(data);
          setMenuStatus("ready");
        }
      } catch (error) {
        if (!ignore) {
          setMenuStatus("error");
        }
      }
    }

    loadMenu();

    return () => {
      ignore = true;
    };
  }, [retryCount]);

  const filteredItems = menu.filter((item) => {
    const matchCategory = category === "All" || item.category === category;

    const matchSearch = item.name
      .toLowerCase()
      .includes(debouncedSearch.trim().toLowerCase());

    return matchCategory && matchSearch;
  });

  const sortedItems = [...filteredItems];

  if (sort === "low") {
    sortedItems.sort((a, b) => a.price - b.price);
  } else if (sort === "high") {
    sortedItems.sort((a, b) => b.price - a.price);
  }

  const cartCount = cart.reduce(
    (total, product) => total + product.quantity,
    0,
  );
  useEffect(() => {
    document.title =
      cartCount > 0 ? `(${cartCount}) Bean & Leaf` : "Bean & Leaf";
  }, [cartCount]);
  const subtotal = cart.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0,
  );

  const validCoupon = coupon.trim().toUpperCase() === "REACT10";

  const discount = validCoupon ? subtotal * 0.1 : 0;

  const total = subtotal - discount;

  useEffect(() => {
    function handleKeyDown(e) {
      const tag = document.activeElement?.tagName;

      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleRetryMenu() {
    setRetryCount((prevCount) => prevCount + 1);
  }

  function handleSearchChange(value) {
    setSearch(value);

    clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      debounceRef.current = null;
    }, 300);
  }

  function handleAddToCart(item) {
    flushSync(() => {
      setCart((prevCart) => {
        const exists = prevCart.some((product) => product.id === item.id);

        if (exists) {
          const updateCart = prevCart.map((product) => {
            if (product.id === item.id) {
              return {
                ...product,
                quantity: product.quantity + 1,
              };
            } else {
              return product;
            }
          });

          return updateCart;
        } else {
          return [...prevCart, { ...item, quantity: 1 }];
        }
      });
    });

    const node = cartLineRefs.current.get(item.id);

    if (node) {
      node.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }

  function handleQuickAdd(item) {
    handleAddToCart(item);
    handleAddToCart(item);
  }

  function handleIncrease(id) {
    setCart((prevCart) => {
      const updateQuantity = prevCart.map((product) =>
        product.id === id
          ? { ...product, quantity: product.quantity + 1 }
          : product,
      );
      return updateQuantity;
    });
  }

  function handleDecrease(id) {
    setCart((prevCart) => {
      const updateQuantity = prevCart.map((product) =>
        product.id === id
          ? { ...product, quantity: product.quantity - 1 }
          : product,
      );

      const remainingCart = updateQuantity.filter(
        (product) => product.quantity > 0,
      );

      return remainingCart;
    });
  }

  function handleClear() {
    setCart([]);
  }

  function handleCustomerChange(field, value) {
    setCustomer((prevCustomer) => ({
      ...prevCustomer,
      [field]: value,
    }));
  }

  function handleAddressChange(field, value) {
    setCustomer((prevCustomer) => ({
      ...prevCustomer,
      address: {
        ...prevCustomer.address,
        [field]: value,
      },
    }));
  }

  const errors = {};

  if (!customer.name.trim()) {
    errors.name = "Name is required";
  }

  if (!/^\d{9,11}$/.test(customer.phone.trim())) {
    errors.phone = "Phone must be 9-11 digits";
  }

  if (!customer.address.street.trim()) {
    errors.street = "Street is required";
  }

  if (!customer.address.city.trim()) {
    errors.city = "City is required";
  }

  function handleSubmit(e) {
    e.preventDefault();
    setShowErrors(true);

    if (status !== "idle" || cart.length === 0 || !isOnline) {
      return;
    }

    if (Object.keys(errors).length > 0) {
      handleFocusError();
      return;
    }

    const newOrder = {
      id: nextOrderIdRef.current,
      customer: {
        ...customer,
        address: { ...customer.address },
      },
      items: cart.map((item) => ({ ...item })),
      total: total,
      time: new Date().toLocaleTimeString(),
    };

    setStatus("sending");

    placeTimeoutRef.current = setTimeout(() => {
      setOrders((prevOrders) => [newOrder, ...prevOrders]);
      setLastOrder(newOrder);
      setCart([]);
      setStatus("done");
      nextOrderIdRef.current += 1;
      placeTimeoutRef.current = null;
    }, 2000);
  }

  function handleFocusError() {
    if (errors.name) {
      nameInputRef.current.focus();
    } else if (errors.phone) {
      phoneInputRef.current.focus();
    } else if (errors.street) {
      streetInputRef.current.focus();
    } else if (errors.city) {
      cityInputRef.current.focus();
    }
  }
  function handleCancelOrder() {
    clearTimeout(placeTimeoutRef.current);
    placeTimeoutRef.current = null;
    setStatus("idle");
  }

  function handleNewOrder() {
    setCustomer({
      name: "",
      phone: "",
      note: "",
      address: {
        street: "",
        city: "",
      },
    });

    setCoupon("");
    setLastOrder(null);
    setShowErrors(false);
    setStatus("idle");
  }

  return (
    <div>
      <OnlineBanner isOnline={isOnline} />
      <Header cartCount={cartCount} />

      <MenuFilters
        categories={categories}
        activeCategory={category}
        search={search}
        sort={sort}
        searchInputRef={searchInputRef}
        onCategoryChange={setCategory}
        onSearchChange={handleSearchChange}
        onSortChange={setSort}
      />

      <div className="main-layout">
        <div>
          {menuStatus === "loading" ? (
            <div className="menu-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="menu-skeleton" key={index}>
                  <div className="skeleton-image"></div>
                  <div className="skeleton-line"></div>
                  <div className="skeleton-line short"></div>
                </div>
              ))}
            </div>
          ) : menuStatus === "error" ? (
            <div className="menu-error">
              <p>Could not load the menu. Please try again.</p>
              <button onClick={handleRetryMenu}>Retry</button>
            </div>
          ) : sortedItems.length === 0 ? (
            <p>No drinks match your search</p>
          ) : (
            <MenuList
              items={sortedItems}
              onAddToCart={handleAddToCart}
              onQuickAdd={handleQuickAdd}
              onOpenReviews={setReviewItemId}
            />
          )}
        </div>

        <div className="right-panel">
          <Panel title="Your Cart">
            <Cart
              cart={cart}
              onIncrease={handleIncrease}
              onDecrease={handleDecrease}
              onClear={handleClear}
              cartLineRefs={cartLineRefs}
            />
            <OrderSummary
              subtotal={subtotal}
              discount={discount}
              total={total}
            />
          </Panel>

          <Panel title="Checkout">
            {status === "idle" && (
              <CheckoutForm
                customer={customer}
                coupon={coupon}
                status={status}
                errors={showErrors ? errors : {}}
                canSubmit={cart.length > 0 && isOnline}
                onCustomerChange={handleCustomerChange}
                onAddressChange={handleAddressChange}
                onCouponChange={setCoupon}
                onSubmit={handleSubmit}
                validCoupon={validCoupon}
                nameInputRef={nameInputRef}
                phoneInputRef={phoneInputRef}
                streetInputRef={streetInputRef}
                cityInputRef={cityInputRef}
              />
            )}

            {status === "sending" && (
              <div className="sending-order">
                <p>⏳</p>
                <h3>Placing your order...</h3>
                <button className="cancel-order" onClick={handleCancelOrder}>
                  Cancel Order
                </button>
              </div>
            )}

            {status === "done" && lastOrder && (
              <SuccessMessage order={lastOrder} onNewOrder={handleNewOrder} />
            )}
          </Panel>

          <Panel title="Order History">
            <OrderHistory orders={orders} />
          </Panel>
        </div>
      </div>
      {reviewItemId !== null && (
        <ReviewsPanel
          itemId={reviewItemId}
          onClose={() => setReviewItemId(null)}
        />
      )}
    </div>
  );
}

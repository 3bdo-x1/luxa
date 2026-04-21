import { useState, useEffect, useRef, useCallback } from "react";

// ─── STORAGE HELPERS ────────────────────────────────────────────────────────
const STORAGE_KEY = "luxa-products";
const CART_KEY = "luxa-cart";
const SESSION_KEY = "luxa-admin-session";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "Obsidian Tee", sub: "Heavyweight 300gsm", price: 280, tag: "Oversized Tee", badge: "New", color: "#1a1a22", category: "tees", stock: 12, sizes: ["XS","S","M","L","XL","XXL"], description: "Premium heavyweight cotton, oversized silhouette. Garment-dyed in midnight black with LUXA chest embroidery." },
  { id: 2, name: "Noir Hoodie", sub: "Gold Chain Detail", price: 540, tag: "Drop 01", badge: "Limited", color: "#16161e", category: "hoodies", stock: 5, sizes: ["S","M","L","XL"], description: "Heavyweight fleece hoodie with tonal LUXA embossing and signature gold drawstring hardware." },
  { id: 3, name: "Phantom Coach", sub: "Satin Shell / Quilted", price: 920, tag: "Outerwear", badge: "", color: "#121218", category: "outerwear", stock: 8, sizes: ["S","M","L","XL","XXL"], description: "Satin shell coach jacket with quilted lining, LUXA woven badge, and snap button placket." },
  { id: 4, name: "Shadow Cargo", sub: "Relaxed Fit", price: 420, tag: "Bottoms", badge: "", color: "#14141c", category: "bottoms", stock: 15, sizes: ["28","30","32","34","36"], description: "Six-pocket cargo pants in brushed twill. Relaxed taper, hidden zip closure, embossed hardware." },
  { id: 5, name: "Gold Thread Set", sub: "Limited Edition", price: 780, tag: "Drop 02", badge: "Limited", color: "#18181e", category: "sets", stock: 3, sizes: ["S","M","L","XL"], description: "Matching hoodie and jogger set with gold thread embroidery throughout. Strictly limited to 50 units globally." },
  { id: 6, name: "Void Tee", sub: "Relaxed 260gsm", price: 220, tag: "Essentials", badge: "", color: "#0f0f16", category: "tees", stock: 20, sizes: ["XS","S","M","L","XL","XXL"], description: "Everyday essential in a cleaner cut. Subtle LUXA tonal print at the back neck." },
];

function loadProducts() {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : DEFAULT_PRODUCTS; } catch { return DEFAULT_PRODUCTS; }
}
function saveProducts(p) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch {} }
function loadCart() { try { const s = localStorage.getItem(CART_KEY); return s ? JSON.parse(s) : []; } catch { return []; } }
function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch {} }
function checkSession() { try { return localStorage.getItem(SESSION_KEY) === "true"; } catch { return false; } }
function setSession(v) { try { v ? localStorage.setItem(SESSION_KEY, "true") : localStorage.removeItem(SESSION_KEY); } catch {} }

// ─── GARMENT SVG ─────────────────────────────────────────────────────────────
const GarmentIcon = ({ type = "tee", color = "#1a1a22", size = 120, gold = false }) => {
  const g = gold ? "url(#goldGrad)" : color;
  const s = size;
  if (type === "hoodie") return (
    <svg width={s} height={s*1.2} viewBox="0 0 100 120">
      <defs><linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#8a6c2a"/><stop offset="50%" stopColor="#c9a84c"/><stop offset="100%" stopColor="#e8c97a"/></linearGradient></defs>
      <path d="M15 8 L30 2 Q50 6 70 2 L85 8 L98 28 L82 34 L82 115 L18 115 L18 34 L2 28 Z" fill={g} opacity="0.9"/>
      <ellipse cx="50" cy="5" rx="12" ry="5" fill="none" stroke="#c9a84c" strokeWidth="0.8" opacity="0.5"/>
      <line x1="50" y1="35" x2="50" y2="100" stroke="#c9a84c" strokeWidth="0.4" opacity="0.3"/>
      <text x="50" y="75" textAnchor="middle" fill="#c9a84c" fontSize="8" fontFamily="'Bebas Neue'" letterSpacing="2" opacity="0.7">LUXA</text>
    </svg>
  );
  if (type === "jacket") return (
    <svg width={s} height={s*1.2} viewBox="0 0 100 120">
      <defs><linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#8a6c2a"/><stop offset="50%" stopColor="#c9a84c"/><stop offset="100%" stopColor="#e8c97a"/></linearGradient></defs>
      <path d="M8 0 L92 0 L100 12 L100 120 L0 120 L0 12 Z" fill={g} opacity="0.9"/>
      <line x1="50" y1="0" x2="50" y2="120" stroke="#c9a84c" strokeWidth="0.5" opacity="0.4"/>
      <rect x="20" y="20" width="22" height="16" rx="1" fill="none" stroke="#c9a84c" strokeWidth="0.6" opacity="0.4"/>
      <text x="50" y="80" textAnchor="middle" fill="#c9a84c" fontSize="8" fontFamily="'Bebas Neue'" letterSpacing="2" opacity="0.7">LUXA</text>
    </svg>
  );
  if (type === "cargo") return (
    <svg width={s} height={s*1.3} viewBox="0 0 100 130">
      <defs><linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#8a6c2a"/><stop offset="50%" stopColor="#c9a84c"/><stop offset="100%" stopColor="#e8c97a"/></linearGradient></defs>
      <path d="M15 0 L85 0 L95 20 L90 130 L55 130 L50 80 L45 130 L10 130 L5 20 Z" fill={g} opacity="0.9"/>
      <rect x="20" y="35" width="18" height="24" rx="1" fill="none" stroke="#c9a84c" strokeWidth="0.7" opacity="0.4"/>
      <rect x="62" y="35" width="18" height="24" rx="1" fill="none" stroke="#c9a84c" strokeWidth="0.7" opacity="0.4"/>
    </svg>
  );
  // default tee
  return (
    <svg width={s} height={s*1.1} viewBox="0 0 100 110">
      <defs><linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#8a6c2a"/><stop offset="50%" stopColor="#c9a84c"/><stop offset="100%" stopColor="#e8c97a"/></linearGradient></defs>
      <path d="M20 0 L80 0 L100 18 L85 18 L85 110 L15 110 L15 18 L0 18 Z" fill={g} opacity="0.9"/>
      <text x="50" y="68" textAnchor="middle" fill="#c9a84c" fontSize="8" fontFamily="'Bebas Neue'" letterSpacing="2" opacity="0.6">LUXA</text>
    </svg>
  );
};

const getGarmentType = (cat) => {
  if (cat === "hoodies" || cat === "sets") return "hoodie";
  if (cat === "outerwear") return "jacket";
  if (cat === "bottoms") return "cargo";
  return "tee";
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function LuxaApp() {
  const [products, setProducts] = useState(loadProducts);
  const [cart, setCart] = useState(loadCart);
  const [page, setPage] = useState("home");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(checkSession);
  const [toast, setToast] = useState(null);
  const [filterCat, setFilterCat] = useState("all");
  const [searchQ, setSearchQ] = useState("");
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [cursorHover, setCursorHover] = useState(false);
  const cursorRef = useRef({ x: -100, y: -100 });
  const ringRef = useRef(null);
  const [countdown, setCountdown] = useState({ d:"04", h:"18", m:"32", s:"00" });
  const countdownTarget = useRef(Date.now() + (4*86400+18*3600+32*60)*1000);

  // Persist
  useEffect(() => { saveProducts(products); }, [products]);
  useEffect(() => { saveCart(cart); }, [cart]);

  // Cursor
  useEffect(() => {
    const move = (e) => { cursorRef.current = { x: e.clientX, y: e.clientY }; setCursorPos({ x: e.clientX, y: e.clientY }); };
    window.addEventListener("mousemove", move);
    let raf;
    const lerp = (a, b, t) => a + (b - a) * t;
    let rx = -100, ry = -100;
    const tick = () => {
      rx = lerp(rx, cursorRef.current.x, 0.12);
      ry = lerp(ry, cursorRef.current.y, 0.12);
      if (ringRef.current) { ringRef.current.style.left = rx + "px"; ringRef.current.style.top = ry + "px"; }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, []);

  // Countdown
  useEffect(() => {
    const t = setInterval(() => {
      const diff = Math.max(0, countdownTarget.current - Date.now());
      const d = Math.floor(diff/86400000), h = Math.floor((diff%86400000)/3600000),
            m = Math.floor((diff%3600000)/60000), s = Math.floor((diff%60000)/1000);
      setCountdown({ d:String(d).padStart(2,"0"), h:String(h).padStart(2,"0"), m:String(m).padStart(2,"0"), s:String(s).padStart(2,"0") });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const showToast = (msg, type = "gold") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const addToCart = (product, size) => {
    if (!size) { showToast("Select a size first", "red"); return; }
    setCart(prev => {
      const ex = prev.find(i => i.id === product.id && i.size === size);
      return ex ? prev.map(i => i.id === product.id && i.size === size ? { ...i, qty: i.qty + 1 } : i)
                : [...prev, { ...product, size, qty: 1 }];
    });
    showToast(`${product.name} added to cart`);
  };

  const removeFromCart = (id, size) => setCart(prev => prev.filter(i => !(i.id === id && i.size === size)));
  const updateQty = (id, size, delta) => setCart(prev => prev.map(i => i.id === id && i.size === size ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const navigate = (p, product = null) => {
    setSelectedProduct(product);
    setPage(p);
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filteredProducts = products.filter(p =>
    (filterCat === "all" || p.category === filterCat) &&
    (p.name.toLowerCase().includes(searchQ.toLowerCase()) || p.tag.toLowerCase().includes(searchQ.toLowerCase()))
  );

  return (
    <div style={S.app} onMouseMove={() => {}}>
      {/* Cursor */}
      <div style={{ ...S.cursor, left: cursorPos.x, top: cursorPos.y, transform: `translate(-50%,-50%) scale(${cursorHover ? 2.5 : 1})` }} />
      <div ref={ringRef} style={{ ...S.cursorRing, transform: `translate(-50%,-50%) scale(${cursorHover ? 1.4 : 1})`, borderColor: cursorHover ? "rgba(201,168,76,0.9)" : "rgba(201,168,76,0.4)" }} />

      {/* Toast */}
      {toast && (
        <div style={{ ...S.toast, borderColor: toast.type === "red" ? "#e05555" : "var(--gold)", color: toast.type === "red" ? "#e05555" : "#c9a84c", opacity: 1, transform: "translateY(0)" }}>
          {toast.type !== "red" && <span style={{ marginRight: 8, opacity: 0.5 }}>✦</span>}
          {toast.msg}
        </div>
      )}

      {/* Nav */}
      <Nav page={page} navigate={navigate} cartCount={cartCount} setCartOpen={setCartOpen} setAdminOpen={setAdminOpen} setCursorHover={setCursorHover} isAdmin={isAdmin} />

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} cart={cart} onClose={() => setCartOpen(false)} removeFromCart={removeFromCart} updateQty={updateQty} cartTotal={cartTotal} showToast={showToast} setCursorHover={setCursorHover} />

      {/* Admin Panel */}
      <AdminPanel open={adminOpen} onClose={() => setAdminOpen(false)} isAdmin={isAdmin} setIsAdmin={setIsAdmin} products={products} setProducts={setProducts} showToast={showToast} setCursorHover={setCursorHover} />

      {/* Pages */}
      {page === "home" && <HomePage products={products} navigate={navigate} addToCart={addToCart} countdown={countdown} setCursorHover={setCursorHover} showToast={showToast} />}
      {page === "shop" && <ShopPage products={filteredProducts} allProducts={products} navigate={navigate} addToCart={addToCart} filterCat={filterCat} setFilterCat={setFilterCat} searchQ={searchQ} setSearchQ={setSearchQ} setCursorHover={setCursorHover} />}
      {page === "product" && <ProductPage product={selectedProduct} navigate={navigate} addToCart={addToCart} products={products} setCursorHover={setCursorHover} showToast={showToast} />}
      {page === "about" && <AboutPage navigate={navigate} setCursorHover={setCursorHover} />}
      {page === "contact" && <ContactPage showToast={showToast} setCursorHover={setCursorHover} />}

      <Footer navigate={navigate} setCursorHover={setCursorHover} />
    </div>
  );
}

// ─── NAV ─────────────────────────────────────────────────────────────────────
function Nav({ page, navigate, cartCount, setCartOpen, setAdminOpen, setCursorHover, isAdmin }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  const links = [["home","Home"],["shop","Shop"],["about","About"],["contact","Contact"]];
  return (
    <nav style={{ ...S.nav, background: scrolled ? "rgba(5,5,7,0.98)" : "linear-gradient(180deg,rgba(5,5,7,0.92) 0%,transparent 100%)", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(201,168,76,0.1)" : "none", padding: scrolled ? "18px 52px" : "28px 52px" }}>
      <button style={S.navLogo} onClick={() => navigate("home")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>LUXA</button>
      <div style={S.navLinks}>
        {links.map(([p, label]) => (
          <button key={p} style={{ ...S.navLink, color: page === p ? "#c9a84c" : "#9a9488" }} onClick={() => navigate(p)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
            {label}
            {page === p && <div style={S.navLinkUnderline} />}
          </button>
        ))}
      </div>
      <div style={{ display:"flex", gap:20, alignItems:"center" }}>
        <button style={S.navIcon} onClick={() => navigate("shop")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>⌕</button>
        <button style={S.navIcon} onClick={() => setCartOpen(true)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
          CART {cartCount > 0 && <span style={S.cartBadge}>{cartCount}</span>}
        </button>
        <button style={{ ...S.navIcon, color: isAdmin ? "#c9a84c" : "#9a9488", border: "1px solid", borderColor: isAdmin ? "rgba(201,168,76,0.3)" : "rgba(154,148,136,0.2)", padding: "6px 14px", fontSize: 9, letterSpacing: 2 }} onClick={() => setAdminOpen(true)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
          {isAdmin ? "⚙ ADMIN" : "ADMIN"}
        </button>
      </div>
    </nav>
  );
}

// ─── CART DRAWER ─────────────────────────────────────────────────────────────
function CartDrawer({ open, cart, onClose, removeFromCart, updateQty, cartTotal, showToast, setCursorHover }) {
  return (
    <>
      <div style={{ ...S.overlay, opacity: open ? 1 : 0, pointerEvents: open ? "all" : "none" }} onClick={onClose} />
      <div style={{ ...S.drawer, transform: open ? "translateX(0)" : "translateX(100%)" }}>
        <div style={S.drawerHeader}>
          <div>
            <div style={S.drawerTitle}>Your Cart</div>
            <div style={{ fontSize: 10, letterSpacing: 3, color: "#5a5650", textTransform: "uppercase" }}>{cart.length} Items</div>
          </div>
          <button style={S.drawerClose} onClick={onClose} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>✕</button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "0 28px" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", color: "#5a5650" }}>
              <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.3 }}>◻</div>
              <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase" }}>Your cart is empty</div>
            </div>
          ) : cart.map(item => (
            <div key={`${item.id}-${item.size}`} style={S.cartItem}>
              <div style={{ ...S.cartItemImg, background: item.color }}>
                <GarmentIcon type={getGarmentType(item.category)} color={item.color} size={44} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, letterSpacing: 1, color: "#f0ede6", fontFamily: "'Cormorant Garamond', serif" }}>{item.name}</div>
                <div style={{ fontSize: 9, letterSpacing: 2, color: "#9a9488", textTransform: "uppercase", marginTop: 2 }}>Size: {item.size}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
                  <button style={S.qtyBtn} onClick={() => updateQty(item.id, item.size, -1)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>−</button>
                  <span style={{ fontSize: 13, color: "#f0ede6", minWidth: 16, textAlign: "center" }}>{item.qty}</span>
                  <button style={S.qtyBtn} onClick={() => updateQty(item.id, item.size, 1)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>+</button>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, color: "#c9a84c", fontFamily: "'Bebas Neue'", letterSpacing: 1 }}>AED {item.price * item.qty}</div>
                <button style={{ ...S.qtyBtn, marginTop: 8, fontSize: 9, padding: "4px 8px", color: "#5a5650", border: "1px solid #2a2a35" }} onClick={() => removeFromCart(item.id, item.size)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div style={{ padding: 28, borderTop: "1px solid #2a2a35" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <span style={{ fontSize: 11, letterSpacing: 3, color: "#9a9488", textTransform: "uppercase" }}>Total</span>
              <span style={{ fontFamily: "'Bebas Neue'", fontSize: 26, letterSpacing: 2, color: "#c9a84c" }}>AED {cartTotal}</span>
            </div>
            <GoldButton full onClick={() => { showToast("Order placed! Thank you 🖤"); }} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Checkout</GoldButton>
          </div>
        )}
      </div>
    </>
  );
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function AdminPanel({ open, onClose, isAdmin, setIsAdmin, products, setProducts, showToast, setCursorHover }) {
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [adminTab, setAdminTab] = useState("products");
  const [editingProduct, setEditingProduct] = useState(null);
  const [addingProduct, setAddingProduct] = useState(false);
  const [form, setForm] = useState({});
  const ADMIN_CREDS = { user: "luxa_admin", pass: "LUXA2025!" };

  const handleLogin = () => {
    if (loginUser === ADMIN_CREDS.user && loginPass === ADMIN_CREDS.pass) {
      setIsAdmin(true); setSession(true); setLoginErr(""); showToast("Welcome back, Admin");
    } else { setLoginErr("Invalid credentials"); }
  };

  const handleLogout = () => { setIsAdmin(false); setSession(false); onClose(); showToast("Logged out"); };

  const startEdit = (p) => { setEditingProduct(p.id); setForm({ ...p, sizes: p.sizes.join(",") }); setAddingProduct(false); };
  const startAdd = () => { setAddingProduct(true); setEditingProduct(null); setForm({ name:"",sub:"",price:"",tag:"",badge:"",category:"tees",stock:"",color:"#1a1a22",description:"",sizes:"S,M,L,XL" }); };
  const cancelEdit = () => { setEditingProduct(null); setAddingProduct(false); };

  const saveEdit = () => {
    const p = { ...form, price: Number(form.price), stock: Number(form.stock), sizes: form.sizes.split(",").map(s=>s.trim()) };
    setProducts(prev => prev.map(x => x.id === editingProduct ? { ...p, id: editingProduct } : x));
    setEditingProduct(null); showToast("Product updated");
  };

  const saveAdd = () => {
    const p = { ...form, id: Date.now(), price: Number(form.price), stock: Number(form.stock), sizes: form.sizes.split(",").map(s=>s.trim()) };
    setProducts(prev => [...prev, p]);
    setAddingProduct(false); showToast(`${p.name} added to store`);
  };

  const deleteProduct = (id) => { setProducts(prev => prev.filter(p => p.id !== id)); showToast("Product removed"); };

  return (
    <>
      <div style={{ ...S.overlay, opacity: open ? 1 : 0, pointerEvents: open ? "all" : "none", zIndex: 150 }} onClick={onClose} />
      <div style={{ ...S.adminPanel, transform: open ? "translateX(0)" : "translateX(100%)" }}>
        {/* Header */}
        <div style={S.adminHeader}>
          <div>
            <div style={{ fontFamily: "'Bebas Neue'", fontSize: 24, letterSpacing: 6, background: "linear-gradient(135deg,#8a6c2a,#c9a84c,#e8c97a)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>LUXA ADMIN</div>
            <div style={{ fontSize: 9, letterSpacing: 3, color: "#5a5650", textTransform: "uppercase" }}>{isAdmin ? "Control Panel" : "Authentication Required"}</div>
          </div>
          <button style={S.drawerClose} onClick={onClose} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>✕</button>
        </div>

        {!isAdmin ? (
          /* LOGIN */
          <div style={{ padding: 32 }}>
            <div style={{ background: "rgba(201,168,76,0.04)", border: "1px solid rgba(201,168,76,0.15)", padding: 32, marginBottom: 24 }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#c9a84c", textTransform: "uppercase", marginBottom: 24 }}>Credentials</div>
              <div style={{ fontSize: 9, letterSpacing: 2, color: "#5a5650", textTransform: "uppercase", marginBottom: 24, lineHeight: 1.8 }}>
                Default: <span style={{ color: "#c9a84c" }}>luxa_admin</span> / <span style={{ color: "#c9a84c" }}>LUXA2025!</span>
              </div>
              <AdminInput label="Username" value={loginUser} onChange={e => setLoginUser(e.target.value)} placeholder="Enter username" />
              <AdminInput label="Password" type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} placeholder="Enter password" onKeyDown={e => e.key === "Enter" && handleLogin()} />
              {loginErr && <div style={{ color: "#e05555", fontSize: 10, letterSpacing: 2, marginBottom: 16 }}>{loginErr}</div>}
              <GoldButton full onClick={handleLogin} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Access Panel</GoldButton>
            </div>
          </div>
        ) : (
          /* ADMIN DASHBOARD */
          <div style={{ display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>
            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid #2a2a35", padding: "0 28px" }}>
              {["products","analytics","settings"].map(t => (
                <button key={t} style={{ ...S.adminTab, color: adminTab === t ? "#c9a84c" : "#5a5650", borderBottom: adminTab === t ? "1px solid #c9a84c" : "1px solid transparent" }} onClick={() => setAdminTab(t)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
                  {t.toUpperCase()}
                </button>
              ))}
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: 28 }}>
              {adminTab === "products" && (
                <div>
                  {/* Stats */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 28 }}>
                    {[["Products", products.length], ["In Stock", products.reduce((s,p)=>s+p.stock,0)], ["Limited", products.filter(p=>p.badge==="Limited").length]].map(([l,v]) => (
                      <div key={l} style={S.statCard}>
                        <div style={{ fontFamily: "'Bebas Neue'", fontSize: 32, color: "#c9a84c", letterSpacing: 2 }}>{v}</div>
                        <div style={{ fontSize: 8, letterSpacing: 2, color: "#5a5650", textTransform: "uppercase" }}>{l}</div>
                      </div>
                    ))}
                  </div>

                  {/* Add Button */}
                  {!addingProduct && !editingProduct && (
                    <GoldButton full onClick={startAdd} style={{ marginBottom: 20 }} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>+ Add New Product</GoldButton>
                  )}

                  {/* Add / Edit Form */}
                  {(addingProduct || editingProduct) && (
                    <div style={S.formBox}>
                      <div style={{ fontSize: 11, letterSpacing: 3, color: "#c9a84c", textTransform: "uppercase", marginBottom: 20 }}>
                        {addingProduct ? "New Product" : "Edit Product"}
                      </div>
                      <AdminInput label="Product Name" value={form.name||""} onChange={e => setForm({...form,name:e.target.value})} placeholder="e.g. Shadow Tee" />
                      <AdminInput label="Subtitle" value={form.sub||""} onChange={e => setForm({...form,sub:e.target.value})} placeholder="e.g. Oversized 300gsm" />
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                        <AdminInput label="Price (AED)" type="number" value={form.price||""} onChange={e => setForm({...form,price:e.target.value})} placeholder="280" />
                        <AdminInput label="Stock" type="number" value={form.stock||""} onChange={e => setForm({...form,stock:e.target.value})} placeholder="10" />
                      </div>
                      <AdminInput label="Tag (Collection)" value={form.tag||""} onChange={e => setForm({...form,tag:e.target.value})} placeholder="e.g. Drop 01" />
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                        <div>
                          <div style={S.adminLabel}>Category</div>
                          <select style={S.adminSelect} value={form.category||"tees"} onChange={e => setForm({...form,category:e.target.value})}>
                            {["tees","hoodies","outerwear","bottoms","sets"].map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div>
                          <div style={S.adminLabel}>Badge</div>
                          <select style={S.adminSelect} value={form.badge||""} onChange={e => setForm({...form,badge:e.target.value})}>
                            <option value="">None</option>
                            <option value="New">New</option>
                            <option value="Limited">Limited</option>
                            <option value="Sale">Sale</option>
                          </select>
                        </div>
                      </div>
                      <AdminInput label="Sizes (comma-separated)" value={form.sizes||""} onChange={e => setForm({...form,sizes:e.target.value})} placeholder="XS,S,M,L,XL,XXL" />
                      <div>
                        <div style={S.adminLabel}>Card Color</div>
                        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
                          <input type="color" value={form.color||"#1a1a22"} onChange={e => setForm({...form,color:e.target.value})} style={{ width:44,height:36,border:"1px solid #2a2a35",background:"transparent",cursor:"pointer",padding:2 }} />
                          <span style={{ fontSize:11,color:"#5a5650",letterSpacing:1 }}>{form.color}</span>
                        </div>
                      </div>
                      <div>
                        <div style={S.adminLabel}>Description</div>
                        <textarea style={{ ...S.adminSelect, height:70, resize:"none" }} value={form.description||""} onChange={e => setForm({...form,description:e.target.value})} placeholder="Product description..." />
                      </div>
                      <div style={{ display:"flex", gap:12, marginTop:8 }}>
                        <GoldButton full onClick={addingProduct ? saveAdd : saveEdit} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
                          {addingProduct ? "Add Product" : "Save Changes"}
                        </GoldButton>
                        <button style={S.cancelBtn} onClick={cancelEdit} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Cancel</button>
                      </div>
                    </div>
                  )}

                  {/* Product List */}
                  <div style={{ marginTop: 20 }}>
                    {products.map(p => (
                      <div key={p.id} style={S.adminProductRow}>
                        <div style={{ ...S.adminProductThumb, background: p.color }}>
                          <GarmentIcon type={getGarmentType(p.category)} color={p.color} size={32} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, color: "#f0ede6", fontFamily: "'Cormorant Garamond',serif", letterSpacing: 1 }}>{p.name}</div>
                          <div style={{ fontSize: 9, color: "#5a5650", letterSpacing: 2, textTransform: "uppercase" }}>{p.tag} · AED {p.price} · Stock: {p.stock}</div>
                        </div>
                        <div style={{ display:"flex", gap:8 }}>
                          <button style={S.adminRowBtn} onClick={() => startEdit(p)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Edit</button>
                          <button style={{ ...S.adminRowBtn, color: "#e05555", borderColor: "#3a1a1a" }} onClick={() => deleteProduct(p.id)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Del</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === "analytics" && (
                <div>
                  <div style={{ fontSize: 11, letterSpacing: 3, color: "#c9a84c", textTransform: "uppercase", marginBottom: 20 }}>Store Analytics</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:20 }}>
                    {[["Total Products",products.length],["Total Stock",products.reduce((s,p)=>s+p.stock,0)],["Avg Price",`AED ${Math.round(products.reduce((s,p)=>s+p.price,0)/Math.max(products.length,1))}`],["Limited Items",products.filter(p=>p.badge==="Limited").length]].map(([l,v]) => (
                      <div key={l} style={{ ...S.statCard, textAlign:"left", padding:20 }}>
                        <div style={{ fontFamily:"'Bebas Neue'", fontSize:28, color:"#c9a84c", letterSpacing:2 }}>{v}</div>
                        <div style={{ fontSize:8, letterSpacing:2, color:"#5a5650", textTransform:"uppercase", marginTop:4 }}>{l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={S.formBox}>
                    <div style={{ fontSize:10, letterSpacing:2, color:"#5a5650", textTransform:"uppercase", marginBottom:16 }}>Products by Category</div>
                    {["tees","hoodies","outerwear","bottoms","sets"].map(cat => {
                      const count = products.filter(p=>p.category===cat).length;
                      const pct = products.length ? (count/products.length)*100 : 0;
                      return (
                        <div key={cat} style={{ marginBottom:14 }}>
                          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                            <span style={{ fontSize:10, letterSpacing:2, color:"#9a9488", textTransform:"uppercase" }}>{cat}</span>
                            <span style={{ fontSize:10, color:"#c9a84c", fontFamily:"'Bebas Neue'", letterSpacing:1 }}>{count}</span>
                          </div>
                          <div style={{ height:3, background:"#1c1c24", borderRadius:0 }}>
                            <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#8a6c2a,#c9a84c)", transition:"width 0.6s ease" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {adminTab === "settings" && (
                <div>
                  <div style={{ fontSize: 11, letterSpacing: 3, color: "#c9a84c", textTransform: "uppercase", marginBottom: 20 }}>Settings</div>
                  <div style={S.formBox}>
                    <div style={{ fontSize:10, letterSpacing:2, color:"#5a5650", textTransform:"uppercase", marginBottom:16 }}>Session</div>
                    <div style={{ fontSize:11, color:"#9a9488", letterSpacing:1, marginBottom:20 }}>Logged in as <span style={{ color:"#c9a84c" }}>luxa_admin</span></div>
                    <button style={{ ...S.cancelBtn, width:"100%" }} onClick={handleLogout} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Logout</button>
                  </div>
                  <div style={{ ...S.formBox, marginTop:12 }}>
                    <div style={{ fontSize:10, letterSpacing:2, color:"#5a5650", textTransform:"uppercase", marginBottom:16 }}>Data</div>
                    <button style={{ ...S.cancelBtn, width:"100%", marginBottom:12 }} onClick={() => { setProducts(DEFAULT_PRODUCTS); showToast("Products reset to defaults"); }} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Reset Products to Default</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ products, navigate, addToCart, countdown, setCursorHover, showToast }) {
  const [hoveredProd, setHoveredProd] = useState(null);
  const [selSizes, setSelSizes] = useState({});
  const featured = products.slice(0, 3);
  const limited = products.filter(p => p.badge === "Limited").slice(0, 1)[0];

  return (
    <div>
      {/* HERO */}
      <div style={S.hero}>
        <div style={S.heroBg} />
        <div style={S.heroGrid} />
        <div style={{ ...S.heroOrb, width:700,height:700,top:"50%",left:"50%",transform:"translate(-50%,-55%)",animation:"orbFloat 8s ease-in-out infinite" }} />
        <div style={{ ...S.heroOrb, width:300,height:300,bottom:"8%",right:"8%",animation:"orbFloat 10s ease-in-out infinite reverse" }} />
        <div style={S.heroContent}>
          <p style={S.heroEyebrow}>AW 2025 Collection</p>
          <h1 style={S.heroLogo}>LUXA</h1>
          <p style={S.heroSlogan}>Built <em style={{ fontStyle:"normal", color:"#c9a84c" }}>Different</em></p>
          <GoldButton onClick={() => navigate("shop")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Shop Now</GoldButton>
        </div>
        <div style={S.heroScroll}>
          <div style={S.scrollLine} />
          <span style={{ fontSize:9,letterSpacing:4,color:"#5a5650",textTransform:"uppercase" }}>Scroll</span>
        </div>
      </div>

      {/* MARQUEE */}
      <div style={S.marqueeWrap}>
        <div style={S.marqueeTrack}>
          {[...Array(2)].flatMap(() => ["Premium Streetwear","Limited Editions","Built Different","AW 2025","Night Luxury","Gold Standard","Dubai Exclusive"].map((t,i) => (
            <span key={t+i} style={S.marqueeItem}>{t} <span style={{ color:"#c9a84c",margin:"0 4px" }}>·</span></span>
          )))}
        </div>
      </div>

      {/* FEATURED */}
      <div style={{ background:"#0d0d10", padding:"100px 52px" }}>
        <SectionLabel>Featured Collection</SectionLabel>
        <SectionTitle>New Arrivals</SectionTitle>
        <div style={S.productsGrid}>
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} delay={i*0.1} navigate={navigate} addToCart={addToCart} selSize={selSizes[p.id]} setSelSize={sz => setSelSizes(s=>({...s,[p.id]:sz}))} setCursorHover={setCursorHover} />
          ))}
        </div>
        <div style={{ textAlign:"center", marginTop:52 }}>
          <GoldButton onClick={() => navigate("shop")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>View All Products</GoldButton>
        </div>
      </div>

      {/* DROPS */}
      <div style={{ background:"#050507", padding:"100px 52px", borderTop:"1px solid #2a2a35", position:"relative" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80, alignItems:"center" }}>
          <div>
            <SectionLabel>Limited Release</SectionLabel>
            <SectionTitle>Next Drop</SectionTitle>
            <p style={{ fontSize:14,lineHeight:1.9,color:"#9a9488",letterSpacing:0.5,marginBottom:40,maxWidth:440 }}>
              Exclusively crafted for those who refuse to blend in. Our next drop is a statement in gold and shadow — pieces that carry the weight of luxury without the compromise of conformity.
            </p>
            <div style={{ display:"flex", gap:28, marginBottom:48, alignItems:"flex-start" }}>
              {[["Days",countdown.d],["Hours",countdown.h],["Mins",countdown.m],["Secs",countdown.s]].map(([l,v],i) => (
                <div key={l} style={{ textAlign:"center" }}>
                  <div style={{ fontFamily:"'Bebas Neue'",fontSize:56,letterSpacing:2,background:"linear-gradient(180deg,#e8c97a 0%,#c9a84c 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1 }}>{v}</div>
                  <div style={{ fontSize:8,letterSpacing:3,color:"#5a5650",textTransform:"uppercase",marginTop:4 }}>{l}</div>
                  {i < 3 && <span style={{ display:"none" }}>:</span>}
                </div>
              ))}
            </div>
            <GoldButton onClick={() => showToast("You'll be notified for the next drop!")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Notify Me</GoldButton>
          </div>
          <div style={{ display:"flex", justifyContent:"center", alignItems:"center", height:460, position:"relative" }}>
            <div style={{ position:"absolute",bottom:0,right:0,width:200,height:280,background:"#0d0d10",border:"1px solid #2a2a35",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 20px 60px rgba(0,0,0,0.5)" }}>
              <GarmentIcon type="tee" size={64} color="#14141c" />
            </div>
            <div style={{ width:260,height:380,background:"#14141a",border:"1px solid #2a2a35",position:"relative",overflow:"hidden",boxShadow:"0 40px 100px rgba(0,0,0,0.7)",zIndex:2 }}>
              <div style={{ position:"absolute",top:16,right:-28,background:"#c9a84c",color:"#050507",fontSize:8,fontWeight:700,letterSpacing:2,textTransform:"uppercase",padding:"5px 44px",transform:"rotate(45deg)",whiteSpace:"nowrap" }}>Limited</div>
              <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:16 }}>
                {limited ? <GarmentIcon type={getGarmentType(limited.category)} size={100} color={limited.color} /> : <GarmentIcon type="hoodie" size={100} color="#14141c" />}
                <div style={{ position:"absolute",bottom:0,left:0,right:0,padding:20 }}>
                  <div style={{ fontSize:9,letterSpacing:3,color:"#c9a84c",textTransform:"uppercase" }}>{limited?.tag || "Drop 02"}</div>
                  <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:20,letterSpacing:2,color:"#f0ede6" }}>{limited?.name || "Gold Thread Set"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PILLARS */}
      <div style={{ background:"#0d0d10", padding:"80px 52px", borderTop:"1px solid #2a2a35", borderBottom:"1px solid #2a2a35" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:2 }}>
          {[
            { icon: "◈", title: "Premium Quality", text: "Heavyweight fabrics sourced from heritage mills. Every stitch built to last a decade." },
            { icon: "◇", title: "Limited Drop", text: "Never mass-produced. Each piece is numbered and released in strict quantities." },
            { icon: "◉", title: "Street Ready", text: "Designed for the city that never sleeps. Luxury with the durability of the streets." },
          ].map((p, i) => (
            <PillarCard key={p.title} {...p} delay={i * 0.1} setCursorHover={setCursorHover} />
          ))}
        </div>
      </div>

      {/* LOOKBOOK TEASER */}
      <div style={{ background:"#0d0d10", padding:"100px 52px" }}>
        <SectionLabel>Editorial</SectionLabel>
        <SectionTitle>Lookbook</SectionTitle>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gridTemplateRows:"280px 280px", gap:2 }}>
          {products.slice(0,5).map((p, i) => (
            <div key={p.id} style={{ ...S.lookItem, gridColumn: i===0?"1":"auto", gridRow: i===0?"1 / span 2":"auto", background: p.color, cursor:"pointer" }} onClick={() => navigate("product", p)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
              <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",transition:"transform 0.6s ease" }}>
                <GarmentIcon type={getGarmentType(p.category)} size={i===0?160:90} color={p.color} />
              </div>
              <div style={{ position:"absolute",top:16,right:16,fontFamily:"'Bebas Neue'",fontSize:40,color:"rgba(201,168,76,0.06)",letterSpacing:2 }}>0{i+1}</div>
              <div style={S.lookOverlay}>
                <div>
                  <span style={{ fontSize:9,letterSpacing:3,color:"#c9a84c",textTransform:"uppercase",display:"block",marginBottom:4 }}>{p.tag}</span>
                  <p style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:20,letterSpacing:2,color:"#f0ede6" }}>{p.name}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SHOP PAGE ────────────────────────────────────────────────────────────────
function ShopPage({ products, navigate, addToCart, filterCat, setFilterCat, searchQ, setSearchQ, setCursorHover }) {
  const [selSizes, setSelSizes] = useState({});
  const cats = ["all","tees","hoodies","outerwear","bottoms","sets"];
  return (
    <div style={{ paddingTop: 100, minHeight:"100vh", background:"#050507" }}>
      <div style={{ padding:"60px 52px 40px" }}>
        <SectionLabel>Our Collection</SectionLabel>
        <SectionTitle>Shop</SectionTitle>
        {/* Filters */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:40 }}>
          <div style={{ display:"flex", gap:4 }}>
            {cats.map(c => (
              <button key={c} style={{ ...S.filterBtn, background: filterCat===c ? "#c9a84c" : "transparent", color: filterCat===c ? "#050507" : "#5a5650", borderColor: filterCat===c ? "#c9a84c" : "#2a2a35" }} onClick={() => setFilterCat(c)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
                {c.toUpperCase()}
              </button>
            ))}
          </div>
          <input style={S.searchInput} placeholder="Search products..." value={searchQ} onChange={e => setSearchQ(e.target.value)} />
        </div>
        {products.length === 0 ? (
          <div style={{ textAlign:"center", padding:"80px 0", color:"#5a5650" }}>
            <div style={{ fontSize:11,letterSpacing:3,textTransform:"uppercase" }}>No products found</div>
          </div>
        ) : (
          <div style={{ ...S.productsGrid, gridTemplateColumns:"repeat(3,1fr)" }}>
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} delay={i*0.05} navigate={navigate} addToCart={addToCart} selSize={selSizes[p.id]} setSelSize={sz => setSelSizes(s=>({...s,[p.id]:sz}))} setCursorHover={setCursorHover} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PRODUCT PAGE ─────────────────────────────────────────────────────────────
function ProductPage({ product, navigate, addToCart, products, setCursorHover, showToast }) {
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  if (!product) return (
    <div style={{ paddingTop:160, textAlign:"center", minHeight:"60vh", color:"#5a5650" }}>
      <div style={{ fontSize:11,letterSpacing:3,textTransform:"uppercase" }}>Product not found</div>
      <GoldButton style={{ marginTop:28 }} onClick={() => navigate("shop")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Browse Shop</GoldButton>
    </div>
  );
  const related = products.filter(p => p.id !== product.id && p.category === product.category).slice(0, 3);
  const views = [0, 1, 2];
  return (
    <div style={{ paddingTop:100, minHeight:"100vh", background:"#050507" }}>
      <div style={{ padding:"60px 52px" }}>
        <button style={{ fontSize:9,letterSpacing:3,color:"#5a5650",textTransform:"uppercase",background:"none",border:"none",cursor:"pointer",marginBottom:40,display:"flex",alignItems:"center",gap:8 }} onClick={() => navigate("shop")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
          ← Back to Shop
        </button>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:80 }}>
          {/* Images */}
          <div>
            <div style={{ background:product.color, height:540, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", border:"1px solid #2a2a35", marginBottom:12 }}>
              <GarmentIcon type={getGarmentType(product.category)} size={240} color={product.color} />
              {product.badge && <div style={S.productBadge}>{product.badge}</div>}
              <div style={{ position:"absolute",bottom:0,left:0,right:0,height:120,background:"radial-gradient(ellipse 80% 60% at 50% 100%,rgba(201,168,76,0.08) 0%,transparent 60%)" }} />
            </div>
            <div style={{ display:"flex", gap:8 }}>
              {views.map(v => (
                <div key={v} style={{ flex:1,height:100,background:product.color,border:`1px solid ${activeImg===v?"#c9a84c":"#2a2a35"}`,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",opacity:activeImg===v?1:0.5,transition:"all 0.3s" }} onClick={() => setActiveImg(v)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>
                  <GarmentIcon type={getGarmentType(product.category)} size={44} color={product.color} />
                </div>
              ))}
            </div>
          </div>
          {/* Info */}
          <div style={{ paddingTop:20 }}>
            <div style={{ fontSize:9,letterSpacing:4,color:"#c9a84c",textTransform:"uppercase",marginBottom:8 }}>{product.tag}</div>
            <h1 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:clamp(32,5,"vw",52),fontWeight:400,letterSpacing:3,color:"#f0ede6",marginBottom:8 }}>{product.name}</h1>
            <div style={{ fontSize:11,letterSpacing:2,color:"#5a5650",textTransform:"uppercase",marginBottom:28 }}>{product.sub}</div>
            <div style={{ fontFamily:"'Bebas Neue'",fontSize:40,letterSpacing:2,color:"#c9a84c",marginBottom:32 }}>AED {product.price}</div>
            <div style={{ width:40,height:1,background:"linear-gradient(90deg,#c9a84c,transparent)",marginBottom:32 }} />
            <p style={{ fontSize:13,lineHeight:1.9,color:"#9a9488",letterSpacing:0.5,marginBottom:40 }}>{product.description}</p>
            {/* Size */}
            <div style={{ marginBottom:32 }}>
              <div style={{ fontSize:9,letterSpacing:3,color:"#c9a84c",textTransform:"uppercase",marginBottom:14 }}>Select Size</div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {product.sizes.map(sz => (
                  <button key={sz} style={{ ...S.sizeBtn, background:selectedSize===sz?"#c9a84c":"transparent", color:selectedSize===sz?"#050507":"#9a9488", borderColor:selectedSize===sz?"#c9a84c":"#2a2a35" }} onClick={() => setSelectedSize(sz)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>{sz}</button>
                ))}
              </div>
            </div>
            {/* Qty */}
            <div style={{ display:"flex", alignItems:"center", gap:20, marginBottom:32 }}>
              <div style={{ fontSize:9,letterSpacing:3,color:"#c9a84c",textTransform:"uppercase" }}>Qty</div>
              <div style={{ display:"flex", alignItems:"center", gap:12, border:"1px solid #2a2a35", padding:"0 4px" }}>
                <button style={S.qtyBtn} onClick={() => setQty(q=>Math.max(1,q-1))} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>−</button>
                <span style={{ fontSize:14,color:"#f0ede6",minWidth:24,textAlign:"center",fontFamily:"'Bebas Neue'",letterSpacing:1 }}>{qty}</span>
                <button style={S.qtyBtn} onClick={() => setQty(q=>q+1)} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>+</button>
              </div>
              <span style={{ fontSize:9,letterSpacing:2,color:"#5a5650" }}>Stock: {product.stock}</span>
            </div>
            <GoldButton full onClick={() => { for(let i=0;i<qty;i++) addToCart(product, selectedSize); }} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Add to Cart</GoldButton>
            {/* Features */}
            <div style={{ marginTop:40, display:"flex", gap:20 }}>
              {["Free Shipping","Authentic","Limited Edition"].map(f => (
                <div key={f} style={{ fontSize:9,letterSpacing:2,color:"#5a5650",textTransform:"uppercase",display:"flex",alignItems:"center",gap:6 }}>
                  <span style={{ color:"#c9a84c",opacity:0.6 }}>✦</span>{f}
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Related */}
        {related.length > 0 && (
          <div style={{ marginTop:100 }}>
            <SectionLabel>You May Also Like</SectionLabel>
            <div style={{ display:"grid", gridTemplateColumns:`repeat(${related.length},1fr)`, gap:2, marginTop:32 }}>
              {related.map((p,i) => <ProductCard key={p.id} product={p} delay={i*0.1} navigate={navigate} addToCart={addToCart} selSize="" setSelSize={()=>{}} setCursorHover={setCursorHover} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
const clamp = (a,b,unit,c) => `clamp(${a}px,${b}${unit},${c}px)`;

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
function AboutPage({ navigate, setCursorHover }) {
  return (
    <div style={{ paddingTop:100, minHeight:"100vh", background:"#050507" }}>
      <div style={{ padding:"80px 52px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:100, alignItems:"center", marginBottom:100 }}>
          <div style={{ position:"relative", height:560 }}>
            <div style={{ position:"absolute",top:0,left:0,width:"72%",height:"78%",background:"#14141a",border:"1px solid #2a2a35" }} />
            <div style={{ position:"absolute",bottom:0,right:0,width:"62%",height:"62%",background:"#0d0d10",border:"1px solid #2a2a35",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <div style={{ fontFamily:"'Bebas Neue'",fontSize:80,letterSpacing:8,background:"linear-gradient(135deg,#8a6c2a,#c9a84c,#e8c97a)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",opacity:0.15 }}>LX</div>
              <span style={{ position:"absolute",bottom:20,right:20,fontSize:9,letterSpacing:3,color:"#c9a84c",textTransform:"uppercase" }}>Est. 2024</span>
              <div style={{ position:"absolute",top:20,left:20 }}>
                <div style={{ fontFamily:"'Bebas Neue'",fontSize:48,letterSpacing:2,background:"linear-gradient(135deg,#c9a84c,#e8c97a)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1 }}>12</div>
                <div style={{ fontSize:9,letterSpacing:2,color:"#5a5650",textTransform:"uppercase" }}>Drops This Year</div>
              </div>
            </div>
          </div>
          <div>
            <SectionLabel>Our Story</SectionLabel>
            <blockquote style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:40,fontWeight:300,color:"#f0ede6",lineHeight:1.3,letterSpacing:1,marginBottom:28 }}>
              Where <em style={{ fontStyle:"italic",color:"#c9a84c" }}>luxury</em> meets the raw energy of the street.
            </blockquote>
            <div style={{ width:40,height:1,background:"linear-gradient(90deg,#c9a84c,transparent)",marginBottom:28 }} />
            <p style={{ fontSize:13,lineHeight:2,color:"#9a9488",letterSpacing:0.5,marginBottom:28 }}>
              LUXA was born from a singular belief — that you shouldn't have to choose between craftsmanship and culture. We exist at the intersection of high fashion and street reality, creating pieces that speak to those who live outside the ordinary.
            </p>
            <p style={{ fontSize:13,lineHeight:2,color:"#9a9488",letterSpacing:0.5,marginBottom:40 }}>
              Every garment is a statement. Every drop, a chapter. We don't follow trends — we set the temperature. Founded in Dubai, designed for the world. Gold runs through everything we make.
            </p>
            <GoldButton onClick={() => navigate("shop")} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Shop The Collection</GoldButton>
          </div>
        </div>
        {/* Values */}
        <div>
          <SectionLabel>Our Values</SectionLabel>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:2, marginTop:40 }}>
            {[["Craft","Every piece made with intention and precision."],["Rarity","Limited production keeps each drop exclusive."],["Identity","Wear what sets you apart from the world."],["Legacy","Building a brand that outlasts trends."]].map(([t,d]) => (
              <div key={t} style={{ background:"#0d0d10",border:"1px solid #2a2a35",padding:"40px 28px",transition:"border-color 0.3s" }} onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(201,168,76,0.3)";setCursorHover(true)}} onMouseLeave={e=>{e.currentTarget.style.borderColor="#2a2a35";setCursorHover(false)}}>
                <div style={{ fontFamily:"'Bebas Neue'",fontSize:22,letterSpacing:4,color:"#c9a84c",marginBottom:12 }}>{t}</div>
                <p style={{ fontSize:12,lineHeight:1.8,color:"#5a5650",letterSpacing:0.5 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CONTACT PAGE ─────────────────────────────────────────────────────────────
function ContactPage({ showToast, setCursorHover }) {
  const [form, setForm] = useState({ name:"",email:"",subject:"",message:"" });
  const handleSubmit = () => {
    if (!form.name || !form.email || !form.message) { showToast("Please fill all fields", "red"); return; }
    showToast("Message sent! We'll be in touch."); setForm({name:"",email:"",subject:"",message:""});
  };
  return (
    <div style={{ paddingTop:100, minHeight:"100vh", background:"#050507" }}>
      <div style={{ padding:"80px 52px", borderTop:"1px solid rgba(201,168,76,0.2)", position:"relative" }}>
        <div style={{ position:"absolute",top:0,left:"10%",right:"10%",height:1,background:"linear-gradient(90deg,transparent,#c9a84c,transparent)" }} />
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:100, alignItems:"start" }}>
          <div>
            <SectionLabel>Get In Touch</SectionLabel>
            <SectionTitle>Contact</SectionTitle>
            <p style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:"#9a9488",letterSpacing:2,fontStyle:"italic",marginBottom:52 }}>"We don't do ordinary."</p>
            {[["✉","Email","studio@luxa-brand.com"],["⊙","Studio","Dubai Design District, UAE"],["◈","Press & Collabs","collab@luxa-brand.com"]].map(([ic,l,v]) => (
              <div key={l} style={{ display:"flex",alignItems:"flex-start",gap:20,marginBottom:32 }}>
                <div style={{ width:44,height:44,border:"1px solid #2a2a35",display:"flex",alignItems:"center",justifyContent:"center",color:"#c9a84c",fontSize:16,flexShrink:0 }}>{ic}</div>
                <div><div style={{ fontSize:9,letterSpacing:3,color:"#c9a84c",textTransform:"uppercase",marginBottom:4 }}>{l}</div><div style={{ fontSize:13,color:"#9a9488",letterSpacing:0.5 }}>{v}</div></div>
              </div>
            ))}
          </div>
          <div>
            <AdminInput label="Your Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full name" />
            <AdminInput label="Email Address" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="your@email.com" />
            <AdminInput label="Subject" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="Partnership / Order / Press" />
            <div style={{ marginBottom:20 }}>
              <div style={S.adminLabel}>Message</div>
              <textarea style={{ ...S.adminSelect,height:100,resize:"none" }} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us what's on your mind..." />
            </div>
            <GoldButton full onClick={handleSubmit} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>Send Message</GoldButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer({ navigate, setCursorHover }) {
  return (
    <footer style={{ background:"#0d0d10",borderTop:"1px solid #2a2a35",padding:"60px 52px" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:40 }}>
        <div style={{ fontFamily:"'Bebas Neue'",fontSize:36,letterSpacing:10,background:"linear-gradient(135deg,#8a6c2a,#c9a84c)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>LUXA</div>
        <div style={{ display:"flex",gap:36 }}>
          {[["home","Home"],["shop","Shop"],["about","About"],["contact","Contact"]].map(([p,l]) => (
            <button key={p} style={{ fontSize:9,letterSpacing:3,color:"#5a5650",textTransform:"uppercase",background:"none",border:"none",cursor:"pointer",transition:"color 0.3s" }} onClick={() => navigate(p)} onMouseEnter={e=>{e.currentTarget.style.color="#c9a84c";setCursorHover(true)}} onMouseLeave={e=>{e.currentTarget.style.color="#5a5650";setCursorHover(false)}}>{l}</button>
          ))}
        </div>
        <div style={{ display:"flex",gap:12 }}>
          {["IG","TW","LI"].map(s => (
            <div key={s} style={{ width:36,height:36,border:"1px solid #2a2a35",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,letterSpacing:1,color:"#5a5650",cursor:"pointer",transition:"all 0.3s" }} onMouseEnter={e=>{e.currentTarget.style.borderColor="#c9a84c";e.currentTarget.style.color="#c9a84c";setCursorHover(true)}} onMouseLeave={e=>{e.currentTarget.style.borderColor="#2a2a35";e.currentTarget.style.color="#5a5650";setCursorHover(false)}}>{s}</div>
          ))}
        </div>
      </div>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",paddingTop:28,borderTop:"1px solid #2a2a35" }}>
        <span style={{ fontSize:9,letterSpacing:2,color:"#5a5650" }}>© 2025 LUXA. All rights reserved.</span>
        <span style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:13,color:"#5a5650",letterSpacing:3,fontStyle:"italic" }}>Built Different — Always.</span>
      </div>
    </footer>
  );
}

// ─── REUSABLE COMPONENTS ─────────────────────────────────────────────────────
function ProductCard({ product, delay, navigate, addToCart, selSize, setSelSize, setCursorHover }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div style={{ ...S.productCard, boxShadow: hovered ? "0 0 0 1px rgba(201,168,76,0.3), inset 0 0 60px rgba(201,168,76,0.03)" : "none", transition:"box-shadow 0.4s ease" }} onMouseEnter={() => { setHovered(true); setCursorHover(true); }} onMouseLeave={() => { setHovered(false); setCursorHover(false); }}>
      <div style={{ ...S.productImg, background: product.color, cursor:"pointer" }} onClick={() => navigate("product", product)}>
        <div style={{ transform: hovered ? "scale(1.04)" : "scale(1)", transition:"transform 0.7s cubic-bezier(0.16,1,0.3,1)", display:"flex", alignItems:"center", justifyContent:"center", height:"100%", position:"relative" }}>
          <GarmentIcon type={getGarmentType(product.category)} size={130} color={product.color} />
          <div style={{ position:"absolute",inset:0,background:"radial-gradient(ellipse 80% 60% at 50% 100%,rgba(201,168,76,0.07) 0%,transparent 60%)",opacity:hovered?1:0,transition:"opacity 0.4s" }} />
        </div>
        {product.badge && (
          <div style={{ ...S.productBadge, background: product.badge==="Limited"?"transparent":"#c9a84c", color: product.badge==="Limited"?"#c9a84c":"#050507", border: product.badge==="Limited"?"1px solid #c9a84c":"none" }}>{product.badge}</div>
        )}
      </div>
      <div style={S.productInfo}>
        <div style={{ fontSize:9,letterSpacing:3,color:"#c9a84c",textTransform:"uppercase",marginBottom:6 }}>{product.tag}</div>
        <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:400,color:"#f0ede6",letterSpacing:2,marginBottom:4,cursor:"pointer" }} onClick={() => navigate("product",product)}>{product.name}</div>
        <div style={{ fontSize:9,letterSpacing:2,color:"#5a5650",textTransform:"uppercase",marginBottom:14 }}>{product.sub}</div>
        {/* Sizes */}
        <div style={{ display:"flex",gap:6,marginBottom:14,flexWrap:"wrap" }}>
          {product.sizes.slice(0,4).map(sz => (
            <button key={sz} style={{ ...S.sizeBtn, padding:"4px 10px", fontSize:8, background:selSize===sz?"#c9a84c":"transparent", color:selSize===sz?"#050507":"#5a5650", borderColor:selSize===sz?"#c9a84c":"#2a2a35" }} onClick={e=>{e.stopPropagation();setSelSize(sz)}} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>{sz}</button>
          ))}
        </div>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <span style={{ fontFamily:"'Bebas Neue'",fontSize:22,letterSpacing:2,color:"#c9a84c" }}>AED {product.price}</span>
          <button style={{ ...S.addBtn, background:hovered?"rgba(201,168,76,0.1)":"transparent", borderColor:hovered?"#c9a84c":"#2a2a35", color:hovered?"#c9a84c":"#5a5650" }} onClick={e=>{e.stopPropagation();addToCart(product,selSize)}} onMouseEnter={() => setCursorHover(true)} onMouseLeave={() => setCursorHover(false)}>+</button>
        </div>
      </div>
    </div>
  );
}

function PillarCard({ icon, title, text, delay, setCursorHover }) {
  const [hov, setHov] = useState(false);
  return (
    <div style={{ background:"#050507",border:`1px solid ${hov?"rgba(201,168,76,0.3)":"#2a2a35"}`,padding:"60px 48px",textAlign:"center",position:"relative",overflow:"hidden",transition:"border-color 0.4s",cursor:"default" }} onMouseEnter={()=>{setHov(true);setCursorHover(true)}} onMouseLeave={()=>{setHov(false);setCursorHover(false)}}>
      <div style={{ position:"absolute",inset:0,background:"radial-gradient(ellipse 80% 60% at 50% 100%,rgba(201,168,76,0.04) 0%,transparent 60%)",opacity:hov?1:0,transition:"opacity 0.4s" }} />
      <div style={{ fontSize:40,color:"#c9a84c",marginBottom:24,filter:"drop-shadow(0 0 8px rgba(201,168,76,0.3))" }}>{icon}</div>
      <div style={{ fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:5,color:"#f0ede6",marginBottom:12 }}>{title}</div>
      <p style={{ fontSize:11,lineHeight:1.8,color:"#5a5650",letterSpacing:1,maxWidth:220,margin:"0 auto" }}>{text}</p>
    </div>
  );
}

function GoldButton({ children, full, onClick, style, onMouseEnter, onMouseLeave }) {
  const [hov, setHov] = useState(false);
  return (
    <button style={{ display:full?"block":"inline-block", width:full?"100%":"auto", padding:"16px 48px", border:"1px solid #c9a84c", background:hov?"#c9a84c":"transparent", color:hov?"#050507":"#c9a84c", fontFamily:"'Montserrat',sans-serif", fontSize:10, fontWeight:500, letterSpacing:5, textTransform:"uppercase", cursor:"pointer", transition:"all 0.35s cubic-bezier(0.16,1,0.3,1)", ...style }} onClick={onClick} onMouseEnter={() => { setHov(true); onMouseEnter && onMouseEnter(); }} onMouseLeave={() => { setHov(false); onMouseLeave && onMouseLeave(); }}>
      {children}
    </button>
  );
}

function SectionLabel({ children }) {
  return <div style={{ fontSize:9,letterSpacing:5,color:"#c9a84c",textTransform:"uppercase",marginBottom:14,display:"flex",alignItems:"center",gap:14 }}><span style={{ display:"inline-block",width:28,height:1,background:"#c9a84c" }} />{children}</div>;
}
function SectionTitle({ children }) {
  return <h2 style={{ fontFamily:"'Bebas Neue'",fontSize:"clamp(40px,6vw,72px)",letterSpacing:6,color:"#f0ede6",lineHeight:1,marginBottom:52 }}>{children}</h2>;
}
function AdminInput({ label, value, onChange, placeholder, type="text", onKeyDown }) {
  return (
    <div style={{ marginBottom:16 }}>
      <div style={S.adminLabel}>{label}</div>
      <input type={type} style={S.adminSelect} value={value} onChange={onChange} placeholder={placeholder} onKeyDown={onKeyDown} />
    </div>
  );
}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = {
  app: { background:"#050507", color:"#f0ede6", minHeight:"100vh", fontFamily:"'Montserrat',sans-serif", fontWeight:300, position:"relative", cursor:"none", overflowX:"hidden" },
  cursor: { position:"fixed", width:8, height:8, background:"#c9a84c", borderRadius:"50%", pointerEvents:"none", zIndex:9999, transition:"transform 0.1s ease" },
  cursorRing: { position:"fixed", width:32, height:32, border:"1px solid rgba(201,168,76,0.4)", borderRadius:"50%", pointerEvents:"none", zIndex:9998, transition:"transform 0.15s ease, border-color 0.3s" },
  toast: { position:"fixed", bottom:36, right:36, background:"#0d0d10", border:"1px solid #c9a84c", padding:"14px 24px", fontSize:10, letterSpacing:3, color:"#c9a84c", textTransform:"uppercase", zIndex:1000, transition:"all 0.4s cubic-bezier(0.16,1,0.3,1)", boxShadow:"0 20px 60px rgba(0,0,0,0.5)" },
  nav: { position:"fixed", top:0, left:0, right:0, zIndex:100, display:"flex", alignItems:"center", justifyContent:"space-between", transition:"all 0.4s ease" },
  navLogo: { fontFamily:"'Bebas Neue'", fontSize:26, letterSpacing:8, background:"linear-gradient(135deg,#8a6c2a 0%,#c9a84c 50%,#e8c97a 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", border:"none", cursor:"pointer", padding:0 },
  navLinks: { display:"flex", gap:40 },
  navLink: { background:"none", border:"none", cursor:"pointer", fontSize:10, fontWeight:500, letterSpacing:3, textTransform:"uppercase", transition:"color 0.3s", position:"relative", padding:"4px 0" },
  navLinkUnderline: { position:"absolute", bottom:-4, left:0, right:0, height:1, background:"#c9a84c" },
  navIcon: { background:"none", border:"none", cursor:"pointer", fontSize:13, letterSpacing:2, color:"#9a9488", transition:"color 0.3s", padding:0, position:"relative" },
  cartBadge: { background:"#c9a84c", color:"#050507", borderRadius:"50%", fontSize:8, fontWeight:700, padding:"1px 5px", marginLeft:4 },
  overlay: { position:"fixed", inset:0, background:"rgba(5,5,7,0.7)", zIndex:200, transition:"opacity 0.3s", backdropFilter:"blur(4px)" },
  drawer: { position:"fixed", top:0, right:0, bottom:0, width:420, background:"#0d0d10", borderLeft:"1px solid #2a2a35", zIndex:201, display:"flex", flexDirection:"column", transition:"transform 0.4s cubic-bezier(0.16,1,0.3,1)" },
  adminPanel: { position:"fixed", top:0, right:0, bottom:0, width:500, background:"#0a0a0e", borderLeft:"1px solid rgba(201,168,76,0.15)", zIndex:201, display:"flex", flexDirection:"column", transition:"transform 0.4s cubic-bezier(0.16,1,0.3,1)", overflow:"hidden" },
  drawerHeader: { padding:"28px", borderBottom:"1px solid #2a2a35", display:"flex", justifyContent:"space-between", alignItems:"flex-start" },
  drawerTitle: { fontFamily:"'Bebas Neue'", fontSize:22, letterSpacing:5, color:"#f0ede6" },
  drawerClose: { background:"none", border:"1px solid #2a2a35", color:"#9a9488", cursor:"pointer", width:36, height:36, fontSize:12, transition:"all 0.3s" },
  adminHeader: { padding:"24px 28px", borderBottom:"1px solid rgba(201,168,76,0.15)", display:"flex", justifyContent:"space-between", alignItems:"flex-start", background:"rgba(201,168,76,0.02)" },
  adminTab: { background:"none", border:"none", cursor:"pointer", padding:"16px 12px", fontSize:9, letterSpacing:3, textTransform:"uppercase", fontFamily:"'Montserrat',sans-serif", transition:"color 0.3s", marginBottom:-1 },
  cartItem: { display:"flex", gap:16, padding:"20px 0", borderBottom:"1px solid #1c1c24", alignItems:"flex-start" },
  cartItemImg: { width:64, height:80, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  qtyBtn: { background:"none", border:"1px solid #2a2a35", color:"#9a9488", cursor:"pointer", width:28, height:28, fontSize:14, transition:"all 0.3s", display:"flex", alignItems:"center", justifyContent:"center" },
  statCard: { background:"rgba(201,168,76,0.04)", border:"1px solid rgba(201,168,76,0.1)", padding:"20px 16px", textAlign:"center" },
  formBox: { background:"#0d0d10", border:"1px solid #2a2a35", padding:"24px 20px", marginBottom:12 },
  adminLabel: { fontSize:9, letterSpacing:3, color:"#c9a84c", textTransform:"uppercase", marginBottom:8, display:"block" },
  adminSelect: { width:"100%", background:"#0d0d10", border:"none", borderBottom:"1px solid #2a2a35", padding:"10px 0", fontSize:12, color:"#f0ede6", letterSpacing:1, outline:"none", fontFamily:"'Montserrat',sans-serif", transition:"border-color 0.3s", marginBottom:4 },
  adminProductRow: { display:"flex", gap:14, padding:"14px 0", borderBottom:"1px solid #1c1c24", alignItems:"center" },
  adminProductThumb: { width:52, height:64, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  adminRowBtn: { background:"none", border:"1px solid #2a2a35", color:"#9a9488", cursor:"pointer", padding:"5px 14px", fontSize:9, letterSpacing:2, textTransform:"uppercase", transition:"all 0.3s" },
  cancelBtn: { background:"none", border:"1px solid #2a2a35", color:"#5a5650", cursor:"pointer", padding:"14px 24px", fontSize:9, letterSpacing:3, textTransform:"uppercase", fontFamily:"'Montserrat',sans-serif", transition:"all 0.3s" },
  hero: { height:"100vh", display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" },
  heroBg: { position:"absolute", inset:0, background:"radial-gradient(ellipse 80% 60% at 50% 40%,rgba(201,168,76,0.07) 0%,transparent 60%),radial-gradient(ellipse 40% 40% at 20% 80%,rgba(201,168,76,0.04) 0%,transparent 50%),linear-gradient(180deg,#050507 0%,#0a0a0e 50%,#050507 100%)" },
  heroGrid: { position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(201,168,76,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,0.03) 1px,transparent 1px)", backgroundSize:"80px 80px", WebkitMaskImage:"radial-gradient(ellipse 70% 70% at center,black 30%,transparent 100%)" },
  heroOrb: { position:"absolute", borderRadius:"50%", filter:"blur(120px)", pointerEvents:"none", background:"radial-gradient(circle,rgba(201,168,76,0.08) 0%,transparent 70%)" },
  heroContent: { position:"relative", textAlign:"center", zIndex:2, animation:"heroReveal 1.4s cubic-bezier(0.16,1,0.3,1) forwards" },
  heroEyebrow: { fontSize:10, letterSpacing:6, color:"#c9a84c", textTransform:"uppercase", marginBottom:28 },
  heroLogo: { fontFamily:"'Bebas Neue'", fontSize:"clamp(100px,18vw,180px)", letterSpacing:20, lineHeight:0.9, background:"linear-gradient(135deg,#8a6c2a 0%,#c9a84c 30%,#e8c97a 50%,#c9a84c 70%,#8a6c2a 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", filter:"drop-shadow(0 0 60px rgba(201,168,76,0.25))", marginBottom:12 },
  heroSlogan: { fontFamily:"'Cormorant Garamond',serif", fontSize:"clamp(18px,2.5vw,26px)", fontWeight:300, letterSpacing:10, color:"#9a9488", textTransform:"uppercase", marginBottom:52 },
  heroScroll: { position:"absolute", bottom:40, left:"50%", transform:"translateX(-50%)", display:"flex", flexDirection:"column", alignItems:"center", gap:10 },
  scrollLine: { width:1, height:56, background:"linear-gradient(180deg,#c9a84c 0%,transparent 100%)", animation:"scrollPulse 2s ease-in-out infinite" },
  marqueeWrap: { overflow:"hidden", borderTop:"1px solid #2a2a35", borderBottom:"1px solid #2a2a35", padding:"16px 0", background:"#0d0d10" },
  marqueeTrack: { display:"flex", gap:52, animation:"marquee 22s linear infinite", width:"max-content" },
  marqueeItem: { fontFamily:"'Bebas Neue'", fontSize:13, letterSpacing:5, color:"#5a5650", whiteSpace:"nowrap" },
  productsGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:2 },
  productCard: { background:"#0d0d10", position:"relative", overflow:"hidden" },
  productImg: { aspectRatio:"3/4", display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" },
  productBadge: { position:"absolute", top:16, left:16, fontSize:8, fontWeight:700, letterSpacing:2, textTransform:"uppercase", padding:"5px 12px", zIndex:4 },
  productInfo: { padding:"20px 24px 24px", borderTop:"1px solid #1c1c24" },
  sizeBtn: { background:"transparent", border:"1px solid #2a2a35", color:"#5a5650", cursor:"pointer", padding:"6px 14px", fontSize:9, letterSpacing:2, textTransform:"uppercase", transition:"all 0.3s", fontFamily:"'Montserrat',sans-serif" },
  addBtn: { width:38, height:38, background:"transparent", border:"1px solid #2a2a35", color:"#5a5650", fontSize:20, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.3s" },
  filterBtn: { padding:"8px 18px", border:"1px solid", cursor:"pointer", fontSize:9, letterSpacing:3, textTransform:"uppercase", fontFamily:"'Montserrat',sans-serif", transition:"all 0.3s" },
  searchInput: { background:"transparent", border:"none", borderBottom:"1px solid #2a2a35", padding:"8px 0", fontSize:11, color:"#9a9488", letterSpacing:1, outline:"none", width:220, fontFamily:"'Montserrat',sans-serif" },
  lookItem: { position:"relative", overflow:"hidden", cursor:"pointer" },
  lookOverlay: { position:"absolute", inset:0, background:"linear-gradient(180deg,transparent 40%,rgba(5,5,7,0.85) 100%)", opacity:0, transition:"opacity 0.4s", display:"flex", alignItems:"flex-end", padding:24, zIndex:2 },
};

// CSS animations injected
const styleEl = document.createElement("style");
styleEl.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Bebas+Neue&family=Montserrat:wght@200;300;400;500;600&display=swap');
  @keyframes heroReveal { from { opacity:0; transform:translateY(28px); } to { opacity:1; transform:translateY(0); } }
  @keyframes marquee { 0% { transform:translateX(0); } 100% { transform:translateX(-50%); } }
  @keyframes orbFloat { 0%,100% { transform:translate(-50%,-55%) scale(1); } 50% { transform:translate(-50%,-60%) scale(1.04); } }
  @keyframes scrollPulse { 0%,100% { opacity:0.3; } 50% { opacity:1; } }
  * { box-sizing:border-box; margin:0; padding:0; }
  ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-track { background:#050507; } ::-webkit-scrollbar-thumb { background:#2a2a35; }
  .look-item:hover .look-overlay { opacity:1 !important; }
  input[type=color]::-webkit-color-swatch-wrapper { padding:2px; } input[type=color]::-webkit-color-swatch { border:none; }
  select option { background:#0d0d10; color:#f0ede6; }
`;
document.head.appendChild(styleEl);

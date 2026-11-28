import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost/restaurant-booking";

const TABLES = [
  {
    id: "T-01",
    name: "Table 01 (Romantic Window)",
    seats: 2,
    price: 299,
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "T-02",
    name: "Table 02 (Cozy Lounge)",
    seats: 2,
    price: 349,
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "T-03",
    name: "Table 03 (Family Dining)",
    seats: 4,
    price: 499,
    img: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "T-04",
    name: "Table 04 (Garden Patio)",
    seats: 4,
    price: 599,
    img: "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "T-05",
    name: "Table 05 (Rooftop Candlelight)",
    seats: 6,
    price: 899,
    img: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "T-06",
    name: "Table 06 (Royal VIP Banquet)",
    seats: 8,
    price: 1199,
    img: "https://images.unsplash.com/photo-1592861956120-e524fc739696?auto=format&fit=crop&w=600&q=80",
  },
];

const FOOD_MENU = [
  {
    id: 1,
    name: "Royal Chicken Biryani",
    category: "Main Course",
    price: 320,
    rating: "4.9 ⭐",
    img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    name: "Paneer Tikka Masala",
    category: "Main Course",
    price: 280,
    rating: "4.8 ⭐",
    img: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    name: "Tandoori Chicken Kebab",
    category: "Starter",
    price: 260,
    rating: "4.9 ⭐",
    img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 4,
    name: "Butter Garlic Naan & Dal Makhani",
    category: "Combo",
    price: 240,
    rating: "4.7 ⭐",
    img: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 5,
    name: "Caramel Custard Pudding",
    category: "Dessert",
    price: 150,
    rating: "4.8 ⭐",
    img: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 6,
    name: "Virgin Blue Lagoon Mojito",
    category: "Drinks",
    price: 130,
    rating: "4.7 ⭐",
    img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
  },
];

export default function BookingDashboard({ user, onLogout, darkMode, setDarkMode }) {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("book"); // book | menu | history | map
  const [selectedTable, setSelectedTable] = useState(TABLES[0]);
  const [selectedFoods, setSelectedFoods] = useState([]);
  const [form, setForm] = useState({
    customer_name: user.name,
    phone: "",
    booking_date: new Date().toISOString().split("T")[0],
    booking_time: "20:00",
    guests: 2,
    payment_method: "UPI (GPay / PhonePe / Paytm)",
    upi_id: "",
  });

  const fetchBookings = async () => {
    try {
      const res = await axios.get(`${API_URL}/get_bookings.php?user_id=${user.id}`, { timeout: 2500 });
      if (Array.isArray(res.data)) {
        setBookings(res.data);
        return;
      }
    } catch (err) {}
    const local = JSON.parse(localStorage.getItem(`bookings_${user.id}`) || "[]");
    setBookings(local);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const toggleFood = (food) => {
    const exists = selectedFoods.find((f) => f.id === food.id);
    if (exists) {
      setSelectedFoods(selectedFoods.filter((f) => f.id !== food.id));
    } else {
      setSelectedFoods([...selectedFoods, food]);
    }
  };

  const foodTotal = selectedFoods.reduce((sum, item) => sum + item.price, 0);
  const grandTotal = selectedTable.price + foodTotal;

  const handleBook = async (e) => {
    e.preventDefault();
    const foodSummary = selectedFoods.length > 0
      ? ` + Foods: ${selectedFoods.map((f) => f.name).join(", ")}`
      : "";

    const newBooking = {
      id: Date.now(),
      user_id: user.id,
      customer_name: form.customer_name,
      phone: form.phone,
      booking_date: form.booking_date,
      booking_time: form.booking_time,
      guests: form.guests,
      table_type: selectedTable.name + foodSummary,
      table_no: selectedTable.id,
      payment_method: `${form.payment_method} (₹${grandTotal})`,
      table_img: selectedTable.img,
    };

    try {
      await axios.post(`${API_URL}/add_booking.php`, newBooking, { timeout: 2500 });
    } catch (err) {}

    const updated = [newBooking, ...bookings];
    setBookings(updated);
    localStorage.setItem(`bookings_${user.id}`, JSON.stringify(updated));
    alert(`✅ Booking Confirmed!\nTable: ${selectedTable.name}\nTotal Paid: ₹${grandTotal}`);
    setSelectedFoods([]);
    setActiveTab("history");
  };

  // Sundor Confirmation + MySQL & LocalStorage Delete
  const handleCancel = async (booking) => {
    const confirmCancel = window.confirm(
      `Apni ki nischit je "${booking.table_type}" (${booking.booking_date}) booking-ti cancel korte chan?`
    );
    if (!confirmCancel) return;

    try {
      await axios.post(`${API_URL}/delete_booking.php`, { id: booking.id }, { timeout: 2500 });
    } catch (err) {}

    const updated = bookings.filter((b) => b.id !== booking.id);
    setBookings(updated);
    localStorage.setItem(`bookings_${user.id}`, JSON.stringify(updated));
    alert("❌ Booking Cancelled Successfully!");
  };

  // Theme Colors
  const bg = darkMode ? "#0b1120" : "#f8fafc";
  const cardBg = darkMode ? "#1e293b" : "#ffffff";
  const text = darkMode ? "#f1f5f9" : "#0f172a";
  const subText = darkMode ? "#94a3b8" : "#64748b";
  const border = darkMode ? "#334155" : "#e2e8f0";
  const inputBg = darkMode ? "#0f172a" : "#f8fafc";

  return (
    <div style={{ minHeight: "100vh", background: bg, color: text, fontFamily: "'Segoe UI', sans-serif", transition: "0.3s" }}>
      {/* Top Navbar */}
      <header style={{ background: cardBg, borderBottom: `1px solid ${border}`, padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "28px" }}>🍽️</span>
          <div>
            <h2 style={{ margin: 0, fontSize: "20px" }}>Royal Spice Bistro</h2>
            <span style={{ fontSize: "12px", color: subText }}>Salt Lake, Sector V, Kolkata</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{ padding: "8px 14px", borderRadius: "20px", border: `1px solid ${border}`, background: inputBg, color: text, cursor: "pointer", fontWeight: "600" }}
          >
            {darkMode ? "☀️ Light" : "🌙 Night"}
          </button>
          <span style={{ fontSize: "14px", fontWeight: "600" }}>👤 {user.name}</span>
          <button
            onClick={onLogout}
            style={{ padding: "8px 16px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
          >
            Logout
          </button>
        </div>
      </header>

      <div style={{ maxWidth: "1150px", margin: "0 auto", padding: "25px 20px" }}>
        {/* Navigation Tabs */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
          {[
            { key: "book", label: "🪑 Book Table & Pay" },
            { key: "menu", label: `🍲 Food Menu (${selectedFoods.length} Selected)` },
            { key: "history", label: `📋 My Bookings (${bookings.length})` },
            { key: "map", label: "📍 Location Map" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: "12px 22px", borderRadius: "12px", border: "none", cursor: "pointer", fontWeight: "bold", fontSize: "15px",
                background: activeTab === tab.key ? "#f97316" : cardBg,
                color: activeTab === tab.key ? "#fff" : text,
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: TABLE WITH PHOTOS & PAYMENT */}
        {activeTab === "book" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))", gap: "25px" }}>
            {/* Left: Table Cards with HD Photos */}
            <div style={{ background: cardBg, border: `1px solid ${border}`, padding: "22px", borderRadius: "18px" }}>
              <h3 style={{ marginTop: 0 }}>1. Choose Your Table</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginTop: "15px" }}>
                {TABLES.map((t) => {
                  const isSelected = selectedTable.id === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => { setSelectedTable(t); setForm({ ...form, guests: t.seats }); }}
                      style={{
                        borderRadius: "14px", overflow: "hidden", cursor: "pointer", transition: "0.2s",
                        border: isSelected ? "2px solid #f97316" : `1px solid ${border}`,
                        background: isSelected ? (darkMode ? "#431407" : "#fff7ed") : inputBg,
                      }}
                    >
                      <img src={t.img} alt={t.name} style={{ width: "100%", height: "105px", objectFit: "cover" }} />
                      <div style={{ padding: "12px" }}>
                        <div style={{ fontWeight: "bold", fontSize: "14px", color: isSelected ? "#f97316" : text }}>{t.name}</div>
                        <div style={{ fontSize: "12px", color: subText, marginTop: "4px" }}>👥 {t.seats} Guests • <strong>₹{t.price}</strong></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Date, Time & Payment */}
            <div style={{ background: cardBg, border: `1px solid ${border}`, padding: "22px", borderRadius: "18px" }}>
              <h3 style={{ marginTop: 0 }}>2. Date, Time & Payment</h3>
              <form onSubmit={handleBook} style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "15px" }}>
                <input type="text" placeholder="Guest Name" required value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} style={{ padding: "12px", borderRadius: "10px", border: `1px solid ${border}`, background: inputBg, color: text }} />
                <input type="tel" placeholder="Mobile Number" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={{ padding: "12px", borderRadius: "10px", border: `1px solid ${border}`, background: inputBg, color: text }} />

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div>
                    <label style={{ fontSize: "12px", color: subText }}>Date</label>
                    <input type="date" required value={form.booking_date} onChange={(e) => setForm({ ...form, booking_date: e.target.value })} style={{ width: "100%", padding: "11px", borderRadius: "10px", border: `1px solid ${border}`, background: inputBg, color: text, boxSizing: "border-box" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: "12px", color: subText }}>Time</label>
                    <input type="time" required value={form.booking_time} onChange={(e) => setForm({ ...form, booking_time: e.target.value })} style={{ width: "100%", padding: "11px", borderRadius: "10px", border: `1px solid ${border}`, background: inputBg, color: text, boxSizing: "border-box" }} />
                  </div>
                </div>

                {/* Bill Summary */}
                <div style={{ padding: "14px", borderRadius: "12px", background: inputBg, border: `1px solid ${border}`, fontSize: "14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span>Table ({selectedTable.id}):</span>
                    <strong>₹{selectedTable.price}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", color: subText }}>
                    <span>Pre-ordered Food ({selectedFoods.length} items):</span>
                    <span>₹{foodTotal}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderTop: `1px solid ${border}`, paddingTop: "8px", fontSize: "16px", color: "#f97316" }}>
                    <strong>Total Payable:</strong>
                    <strong>₹{grandTotal}</strong>
                  </div>
                </div>

                {/* Payment Method */}
                <select
                  value={form.payment_method}
                  onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  style={{ padding: "12px", borderRadius: "10px", border: `1px solid ${border}`, background: inputBg, color: text }}
                >
                  <option value="UPI (GPay / PhonePe / Paytm)">UPI (GPay / PhonePe / Paytm)</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                  <option value="Pay at Restaurant">Pay at Restaurant</option>
                </select>

                {form.payment_method.includes("UPI") && (
                  <input
                    type="text"
                    placeholder="Enter UPI ID (e.g. aparna@okicici)"
                    required
                    value={form.upi_id}
                    onChange={(e) => setForm({ ...form, upi_id: e.target.value })}
                    style={{ padding: "11px", borderRadius: "10px", border: `1px solid ${border}`, background: inputBg, color: text }}
                  />
                )}

                <button type="submit" style={{ padding: "14px", background: "linear-gradient(135deg, #10b981, #059669)", color: "#fff", border: "none", borderRadius: "12px", fontSize: "16px", fontWeight: "bold", cursor: "pointer" }}>
                  Confirm & Pay ₹{grandTotal}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: FOOD ITEMS MENU */}
        {activeTab === "menu" && (
          <div style={{ background: cardBg, border: `1px solid ${border}`, padding: "25px", borderRadius: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h3 style={{ margin: 0 }}>🍲 Special Food Menu (Pre-order with Table)</h3>
                <p style={{ color: subText, fontSize: "14px", margin: "4px 0 0 0" }}>Food item select kore "Book Table & Pay" tab-e giye confirm korun</p>
              </div>
              {selectedFoods.length > 0 && (
                <button
                  onClick={() => setActiveTab("book")}
                  style={{ padding: "10px 18px", background: "#10b981", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "bold", cursor: "pointer" }}
                >
                  Proceed to Book (₹{foodTotal}) →
                </button>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "18px", marginTop: "20px" }}>
              {FOOD_MENU.map((food) => {
                const isAdded = selectedFoods.some((f) => f.id === food.id);
                return (
                  <div key={food.id} style={{ borderRadius: "16px", overflow: "hidden", background: inputBg, border: isAdded ? "2px solid #10b981" : `1px solid ${border}` }}>
                    <img src={food.img} alt={food.name} style={{ width: "100%", height: "160px", objectFit: "cover" }} />
                    <div style={{ padding: "16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#f97316", fontWeight: "bold" }}>
                        <span>{food.category}</span>
                        <span>{food.rating}</span>
                      </div>
                      <h4 style={{ margin: "6px 0", fontSize: "16px" }}>{food.name}</h4>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
                        <strong style={{ fontSize: "18px" }}>₹{food.price}</strong>
                        <button
                          onClick={() => toggleFood(food)}
                          style={{
                            padding: "8px 14px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "bold",
                            background: isAdded ? "#ef4444" : "#f97316", color: "#fff"
                          }}
                        >
                          {isAdded ? "Remove" : "+ Add Dish"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: MY BOOKINGS WITH EASY CANCEL */}
        {activeTab === "history" && (
          <div style={{ background: cardBg, border: `1px solid ${border}`, padding: "25px", borderRadius: "18px" }}>
            <h3 style={{ marginTop: 0 }}>📋 Your Confirmed Bookings</h3>
            {bookings.length === 0 ? (
              <p style={{ color: subText }}>No active bookings. Book your table now!</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "18px", marginTop: "16px" }}>
                {bookings.map((b) => (
                  <div key={b.id} style={{ borderRadius: "16px", overflow: "hidden", background: inputBg, border: `1px solid ${border}` }}>
                    <img
                      src={b.table_img || TABLES[0].img}
                      alt={b.table_type}
                      style={{ width: "100%", height: "130px", objectFit: "cover" }}
                    />
                    <div style={{ padding: "16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ background: "#dcfce7", color: "#166534", padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold" }}>
                          ✅ Confirmed
                        </span>
                        <span style={{ fontSize: "12px", color: subText }}>ID: #{String(b.id).slice(-4)}</span>
                      </div>
                      <h4 style={{ margin: "10px 0 6px 0", color: "#f97316" }}>{b.table_type}</h4>
                      <p style={{ margin: "4px 0", fontSize: "14px" }}>📅 {b.booking_date} at ⏰ {b.booking_time}</p>
                      <p style={{ margin: "4px 0", fontSize: "13px", color: subText }}>👤 {b.customer_name} • {b.guests} Guests</p>
                      <p style={{ margin: "4px 0 14px 0", fontSize: "13px", color: subText }}>💳 {b.payment_method}</p>

                      <button
                        onClick={() => handleCancel(b)}
                        style={{
                          width: "100%", padding: "10px", background: "rgba(239, 68, 68, 0.15)", color: "#ef4444",
                          border: "1px solid #ef4444", borderRadius: "10px", fontWeight: "bold", cursor: "pointer"
                        }}
                      >
                        🗑️ Cancel Reservation
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: LOCATION MAP */}
        {activeTab === "map" && (
          <div style={{ background: cardBg, border: `1px solid ${border}`, padding: "25px", borderRadius: "18px" }}>
            <h3 style={{ marginTop: 0 }}>📍 Find Royal Spice Bistro</h3>
            <p style={{ color: subText, marginBottom: "16px" }}>Plot EP & GP, Sector V, Bidhannagar, Kolkata • Open: 11:00 AM – 11:30 PM</p>
            <div style={{ borderRadius: "14px", overflow: "hidden", border: `1px solid ${border}` }}>
              <iframe
                title="Restaurant Location"
                src="https://www.openstreetmap.org/export/embed.html?bbox=88.4250%2C22.5680%2C88.4420%2C22.5800&layer=mapnik&marker=22.5740%2C88.4335"
                style={{ width: "100%", height: "380px", border: 0 }}
                loading="lazy"
              ></iframe>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import Auth from "./Auth";
import BookingDashboard from "./BookingDashboard";

function App() {
  const [user, setUser] = useState(null);
  const [darkMode, setDarkMode] = useState(true); // Default Night Mode

  useEffect(() => {
    const savedUser = localStorage.getItem("restaurant_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("restaurant_user");
    setUser(null);
  };

  return (
    <div>
      {!user ? (
        <Auth
          onLoginSuccess={(userData) => setUser(userData)}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      ) : (
        <BookingDashboard
          user={user}
          onLogout={handleLogout}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      )}
    </div>
  );
}

export default App;
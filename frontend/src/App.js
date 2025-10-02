import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { setupInterceptors } from "./services/apiClient";
import "./i18n";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ShopPage from "./pages/ShopPage";
import ProfilePage from "./pages/ProfilePage";
import ItemDetailsPage from "./pages/ItemDetailsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CartPage from "./pages/CartPage";
import Layout from "./components/Layout";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import OrderItemPage from "./pages/OrderItemPage";
import ContactPage from "./pages/ContactPage";
import ArtistPage from "./pages/ArtistPage";
import ArtistDetailsPage from "./pages/ArtistDetailsPage";
import AuctionListPage from "./pages/AuctionListPage";
import AuctionDetailsPage from "./pages/AuctionDetailsPage";
import AuctionFavoritesPage from "./pages/AuctionFavoritesPage";
// import other pages later...

function App() {
  const auth = useAuth();
  setupInterceptors(auth);

  return (
    <div className="overflow-auto scrollbar-none">
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route index element={<DashboardPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/item/get/:itemId" element={<ItemDetailsPage />} />
          <Route path="/artist/get/:artistId" element={<ArtistDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrderHistoryPage />} />
          <Route path="/orders/get/:orderId" element={<OrderItemPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/artists" element={<ArtistPage />}/>
          <Route path="/auctions" element={<AuctionListPage />}/>
          <Route path="/auctions/favorites" element={<ProtectedRoute><AuctionFavoritesPage /></ProtectedRoute>}/>
          <Route path="/auctions/:auctionId" element={<AuctionDetailsPage />}/>

        </Route>
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </Router>
    </div>
  );
}

export default App;

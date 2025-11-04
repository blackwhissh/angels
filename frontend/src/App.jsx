import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { setupInterceptors } from "./services/apiClient.jsx";
import { NotificationContainer } from "./components/Notification.jsx";
import "./i18n";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import ItemDetailsPage from "./pages/ItemDetailsPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import CartPage from "./pages/CartPage.jsx";
import Layout from "./components/Layout.jsx";
import OrderHistoryPage from "./pages/OrderHistoryPage.jsx";
import OrderItemPage from "./pages/OrderItemPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import ArtistPage from "./pages/ArtistPage.jsx";
import ArtistDetailsPage from "./pages/ArtistDetailsPage.jsx";
import AuctionListPage from "./pages/AuctionListPage.jsx";
import AuctionDetailsPage from "./pages/AuctionDetailsPage.jsx";
import AuctionFavoritesPage from "./pages/AuctionFavoritesPage.jsx";
import EmailVerificationPage from "./pages/EmailVerificationPage.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminProtectedRoute from "./components/AdminProtectedRoute.jsx";

function App() {
  const auth = useAuth();
  setupInterceptors(auth);

  return (
    <div className="overflow-auto">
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
            <Route path="/email-verification" element={<EmailVerificationPage />}/>
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />  
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
            <Route path="/admin/*" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
          </Route>
          
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<EmailVerificationPage />} />
        </Routes>
      </Router>
      <NotificationContainer />
    </div>
  );
}

export default App;

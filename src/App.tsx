import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import Index from "./pages/Index";
import Category from "./pages/Category";
import ProductDetail from "./pages/ProductDetail";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import Faq from "./pages/Faq";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import RefundPolicy from "./pages/RefundPolicy";
import ShippingPolicy from "./pages/ShippingPolicy";
import Contact from "./pages/Contact";
import ThankYou from "./pages/ThankYou";
import Search from "./pages/Search";
import Collection from "./pages/Collection";
import Finder from "./pages/Finder";
import Auth from "./pages/Auth";
import Grok from "./pages/Grok";
import AdminListings from "./pages/AdminListings";
import AdminProducts from "./pages/AdminProducts";
import AdminLayout from "./components/admin/AdminLayout";
import Overview from "./pages/admin/Overview";
import Picks from "./pages/admin/Picks";
import Catalog from "./pages/admin/Catalog";
import Runs from "./pages/admin/Runs";
import { Suppliers, Agents } from "./pages/admin/Suppliers";
import { Alerts, Activity } from "./pages/admin/Alerts";
import { Policies, Settings } from "./pages/admin/Policies";
import { useCartSync } from "./hooks/useCartSync";

const queryClient = new QueryClient();

const CartSync = () => {
  useCartSync();
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-24 bg-primary px-4 py-3 font-semibold text-primary-foreground focus:translate-y-0">
        Skip to content
      </a>
      <Toaster />
      <Sonner />
      <CartSync />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/category/:category" element={<Category />} />
          <Route path="/product/:handle" element={<ProductDetail />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/search" element={<Search />} />
          <Route path="/collections/:handle" element={<Collection />} />
          <Route path="/about" element={<About />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/find" element={<Finder />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/grok" element={<Grok />} />
          <Route path="/admin/listings" element={<AdminListings />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Overview />} />
            <Route path="picks" element={<Picks />} />
            <Route path="catalog" element={<Catalog />} />
            <Route path="runs" element={<Runs />} />
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="agents" element={<Agents />} />
            <Route path="alerts" element={<Alerts />} />
            <Route path="activity" element={<Activity />} />
            <Route path="policies" element={<Policies />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

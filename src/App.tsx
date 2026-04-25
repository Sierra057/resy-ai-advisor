import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import { DataProvider } from "@/context/DataContext";
import AskAIDrawer from "@/components/AskAIDrawer";
import Index from "./pages/Index";
import Restaurant from "./pages/Restaurant";
import Hits from "./pages/Hits";
import Collection from "./pages/Collection";
import Notify from "./pages/Notify";
import Account from "./pages/Account";
import ReservationConfirm from "./pages/ReservationConfirm";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <DataProvider>
        <AppProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/restaurant/:id" element={<Restaurant />} />
              <Route path="/hits" element={<Hits />} />
              <Route path="/collection/:id" element={<Collection />} />
              <Route path="/notify" element={<Notify />} />
              <Route path="/account" element={<Account />} />
              <Route path="/reservation/confirm" element={<ReservationConfirm />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <AskAIDrawer />
          </BrowserRouter>
        </AppProvider>
      </DataProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

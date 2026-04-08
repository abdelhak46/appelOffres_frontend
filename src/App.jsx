import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Accueil from "./pages/Accueil";
import Recherche from "./pages/Recherche";
import Statistiques from "./pages/Statistiques";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/"             element={<Accueil />} />
            <Route path="/recherche"    element={<Recherche />} />
            <Route path="/statistiques" element={<Statistiques />} />
            <Route path="*" element={
              <div className="not-found">
                <span className="not-found-code">404</span>
                <p>Page introuvable</p>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
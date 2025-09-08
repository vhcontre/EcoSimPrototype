import React, { useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import Simulator from "./pages/Simulator.jsx";
import { Toaster } from "./components/ui/toaster.jsx";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  useEffect(() => {
    // lightweight health check (optional)
    async function ping() {
      try {
        await axios.get(`${API}/`);
      } catch (e) {
        // silent, backend not required for mock prototype
        console.warn("Backend not reachable yet (ok for mock stage)");
      }
    }
    ping();
  }, []);

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Simulator />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;
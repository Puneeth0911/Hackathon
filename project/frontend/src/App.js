import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { Toaster } from 'sonner';
import { toast } from 'sonner';
import "./App.css";

// Components
import Landing from "./components/Landing";
import Evaluation from "./components/Evaluation";
import Dashboard from "./components/Dashboard";
import SkillManager from "./components/SkillManager";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/evaluate" element={<Evaluation />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/skills" element={<SkillManager />} />
          <Route path="*" element={<Landing />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
import { Routes, Route } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import AuthLayout from "./components/AuthLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import InputPanel from "./components/InputPanel";
import InvestigationShell from "./pages/InvestigationShell";
import DashboardOverview from "./pages/DashboardOverview";
import ModuleIntelPage from "./pages/ModuleIntelPage";
import ReportView from "./components/ReportView";
import ReportRedirect from "./pages/ReportRedirect";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/report/:id" element={<ReportRedirect />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/" element={<InputPanel />} />
          <Route path="/investigation/:id" element={<InvestigationShell />}>
            <Route index element={<DashboardOverview />} />
            <Route path="social" element={<ModuleIntelPage module="social" />} />
            <Route path="email" element={<ModuleIntelPage module="email" />} />
            <Route path="ip" element={<ModuleIntelPage module="ip" />} />
            <Route path="domain" element={<ModuleIntelPage module="domain" />} />
            <Route path="image" element={<ModuleIntelPage module="image" />} />
            <Route path="report" element={<ReportView />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

export default App;

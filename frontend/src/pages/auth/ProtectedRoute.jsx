import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("mis");
  const location = useLocation(); // <--- 1. Capture the exact URL they are trying to visit

  if (!isAuthenticated) {
    // 2. Pass that URL to the login page inside the 'state' object
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
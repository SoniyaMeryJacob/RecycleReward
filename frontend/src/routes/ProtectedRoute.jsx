import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const { user, token } = useSelector((state) => state.auth);

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const validRoles = ["admin", "resident", "partner"];

    return (
      <Navigate
        to={
          validRoles.includes(user.role) ? `/${user.role}/dashboard` : "/login"
        }
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;

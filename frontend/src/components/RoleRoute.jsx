import { Navigate } from "react-router-dom"

export default function RoleRoute({ roles, children }) {
  const role = localStorage.getItem("role")

  if (!roles.includes(role)) {
    return <Navigate to="/" replace />
  }

  return children
}

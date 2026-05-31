import { Navigate } from "react-router-dom";

export default function RutaAdmin({ children }) {

  const usuario = JSON.parse(
    localStorage.getItem("usuario")
  );

  if (!usuario) {
    return <Navigate to="/" />;
  }

  if (usuario.rol !== "admin") {
    return <Navigate to="/realizar-venta" />;
  }

  return children;
}
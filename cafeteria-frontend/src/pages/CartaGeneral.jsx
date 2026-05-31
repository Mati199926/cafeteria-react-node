import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { API_URL } from "../config";

function CartaGeneral() {
  const [categorias, setCategorias] = useState([]);
  const [productosPorCategoria, setProductosPorCategoria] = useState({});
  const [categoriaActiva, setCategoriaActiva] = useState(null);
  const refs = useRef({}); // Para medir altura real del contenido

  const cargarCategorias = async () => {
    try {
      const res = await axios.get(`${API_URL}/categorias`);
      setCategorias(res.data);
    } catch (err) {
      console.error("Error cargando categorías:", err);
    }
  };

  const cargarProductos = async () => {
    const productosData = {};
    for (let cat of categorias) {
      try {
        const res = await axios.get(`${API_URL}/productos/${cat.id}`);
        productosData[cat.id] = res.data;
      } catch (err) {
        console.error(`Error cargando productos de ${cat.nombre}:`, err);
        productosData[cat.id] = [];
      }
    }
    setProductosPorCategoria(productosData);
  };

  useEffect(() => {
    const cargarTodo = async () => {
      await cargarCategorias();
    };
    cargarTodo();
  }, []);

  useEffect(() => {
    if (categorias.length > 0) {
      cargarProductos();
    }
  }, [categorias]);

  const toggleCategoria = (id) => {
    setCategoriaActiva(categoriaActiva === id ? null : id);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.titulo}>📜 Carta General</h1>

      {categorias.map((cat) => {
        const isActive = categoriaActiva === cat.id;
        return (
          <div key={cat.id} style={styles.categoriaCard}>
            <div
              style={styles.categoriaHeader}
              onClick={() => toggleCategoria(cat.id)}
            >
              <h2 style={styles.nombreCategoria}>{cat.nombre}</h2>
              <span style={styles.icono}>{isActive ? "▲" : "▼"}</span>
            </div>

            <div
              ref={(el) => (refs.current[cat.id] = el)}
              style={{
                maxHeight: isActive
                  ? refs.current[cat.id]?.scrollHeight + "px"
                  : "0px",
                overflow: "hidden",
                transition: "max-height 0.4s ease",
              }}
            >
              <ul style={styles.listaProductos}>
                {productosPorCategoria[cat.id]?.length > 0 ? (
                  productosPorCategoria[cat.id].map((prod) => (
                    <li key={prod.id} style={styles.productoCard}>
                      <span style={styles.nombreProducto}>{prod.nombre}</span>
                      <span style={styles.precioProducto}>${prod.precio}</span>
                    </li>
                  ))
                ) : (
                  <li style={styles.productoCard}>No hay productos</li>
                )}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const styles = {
  container: {
    padding: "40px",
    maxWidth: "900px",
    margin: "0 auto",
    fontFamily: "Arial, sans-serif",
  },
  titulo: {
    textAlign: "center",
    marginBottom: "30px",
    color: "#b30000",
  },
  categoriaCard: {
    marginBottom: "20px",
    border: "1px solid #ddd",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  categoriaHeader: {
    backgroundColor: "#b30000",
    color: "white",
    padding: "15px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    cursor: "pointer",
  },
  nombreCategoria: {
    margin: 0,
    fontSize: "20px",
  },
  icono: {
    fontSize: "18px",
  },
  listaProductos: {
    listStyle: "none",
    margin: 0,
    padding: "10px 20px",
    backgroundColor: "#fff4f4",
  },
  productoCard: {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 0",
    borderBottom: "1px solid #eee",
  },
  nombreProducto: {
    fontWeight: "bold",
    color: "#333",
  },
  precioProducto: {
    color: "#b30000",
  },
};

export default CartaGeneral;
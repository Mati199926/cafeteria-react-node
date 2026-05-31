import { useEffect, useState } from "react";
import axios from "axios";
import "./VentaAdmin.css";
import { API_URL } from "../config";

export default function VentaAdmin() {

  const usuario = JSON.parse(localStorage.getItem("usuario"));

  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
  const [carrito, setCarrito] = useState([]);

  const [mostrarPago, setMostrarPago] = useState(false);

  // ✅ NUEVO
  const [ventaExitosa, setVentaExitosa] = useState(false);

  // =========================================
  // CARGAR CATEGORÍAS
  // =========================================

  useEffect(() => {

    axios
      .get(`${API_URL}/categorias`)
      .then((res) => setCategorias(res.data));

  }, []);

  // =========================================
  // CARGAR PRODUCTOS
  // =========================================

  const cargarProductos = (idCategoria) => {

    setCategoriaSeleccionada(idCategoria);

    axios
      .get(`${API_URL}/productos/${idCategoria}`)
      .then((res) => setProductos(res.data));
  };

  // =========================================
  // AGREGAR AL CARRITO
  // =========================================

  const agregarAlCarrito = (producto) => {

    const existe = carrito.find(
      (p) => p.id === producto.id
    );

    if (existe) {

      setCarrito(

        carrito.map((p) =>

          p.id === producto.id
            ? {
                ...p,
                cantidad: p.cantidad + 1
              }
            : p
        )
      );

    } else {

      setCarrito([
        ...carrito,
        {
          ...producto,
          cantidad: 1
        }
      ]);
    }
  };

  // =========================================
  // QUITAR DEL CARRITO
  // =========================================

  const quitarDelCarrito = (id) => {

    setCarrito(

      carrito.filter((p) => p.id !== id)
    );
  };

  // =========================================
  // TOTAL
  // =========================================

  const total = carrito.reduce(

    (acc, item) =>

      acc + item.precio * item.cantidad,

    0
  );

  // =========================================
  // IMPRIMIR FACTURA
  // =========================================

  const imprimirFactura = () => {

    const ventana = window.open(
      "",
      "PRINT",
      "height=600,width=350"
    );

    ventana.document.write(`

      <html>

        <head>

          <title>Ticket</title>

          <style>

            body {
              font-family: monospace;
              padding: 10px;
              width: 250px;
            }

            h2, h3, p {
              text-align: center;
              margin: 5px 0;
            }

            .line {
              border-top: 1px dashed black;
              margin: 10px 0;
            }

            .item {
              display: flex;
              justify-content: space-between;
              font-size: 12px;
            }

          </style>

        </head>

        <body>

          <h2>Rokko casa de helados</h2>

          <p>Venta</p>

          <p>${new Date().toLocaleString()}</p>

          <p>
            Empleado: ${usuario.nombre}
          </p>

          <div class="line"></div>

          ${carrito.map(item => `

            <div class="item">

              <span>
                ${item.nombre} x${item.cantidad}
              </span>

              <span>
                $${item.precio * item.cantidad}
              </span>

            </div>

          `).join("")}

          <div class="line"></div>

          <h3>Total: $${total}</h3>

          <p>Método: Efectivo</p>

          <div class="line"></div>

          <p>¡Gracias por tu compra!</p>

        </body>

      </html>
    `);

    ventana.document.close();

    setTimeout(() => {
      ventana.print();
    }, 500);
  };

  // =========================================
  // PAGO EFECTIVO
  // =========================================

  const pagarEfectivo = async () => {

    await axios.post(
        `${API_URL}/ventas`,
      {
        carrito,
        total,
        metodo_pago: "Efectivo",
        id_usuario: usuario.id
      }
    );

    imprimirFactura();

    setCarrito([]);
  };

  // =========================================
  // CONFIRMAR TRANSFERENCIA
  // =========================================

  const confirmarTransferencia = async () => {

    await axios.post(
  `${API_URL}/ventas`,
  {
    carrito,
    total,
    metodo_pago: "Transferencia",
    id_usuario: usuario.id
  }
);

    // ✅ CERRAR MODAL TRANSFERENCIA
    setMostrarPago(false);

    // ✅ MOSTRAR MODAL ÉXITO
    setVentaExitosa(true);

    // ✅ LIMPIAR CARRITO
    setCarrito([]);
  };

  // =========================================
  // WHATSAPP
  // =========================================

  const enviarWhatsApp = () => {

    const texto =
      `Hola! Te envío el comprobante de transferencia por $${total}`;

    const url =
      `https://wa.me/?text=${encodeURIComponent(texto)}`;

    window.open(url, "_blank");
  };

  // =========================================
  // RENDER
  // =========================================

  return (

    <div className="venta-container">

      <h1 className="venta-title">
        🛒 Realizar Venta
      </h1>

      <div className="venta-layout">

        {/* ================================= */}
        {/* IZQUIERDA */}
        {/* ================================= */}

        <div className="venta-productos">

          <h2>Categorías</h2>

          <div className="categorias">

            {categorias.map((cat) => (

              <button
                key={cat.id}

                className={`categoria-btn ${
                  categoriaSeleccionada === cat.id
                    ? "activa"
                    : ""
                }`}

                onClick={() =>
                  cargarProductos(cat.id)
                }
              >

                {cat.nombre}

              </button>
            ))}

          </div>

          <h2>Productos</h2>

          <div className="productos-grid">

            {productos.map((prod) => (

              <div
                key={prod.id}
                className="producto-card"
              >

                <h4>{prod.nombre}</h4>

                <p>${prod.precio}</p>

                <button
                  onClick={() =>
                    agregarAlCarrito(prod)
                  }
                >
                  Agregar
                </button>

              </div>
            ))}

          </div>

        </div>

        {/* ================================= */}
        {/* DERECHA */}
        {/* ================================= */}

        <div className="venta-carrito">

          <h2>🧾 Carrito</h2>

          {carrito.length === 0 && (
            <p>No hay productos</p>
          )}

          {carrito.map((item) => (

            <div
              key={item.id}
              className="carrito-item"
            >

              <div>
                {item.nombre} x{item.cantidad}
              </div>

              <div>

                ${item.precio * item.cantidad}

                <button
                  onClick={() =>
                    quitarDelCarrito(item.id)
                  }
                >
                  X
                </button>

              </div>

            </div>
          ))}

          <h3>Total: ${total}</h3>

          {carrito.length > 0 && (

            <>

              <button
                className="pagar-btn"
                onClick={pagarEfectivo}
              >
                💵 Efectivo
              </button>

              <button
                className="pagar-btn"
                onClick={() =>
                  setMostrarPago(true)
                }
              >
                💳 Transferencia
              </button>

            </>
          )}

        </div>

      </div>

      {/* ================================= */}
      {/* MODAL TRANSFERENCIA */}
      {/* ================================= */}

      {mostrarPago && (

        <div className="modal-overlay">

          <div className="modal">

            <h3>Transferencia</h3>

            <p>
              <b>Alias:</b>
              {" "}
              rokkocasadehelados.mp
            </p>

            <p>
              <b>CBU:</b>
              {" "}
              0000003100000000000000
            </p>

            <p>
              📱 Enviar comprobante:
            </p>

            <button onClick={enviarWhatsApp}>
              WhatsApp
            </button>

            <div className="modal-buttons">

              <button
                onClick={confirmarTransferencia}
              >
                Ya transferí
              </button>

              <button
                onClick={() =>
                  setMostrarPago(false)
                }
              >
                Cancelar
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ================================= */}
      {/* MODAL PAGO EXITOSO */}
      {/* ================================= */}

      {ventaExitosa && (

        <div className="modal-overlay">

          <div
            className="modal"
            style={{
              textAlign: "center",
              maxWidth: "400px"
            }}
          >

            {/* CHECK VERDE */}

            <div
              style={{
                width: "90px",
                height: "90px",

                borderRadius: "50%",

                background: "#00a650",

                margin: "0 auto 20px auto",

                display: "flex",

                alignItems: "center",

                justifyContent: "center",

                fontSize: "45px",

                color: "white",

                boxShadow:
                  "0 0 30px rgba(0,166,80,0.4)"
              }}
            >
              ✓
            </div>

            {/* TEXTO */}

            <h2
              style={{
                color: "#00a650",
                marginBottom: "10px"
              }}
            >
              Pago aprobado
            </h2>

            <p
              style={{
                color: "#666",
                marginBottom: "20px"
              }}
            >
              Tu transferencia fue registrada correctamente
            </p>

            {/* DETALLES */}

            <div
              style={{
                background: "#f5f5f5",

                padding: "15px",

                borderRadius: "12px",

                marginBottom: "20px"
              }}
            >

             

              <p>
                <b>Método:</b> Transferencia
              </p>

              <p>
                <b>Fecha:</b>{" "}
                {new Date().toLocaleString()}
              </p>

            </div>

            {/* BOTÓN */}

            <button
              className="pagar-btn"

              onClick={() =>
                setVentaExitosa(false)
              }
            >
              Finalizar
            </button>

          </div>

        </div>
      )}

    </div>
  );
}
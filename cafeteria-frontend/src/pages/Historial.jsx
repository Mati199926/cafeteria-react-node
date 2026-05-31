import React from "react";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../config";

function Historial() {

  const [ventas, setVentas] = useState([]);
  const [fecha, setFecha] = useState("");
  const [horaDesde, setHoraDesde] = useState("");
  const [horaHasta, setHoraHasta] = useState("");
  const [usuario, setUsuario] = useState("");
  const [empleados, setEmpleados] = useState([]);

  const cargarHistorial = () => {

    let url = `${API_URL}/historial?`;
    const params = [];

    if (fecha) params.push("fecha=" + fecha);
    if (horaDesde) params.push("horaDesde=" + horaDesde);
    if (horaHasta) params.push("horaHasta=" + horaHasta);
    if (usuario) params.push("usuario=" + usuario);

    url += params.join("&");

    axios.get(url)
      .then((res) => setVentas(res.data))
      .catch((err) => console.log(err));

  };

  const cargarEmpleados = () => {
    axios.get(`${API_URL}/admin/empleados`)
      .then((res) => setEmpleados(res.data))
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    cargarHistorial();
    cargarEmpleados();
  }, []);

  // 🖨️ IMPRIMIR
  const imprimir = () => {
    window.print();
  };

  // 📄 DESCARGAR CSV
  const descargarCSV = () => {

    let csv = "Fecha,Hora,Total,Metodo,Usuario\n";

    ventas.forEach(v => {
      const fechaObj = new Date(v.fecha);

      const fila = [
        fechaObj.toLocaleDateString(),
        fechaObj.toLocaleTimeString(),
        v.total,
        v.metodo_pago,
        v.usuario
      ];

      csv += fila.join(",") + "\n";
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "historial_ventas.csv";
    a.click();

    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.background}>

      {/* 🎨 ESTILOS DE IMPRESIÓN */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }

          table, table * {
            visibility: visible;
          }

          table {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>

      <div style={styles.card}>

        <h2 style={styles.title}>📋 Historial de Ventas</h2>

        <div style={styles.filtroContainer}>

          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            style={styles.input}
          />

          <input
            type="time"
            value={horaDesde}
            onChange={(e) => setHoraDesde(e.target.value)}
            style={styles.input}
          />

          <input
            type="time"
            value={horaHasta}
            onChange={(e) => setHoraHasta(e.target.value)}
            style={styles.input}
          />

          <select
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            style={styles.input}
          >
            <option value="">Todos los usuarios</option>

            {empleados.map(emp => (
              <option key={emp.id} value={emp.nombre}>
                {emp.nombre}
              </option>
            ))}
          </select>

          <button onClick={cargarHistorial} style={styles.button}>
            Filtrar
          </button>

          {/* 🖨️ IMPRIMIR */}
          <button onClick={imprimir} style={styles.button}>
            Imprimir
          </button>

          {/* 📄 CSV */}
          <button onClick={descargarCSV} style={styles.button}>
            Descargar CSV
          </button>

        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Fecha</th>
                <th style={styles.th}>Hora</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Método</th>
                <th style={styles.th}>Usuario</th>
              </tr>
            </thead>

            <tbody>
              {ventas.map(v => {

                const fechaObj = new Date(v.fecha);

                return (
                  <tr key={v.id} style={styles.tr}>
                    <td style={styles.td}>
                      {fechaObj.toLocaleDateString()}
                    </td>

                    <td style={styles.td}>
                      {fechaObj.toLocaleTimeString()}
                    </td>

                    <td style={styles.td}>${v.total}</td>
                    <td style={styles.td}>{v.metodo_pago}</td>
                    <td style={styles.td}>{v.usuario}</td>
                  </tr>
                );

              })}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

const styles = {
  background: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #b30000, #ff4d4d)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px"
  },
  card: {
    backgroundColor: "white",
    borderRadius: "20px",
    padding: "40px",
    width: "100%",
    maxWidth: "1100px",
    boxShadow: "0 15px 40px rgba(0,0,0,0.25)"
  },
  title: {
    marginBottom: "25px",
    color: "#b30000"
  },
  filtroContainer: {
    display: "flex",
    gap: "15px",
    marginBottom: "25px",
    alignItems: "center",
    flexWrap: "wrap"
  },
  input: {
    padding: "10px 15px",
    borderRadius: "10px",
    border: "1px solid #ddd",
    fontSize: "15px"
  },
  button: {
    padding: "10px 20px",
    backgroundColor: "#b30000",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse"
  },
  th: {
    backgroundColor: "#b30000",
    color: "white",
    padding: "12px",
    textAlign: "left"
  },
  tr: {
    transition: "0.2s"
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #eee"
  }
};

export default Historial;
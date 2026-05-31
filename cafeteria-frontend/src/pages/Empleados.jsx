import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL } from "../config";

export default function Empleados() {

  const [empleados, setEmpleados] = useState([]);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("empleado");

  // 🔹 Usuario logueado
  const usuarioLogueado = JSON.parse(
    localStorage.getItem("usuario")
  );

  // =====================================
  // OBTENER EMPLEADOS
  // =====================================

  const obtenerEmpleados = async () => {

    const res = await axios.get(
      `${API_URL}/admin/usuarios`
    );

    setEmpleados(res.data);
  };

  useEffect(() => {
    obtenerEmpleados();
  }, []);

  // =====================================
  // CREAR EMPLEADO
  // =====================================

  const crearEmpleado = async () => {

    if (!nombre || !email || !password) {

      alert("Completa todos los campos");

      return;
    }

    await axios.post(
      `${API_URL}/admin/usuarios`,
      {
        nombre,
        email,
        password,
        rol
      }
    );

    setNombre("");
    setEmail("");
    setPassword("");
    setRol("empleado");

    obtenerEmpleados();
  };

  // =====================================
  // ACTUALIZAR EMPLEADO
  // =====================================

  const actualizarEmpleado = async (emp) => {

    if (usuarioLogueado?.id === emp.id) {

      alert("No podés cambiar tu propio rol");

      return;
    }

    await axios.put(
      `${API_URL}/admin/usuarios/${emp.id}`,
      {
        nombre: emp.nombre,
        email: emp.email,
        rol: emp.rol
      }
    );

    obtenerEmpleados();
  };

  // =====================================
  // ELIMINAR EMPLEADO
  // =====================================

  const eliminarEmpleado = async (id) => {

    if (!confirm("¿Eliminar empleado?")) return;

    await axios.delete(
      `${API_URL}/admin/usuarios/${id}`
    );

    obtenerEmpleados();
  };

  // =====================================
  // RENDER
  // =====================================

  return (

    <div style={styles.container}>

      <div style={styles.overlay}></div>

      <div style={styles.content}>

        <h1 style={styles.title}>
          👥 Gestión de Empleados
        </h1>

        <p style={styles.subtitle}>
          Administración de usuarios y permisos
        </p>

        {/* ================================= */}
        {/* FORMULARIO */}
        {/* ================================= */}

        <div style={styles.form}>

          <input
            style={styles.input}
            placeholder="Nombre"
            value={nombre}
            onChange={(e) =>
              setNombre(e.target.value)
            }
          />

          <input
            style={styles.input}
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <select
            style={styles.input}
            value={rol}
            onChange={(e) =>
              setRol(e.target.value)
            }
          >
            <option value="empleado">
              Empleado
            </option>

            <option value="admin">
              Admin
            </option>
          </select>

          <button
            style={styles.primaryBtn}
            onClick={crearEmpleado}
          >
            Crear usuario
          </button>

        </div>

        {/* ================================= */}
        {/* LISTA */}
        {/* ================================= */}

        <h2 style={styles.sectionTitle}>
          Usuarios registrados
        </h2>

        {empleados.map((emp) => {

          const esUsuarioActual =
            usuarioLogueado?.id === emp.id;

          return (

            <div
              key={emp.id}
              style={styles.card}
            >

              {/* NOMBRE */}

              <input
                style={styles.input}
                value={emp.nombre}
                onChange={(e) =>
                  setEmpleados(

                    empleados.map((u) =>

                      u.id === emp.id
                        ? {
                            ...u,
                            nombre: e.target.value
                          }
                        : u
                    )
                  )
                }
              />

              {/* EMAIL */}

              <input
                style={styles.input}
                value={emp.email}
                onChange={(e) =>
                  setEmpleados(

                    empleados.map((u) =>

                      u.id === emp.id
                        ? {
                            ...u,
                            email: e.target.value
                          }
                        : u
                    )
                  )
                }
              />

              {/* ROL */}

              <select
                style={styles.input}
                value={emp.rol}

                disabled={esUsuarioActual}

                onChange={(e) =>
                  setEmpleados(

                    empleados.map((u) =>

                      u.id === emp.id
                        ? {
                            ...u,
                            rol: e.target.value
                          }
                        : u
                    )
                  )
                }
              >

                <option value="empleado">
                  Empleado
                </option>

                <option value="admin">
                  Admin
                </option>

              </select>

              {/* BOTÓN GUARDAR */}

              <button
                style={styles.primaryBtn}

                onClick={() =>
                  actualizarEmpleado(emp)
                }

                disabled={esUsuarioActual}
              >
                Guardar
              </button>

              {/* BOTÓN ELIMINAR */}

              <button
                style={styles.secondaryBtn}

                onClick={() =>
                  eliminarEmpleado(emp.id)
                }
              >
                Eliminar
              </button>

              {/* MENSAJE */}

              {esUsuarioActual && (

                <span style={styles.warning}>

                  No podés cambiar tu propio rol

                </span>

              )}

            </div>
          );
        })}

      </div>

    </div>
  );
}

// =====================================
// ESTILOS
// =====================================

const styles = {

  // CONTENEDOR PRINCIPAL

  container: {

    minHeight: "100vh",

    width: "100%",

    padding: "40px",

    backgroundImage:
      'url("https://images.unsplash.com/photo-1509042239860-f550ce710b93")',

    backgroundSize: "cover",

    backgroundPosition: "center",

    position: "relative",

    display: "flex",

    justifyContent: "center",

    alignItems: "flex-start",

    fontFamily: "Segoe UI, sans-serif"
  },

  // OVERLAY OSCURO

  overlay: {

    position: "absolute",

    inset: 0,

    backdropFilter: "blur(8px)",

    background: "rgba(120,0,0,0.6)"
  },

  // CONTENIDO

  content: {

    position: "relative",

    zIndex: 2,

    width: "100%",

    maxWidth: "1200px",

    background: "rgba(255,255,255,0.95)",

    borderRadius: "22px",

    padding: "40px",

    boxShadow: "0 25px 60px rgba(0,0,0,0.35)"
  },

  // TITULOS

  title: {

    fontSize: "34px",

    color: "#b30000",

    marginBottom: "5px"
  },

  subtitle: {

    color: "#666",

    marginBottom: "35px"
  },

  sectionTitle: {

    color: "#b30000",

    marginBottom: "20px"
  },

  // FORMULARIO

  form: {

    display: "flex",

    gap: "12px",

    marginBottom: "40px",

    flexWrap: "wrap"
  },

  // TARJETAS

  card: {

    display: "flex",

    gap: "12px",

    marginBottom: "18px",

    alignItems: "center",

    background: "#fafafa",

    padding: "18px",

    borderRadius: "16px",

    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",

    flexWrap: "wrap"
  },

  // INPUTS

  input: {

    padding: "14px",

    borderRadius: "10px",

    border: "1px solid #ddd",

    fontSize: "14px",

    minWidth: "220px",

    flex: 1
  },

  // BOTÓN PRINCIPAL

  primaryBtn: {

    padding: "14px 20px",

    background:
      "linear-gradient(135deg,#b30000,#ff1a1a)",

    color: "white",

    border: "none",

    borderRadius: "10px",

    fontWeight: "bold",

    cursor: "pointer",

    transition: "0.3s"
  },

  // BOTÓN SECUNDARIO

  secondaryBtn: {

    padding: "14px 20px",

    background: "white",

    border: "2px solid #b30000",

    color: "#b30000",

    borderRadius: "10px",

    fontWeight: "bold",

    cursor: "pointer"
  },

  // MENSAJE

  warning: {

    color: "red",

    fontSize: "12px",

    width: "100%"
  }
};
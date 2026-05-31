require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();

app.use(cors());
app.use(express.json());

// 🔌 Conexión a MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect((err) => {
  if (err) {
    console.error("Error de conexión:", err);
  } else {
    console.log("Conectado a MySQL 🔥");
  }
});

// 🔎 Ruta raíz
app.get("/", (req, res) => {
  res.send("Backend funcionando 🚀");
});


// =============================
// 🔐 LOGIN
// =============================
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM usuarios WHERE email = ? AND password = ?";

  db.query(sql, [email, password], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.length > 0) {
      res.json({
        message: "Login correcto",
        usuario: result[0]
      });
    } else {
      res.status(401).json({ message: "Credenciales incorrectas" });
    }
  });
});

// =============================
// 👨‍💼 OBTENER EMPLEADOS
// =============================
app.get("/admin/empleados", (req, res) => {

  const sql = `
    SELECT id, nombre, rol
    FROM usuarios
    ORDER BY nombre
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });

});


// obtener empleados
app.get("/admin/usuarios", (req,res)=>{

  db.query("SELECT id,nombre,email,rol FROM usuarios",(err,result)=>{

    if(err) return res.status(500).json(err);

    res.json(result);

  });

});

//crear usuarios
app.post("/admin/usuarios",(req,res)=>{

  const {nombre,email,password,rol} = req.body;

  const sql = `
  INSERT INTO usuarios (nombre,email,password,rol)
  VALUES (?,?,?,?)
  `;

  db.query(sql,[nombre,email,password,rol],(err)=>{

    if(err) return res.status(500).json(err);

    res.json({message:"Usuario creado"});

  });

});

//actualizar usuarios
app.put("/admin/usuarios/:id",(req,res)=>{

  const {id} = req.params;
  const {nombre,email,rol} = req.body;

  const sql = `
  UPDATE usuarios
  SET nombre=?,email=?,rol=?
  WHERE id=?
  `;

  db.query(sql,[nombre,email,rol,id],(err)=>{

    if(err) return res.status(500).json(err);

    res.json({message:"Usuario actualizado"});

  });

});

//eliminar usuario
app.delete("/admin/usuarios/:id",(req,res)=>{

  const {id} = req.params;

  db.query("DELETE FROM usuarios WHERE id=?",[id],(err)=>{

    if(err) return res.status(500).json(err);

    res.json({message:"Usuario eliminado"});

  });

});


// =============================
// 📂 CATEGORÍAS
// =============================
app.get("/categorias", (req, res) => {
  db.query("SELECT * FROM categorias", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// =============================
// 👑 CATEGORÍAS (ADMIN)
// =============================

// ➕ Crear categoría
app.post("/admin/categorias", (req, res) => {

  const { nombre } = req.body;

  const sql = `
    INSERT INTO categorias (nombre)
    VALUES (?)
  `;

  db.query(sql, [nombre], (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Categoría creada correctamente" });
  });

});


// 🗑 Eliminar categoría
app.delete("/admin/categorias/:id", (req, res) => {

  const { id } = req.params;

  const sql = `
    DELETE FROM categorias
    WHERE id = ?
  `;

  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);

    res.json({ message: "Categoría eliminada correctamente" });
  });

});

// =============================
// 🛍 PRODUCTOS (CLIENTE)
// =============================
app.get("/productos/:id_categoria", (req, res) => {
  const { id_categoria } = req.params;

  const sql = `
    SELECT * FROM productos 
    WHERE id_categoria = ? 
    AND activo = true
  `;

  db.query(sql, [id_categoria], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});


// =============================
// 👑 PRODUCTOS (ADMIN)
// =============================

// 📦 Obtener TODOS los productos
app.get("/admin/productos", (req, res) => {
  const sql = `
    SELECT p.id, p.nombre, p.precio, p.id_categoria,
           c.nombre AS categoria,
           p.activo
    FROM productos p
    JOIN categorias c ON p.id_categoria = c.id
    ORDER BY p.id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// ➕ Crear producto
app.post("/admin/productos", (req, res) => {
  const { nombre, precio, id_categoria } = req.body;

  const sql = `
    INSERT INTO productos (nombre, precio, id_categoria, activo)
    VALUES (?, ?, ?, true)
  `;

  db.query(sql, [nombre, precio, id_categoria], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Producto creado correctamente" });
  });
});

// ✏️ Editar producto
app.put("/admin/productos/:id", (req, res) => {
  const { id } = req.params;
  const { nombre, precio, id_categoria } = req.body;

  const sql = `
    UPDATE productos
    SET nombre = ?, precio = ?, id_categoria = ?
    WHERE id = ?
  `;

  db.query(sql, [nombre, precio, id_categoria, id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Producto actualizado correctamente" });
  });
});

// 🗑 Desactivar producto (soft delete)
app.delete("/admin/productos/:id", (req, res) => {
  const { id } = req.params;

  const sql = `
    UPDATE productos
    SET activo = false
    WHERE id = ?
  `;

  db.query(sql, [id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Producto desactivado correctamente" });
  });
});


// =============================
// 🧾 CREAR VENTA
// =============================
// =============================
// 🧾 CREAR VENTA (VERSIÓN CORREGIDA)
// =============================
app.post("/ventas", (req, res) => {
  const { carrito, total, metodo_pago, id_usuario } = req.body;

  if (!carrito || carrito.length === 0) {
    return res.status(400).json({ message: "Carrito vacío" });
  }

  if (!metodo_pago) {
    return res.status(400).json({ message: "Método de pago requerido" });
  }

  const sqlVenta = `
    INSERT INTO ventas (total, metodo_pago, id_usuario, fecha)
    VALUES (?, ?, ?, NOW())
  `;

  db.query(sqlVenta, [total, metodo_pago, id_usuario], (err, result) => {
    if (err) {
      console.error("Error insert venta:", err);
      return res.status(500).json(err);
    }

    const idVenta = result.insertId;

    // Insertamos cada detalle uno por uno (más seguro)
    let errores = false;

    carrito.forEach(item => {
      const cantidad = item.cantidad ? Number(item.cantidad) : 1;
      const subtotal = Number(item.precio) * cantidad;

      const sqlDetalle = `
        INSERT INTO detalle_venta (id_venta, id_producto, cantidad, subtotal)
        VALUES (?, ?, ?, ?)
      `;

      db.query(
        sqlDetalle,
        [idVenta, item.id, cantidad, subtotal],
        (errDetalle) => {
          if (errDetalle) {
            console.error("Error insert detalle:", errDetalle);
            errores = true;
          }
        }
      );
    });

    if (errores) {
      return res.status(500).json({ message: "Error en detalle de venta" });
    }

    res.json({ message: "Venta guardada correctamente" });
  });
});


// =============================
// 📊 BALANCE CON FILTRO
// =============================
app.get("/admin/balance", (req, res) => {

  const { desde, hasta } = req.query;

  const filtroFecha = (desde && hasta)
    ? `WHERE fecha BETWEEN '${desde}' AND '${hasta} 23:59:59'`
    : "";

  const balance = {};

  const totalQuery = `
    SELECT SUM(total) as total_general
    FROM ventas
    ${filtroFecha}
  `;

  db.query(totalQuery, (err, result) => {
    if (err) return res.status(500).json(err);

    balance.total_general = result[0].total_general || 0;

    const metodoQuery = `
      SELECT metodo_pago, SUM(total) as total
      FROM ventas
      ${filtroFecha}
      GROUP BY metodo_pago
    `;

    db.query(metodoQuery, (err2, result2) => {
      if (err2) return res.status(500).json(err2);

      balance.por_metodo = result2;

      const diarioQuery = `
        SELECT DATE(fecha) as fecha, SUM(total) as total
        FROM ventas
        ${filtroFecha}
        GROUP BY DATE(fecha)
        ORDER BY fecha
      `;

      db.query(diarioQuery, (err3, result3) => {
        if (err3) return res.status(500).json(err3);

        balance.por_dia = result3;

        res.json(balance);
      });
    });
  });
});



// =============================
// 📜 HISTORIAL (CON FILTROS)
// =============================
app.get("/historial", (req, res) => {

  const { fecha, horaDesde, horaHasta, usuario } = req.query;

  let sql = `
    SELECT v.id, v.fecha, v.total, v.metodo_pago, u.nombre AS usuario
    FROM ventas v
    JOIN usuarios u ON v.id_usuario = u.id
    WHERE 1=1
  `;

  let values = [];

  // 📅 Filtro por fecha
  if (fecha) {
    sql += " AND DATE(v.fecha) = ?";
    values.push(fecha);
  }

  // 🕒 Filtro hora desde
  if (horaDesde) {
    sql += " AND TIME(v.fecha) >= ?";
    values.push(horaDesde);
  }

  // 🕒 Filtro hora hasta
  if (horaHasta) {
    sql += " AND TIME(v.fecha) <= ?";
    values.push(horaHasta);
  }

  // 👤 Filtro por usuario
  if (usuario) {
  sql += " AND u.nombre = ?";
  values.push(usuario);
}

  sql += " ORDER BY v.fecha DESC";

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });

});

// =============================
// 📊 BALANCE
// =============================
app.get("/balance", (req, res) => {
  const { fecha } = req.query;

  let sql = `
    SELECT 
      COUNT(*) as cantidad_ventas,
      SUM(total) as total_vendido,
      SUM(CASE WHEN metodo_pago = 'Efectivo' THEN total ELSE 0 END) as efectivo,
      SUM(CASE WHEN metodo_pago = 'MercadoPago' THEN total ELSE 0 END) as mercadopago,
      SUM(CASE WHEN metodo_pago = 'Transferencia' THEN total ELSE 0 END) as transferencia
    FROM ventas
  `;

  let values = [];

  if (fecha) {
    sql += " WHERE DATE(fecha) = ?";
    values.push(fecha);
  }

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result[0]);
  });
});


// =============================
// 📦 PEDIDOS
// =============================

app.post("/pedido", (req, res) => {
  const { carrito } = req.body;

  if (!carrito || carrito.length === 0) {
    return res.status(400).json({ message: "El carrito está vacío" });
  }

  const total = carrito.reduce((acc, prod) => acc + Number(prod.precio), 0);

  const sqlPedido = "INSERT INTO pedidos (total) VALUES (?)";

  db.query(sqlPedido, [total], (err, result) => {
    if (err) return res.status(500).json(err);

    const idPedido = result.insertId;

    const sqlDetalle = `
      INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad, precio)
      VALUES ?
    `;

    const valores = carrito.map(prod => [
      idPedido,
      prod.id,
      1,
      prod.precio
    ]);

    db.query(sqlDetalle, [valores], (err2) => {
      if (err2) return res.status(500).json(err2);

      res.json({ message: "Pedido guardado correctamente" });
    });
  });
});


app.get("/pedidos", (req, res) => {
  const sql = `
    SELECT 
      p.id, 
      p.fecha, 
      p.total,
      pd.cantidad,
      pd.precio,
      pr.nombre AS nombre_producto
    FROM pedidos p
    JOIN pedido_detalle pd ON p.id = pd.id_pedido
    JOIN productos pr ON pd.id_producto = pr.id
    ORDER BY p.id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// =============================
// 📊 BALANCE GENERAL
// =============================
app.get("/admin/balance", (req, res) => {

  const balance = {};

  // 🔹 Total general
  const totalQuery = `SELECT SUM(total) as total_general FROM ventas`;

  db.query(totalQuery, (err, result) => {
    if (err) return res.status(500).json(err);

    balance.total_general = result[0].total_general || 0;

    // 🔹 Total por método de pago
    const metodoQuery = `
      SELECT metodo_pago, SUM(total) as total
      FROM ventas
      GROUP BY metodo_pago
    `;

    db.query(metodoQuery, (err2, result2) => {
      if (err2) return res.status(500).json(err2);

      balance.por_metodo = result2;

      // 🔹 Ventas por día
      const diarioQuery = `
        SELECT DATE(fecha) as fecha, SUM(total) as total
        FROM ventas
        GROUP BY DATE(fecha)
        ORDER BY fecha DESC
      `;

      db.query(diarioQuery, (err3, result3) => {
        if (err3) return res.status(500).json(err3);

        balance.por_dia = result3;

        // 🔹 Top productos
        const productosQuery = `
          SELECT p.nombre, SUM(dv.cantidad) as cantidad_vendida
          FROM detalle_venta dv
          JOIN productos p ON dv.id_producto = p.id
          GROUP BY p.nombre
          ORDER BY cantidad_vendida DESC
          LIMIT 5
        `;

        db.query(productosQuery, (err4, result4) => {
          if (err4) return res.status(500).json(err4);

          balance.top_productos = result4;

          res.json(balance);
        });
      });
    });
  });
});



// =============================
// 🚀 SERVER
// =============================
const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT} 🚀`);
});
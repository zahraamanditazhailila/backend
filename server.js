const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT"],
  },
});

app.use(cors());
app.use(express.json());

// ROUTE UTAMA
app.get("/", (req, res) => {
  res.send("✅ Server backend sudah berjalan 🚀");
});

let orders = [];

// TAMBAH PESANAN
app.post("/api/order", (req, res) => {
  const { product, quantity, customer } = req.body;

  if (!product || !quantity || !customer) {
    return res.status(400).json({ message: "Data pesanan tidak lengkap" });
  }

  const order = {
    id: orders.length + 1,
    product,
    quantity,
    customer,
    status: "new",
    createdAt: new Date(),
  };

  orders.push(order);
  io.emit("newOrder", order);
  res.status(201).json({ message: "Order berhasil diterima", order });
});

// AMBIL SEMUA PESANAN
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

// UPDATE PESANAN
app.put("/api/orders/:id", (req, res) => {
  const orderId = parseInt(req.params.id);
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return res.status(404).json({ message: "Order tidak ditemukan" });
  }

  order.status = req.body.status || order.status;
  io.emit("orderUpdated", order);

  res.json({ message: "Status pesanan berhasil diperbarui", order });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});

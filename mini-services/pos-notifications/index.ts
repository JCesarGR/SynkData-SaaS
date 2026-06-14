import { Server } from "socket.io";
import { createServer } from "http";
import type { IncomingMessage, ServerResponse } from "http";

const PORT = 3003;

// Create HTTP server first
const httpServer = createServer((req: IncomingMessage, res: ServerResponse) => {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Endpoint to emit new order notifications from Next.js API routes
  if (req.method === "POST" && (req.url === "/emit-new-order" || req.url === "/notify-new-order")) {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const order = JSON.parse(body);
        // Emit to POS room
        io.to("pos-room").emit("new-order", order);
        console.log(`[POS-WS] ✅ New order notification sent: #${order.orderNumber} from ${order.source || 'unknown'}`);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
      } catch (e) {
        console.error("[POS-WS] ❌ Invalid JSON received");
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
  } else {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", service: "pos-notifications", port: PORT }));
  }
});

// Create Socket.io server and attach to HTTP server
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`[POS-WS] 🔌 Client connected: ${socket.id}`);

  socket.on("join-pos", () => {
    socket.join("pos-room");
    console.log(`[POS-WS] 👨‍🍳 Client ${socket.id} joined POS room`);
  });

  socket.on("leave-pos", () => {
    socket.leave("pos-room");
    console.log(`[POS-WS] 👋 Client ${socket.id} left POS room`);
  });

  socket.on("disconnect", () => {
    console.log(`[POS-WS] 🔌 Client disconnected: ${socket.id}`);
  });
});

// Start the server
httpServer.listen(PORT, () => {
  console.log(`[POS-WS] 🚀 Notification service running on port ${PORT}`);
  console.log(`[POS-WS] 📡 Socket.io ready for POS connections`);
  console.log(`[POS-WS] 🔗 HTTP endpoint: http://localhost:${PORT}/emit-new-order`);
});

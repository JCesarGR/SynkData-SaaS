import { createServer } from 'http'
import { Server } from 'socket.io'

const PORT = 3003
const server = createServer()
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`)

  // Join rooms
  socket.on('join-room', (room: string) => {
    socket.join(room)
    console.log(`[Socket] ${socket.id} joined room: ${room}`)
  })

  // Order events
  socket.on('order-created', (data) => {
    io.to('kitchen').emit('new-order', data)
    io.to('pos').emit('order-updated', data)
    console.log(`[Socket] Order created: #${data.orderNumber}`)
  })

  socket.on('order-status-changed', (data) => {
    io.to('kitchen').emit('order-updated', data)
    io.to('pos').emit('order-updated', data)
    io.to(`order-${data.orderId}`).emit('order-status', data)
    console.log(`[Socket] Order status changed: ${data.orderId} -> ${data.status}`)
  })

  socket.on('cancel-requested', (data) => {
    io.to('admin').emit('cancel-request', data)
    io.to('pos').emit('order-updated', data)
    console.log(`[Socket] Cancel requested: ${data.orderId}`)
  })

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`)
  })
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[NITO'S] 🔌 Socket.io server running on port ${PORT}`)
})

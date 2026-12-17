const express = require('express');
const cors = require('cors');
const http = require('http')
const { Server } = require('socket.io')
const jwt = require('jsonwebtoken');
require('dotenv').config();
const app = express();
const server = http.createServer(app)
const port = process.env.PORT || 3000;
const connectDB = require('./config/db');


const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
  }
});
app.set('io', io);

io.use((socket, next) => {
  try {
    const user = jwt.verify(socket.handshake.auth.token, process.env.SECRET_KEY);
    if (user.role !== 'barber' && user.role !== 'barber_admin') {
      return next(new Error('Forbidden'));
    }
    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Unauthorized'));
  }
});

io.on('connection', (socket) => {
  const barberId = socket.user.id
  socket.join(`barber:${barberId}`)
  console.log(`Barber ${barberId} joined their room`)
  socket.on('disconnect', () => {
    console.log(`Barber ${barberId} disconnected`)
  })
})

const shops = require('./routes/shops');
const shop_manager = require('./routes/managing_barbershops');
const reservation = require('./routes/reservation');
const User = require('./routes/auth');
const staff_managment = require('./routes/managing_staff')
const Services = require('./routes/services')
const Request = require('./routes/request');
const Admin = require('./routes/Admin_Managment');
const Barber_Statistics = require('./routes/Barber_Statistics');
const User_Reservations = require('./routes/User_Reservations');
const Maps = require('./routes/Maps');
const Shop_Reviews = require('./routes/Shop_Reviews');
const instagramRoutes = require('./routes/Instagram');
const User_Favourites = require('./routes/User_favourites')
const Rewards = require('./routes/rewards');
const Store = require('./routes/store');
connectDB();

app.use(cors({
  origin: ['http://localhost:5173','http://192.168.1.52:5173', 'http://192.168.1.41:5173','http://192.168.1.191:5173'],
  credentials: true
}))
app.use(express.json());

app.use('/', shops);
app.use('/shop-manager', shop_manager);
app.use('/reservations', reservation);
app.use('/user-managment', User);
app.use('/staff-managment', staff_managment);
app.use('/managing-services', Services);
app.use('/reservation-request', Request);
app.use('/admin/managment/', Admin);
app.use('/statistics', Barber_Statistics);
app.use('/User-Reservations/',User_Reservations)
app.use('/Maps/',Maps)
app.use('/Shop-Reviews/', Shop_Reviews);
app.use('/api/auth', instagramRoutes);
app.use('/favourites',User_Favourites);
app.use('/rewards', Rewards);
app.use('/store', Store);
 
server.listen(port, '0.0.0.0',() => {
  console.log(`Server is running on port ${port}`);
});
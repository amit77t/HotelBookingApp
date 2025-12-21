import express from 'express';
import cors from 'cors';
import "dotenv/config";
import mongoose from 'mongoose';
import connectDB from './configs/db.js';
import { clerkMiddleware } from '@clerk/express'
import clerkWebhooks from './controllers/clerkWebHooks.js';
import userRouter from './routes/userRoutes.js';
import hotelRouter from './routes/hotelRoutes.js';
import connectCloudinary from './configs/cloudinary.js';
import roomRouter from './routes/roomRoutes.js';
import bookingRouter from './routes/bookingRoutes.js';
import { stripeWebhooks } from './controllers/stripeWebhooks.js';

connectDB();
connectCloudinary();

const app = express();
const PORT = process.env.PORT || 3000;  
app.use(cors());

// api to listen stripe 
app.post('/api/stripe', express.raw({type: "application/json"}), stripeWebhooks);


// middleware to parse JSON requests
app.use(express.json());
app.use(clerkMiddleware())

// api to listen clerk webhooks
app.use("/api/clerk", clerkWebhooks);
app.get('/', (req, res) => {
    res.send('Hello World! welcome to the Hotel Booking App backend good.');
});
app.use('/api/user', userRouter);
app.use('/api/hotels', hotelRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/bookings', bookingRouter);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
   
});


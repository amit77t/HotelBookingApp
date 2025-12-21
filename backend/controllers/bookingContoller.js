



// fuction to check availability of room

import transporter from "../configs/nodeMailer.js";
import Booking from "../models/booking.js";
import Hotel from "../models/hotel.js";
import Room from "../models/room.js";
import  stripe from "stripe";

const checkAvailability = async (checkInDate, checkOutDate, room) => {
    try {
        const bookings = await Booking.find({ room, checkInDate:{ $lte: checkOutDate }, 
            checkOutDate:{ $gte: checkInDate } });
        const isAvailable = bookings.length === 0;
        return isAvailable;
    } catch (error) {
        console.error(error.message);
        throw error;
    }
}

// api to check availability of room
//post /api/bookings/check-availability

export const checkRoomAvailability = async (req, res) => {
    try {
        const {room, checkInDate, checkOutDate} = req.body;
        const isAvailable = await checkAvailability(checkInDate, checkOutDate, room);
        res.json({success: true, isAvailable});
    } catch (error) {
        console.error("success: false", error.message);
        res.json({success: false, message: error.message});
    }
}

// api to create a new booking
// post /api/bookings/book

export const createBooking = async (req, res) => {
    try {
        const {room, checkInDate, checkOutDate, guests} = req.body;
        const user = req.user._id;
         // before booking check availability
        const isAvailable = await checkAvailability(checkInDate, checkOutDate, room);
        if (!isAvailable) {
            return res.json({success: false, message: "Room is not available"});
        }

        // get total pricee from room
       const roomData = await Room.findById(room).populate("hotel");
       let totalPrice= roomData.pricePerNight;

       // calculate totalprice based on nights
       const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        const timeDiff = Math.abs(checkOut.getTime() - checkIn.getTime());
        const numberOfNights = Math.ceil(timeDiff / (1000 * 3600 * 24));
        totalPrice = totalPrice * numberOfNights;
        const booking=await Booking.create({
            user,
            room,
            hotel:roomData.hotel._id,
            guests: +guests,
            checkInDate,
            checkOutDate,
            totalPrice,
        });

        const mailOptions={
            from: `"Hotel Booking" <${process.env.SENDER_EMAIL}>`,

            // from: process.env.SENDER_EMAIL,
            to: req.user.email,
            subject: "Booking Confirmation",
            html: `<p>Dear ${req.user.username},</p>
                    <p>Your booking has been confirmed.</p>
                <ul>
                    <li><strong>Booking ID:</strong> ${booking._id}</li>
                    <li><strong>Hotel Name:</strong> ${roomData.hotel.name}</li>
                    <li><strong>Hotel Address:</strong> ${roomData.hotel.address}</li>
                    <li><strong>Date:</strong> ${booking.checkInDate.toDateString()}</li>
                    <li><strong>Total Price:</strong> $${booking.totalPrice} /night</li>
                   
                </ul>
                
                <p>We look forward to welcoming you and making your stay comfortable, relaxing, and memorable.</p>
                <p>If you have any questions or need assistance before your arrival, feel free to contact our support team.</p>
                <p>Warm regards,<br><strong>Hotel Booking Team</strong></p>
                

                `
        }
        await transporter.sendMail(mailOptions);
        



        res.json({success: true, message: "Booking created successfully"});
    } catch (error) {
        console.error(error.message);
        res.json({success: false, message: "failed to create booking"});
    }
}

// api to get all bookings for a user


// get /api/bookings/user

export const getUserBookings = async (req, res) => {
    try {
         const user = req.user._id;
        const bookings = await Booking.find({user}).populate("room hotel").sort({createdAt: -1});
        res.json({success: true, bookings});
    } catch (error) {
        console.error(error.message);
        res.json({success: false, message: "failed to get user bookings"});
    }
}
// get hotel bookings
// get /api/bookings/hotel

export const getHotelBookings = async (req, res) => {

   try {
    const hotel = await Hotel.findOne({ owner: req.auth.userId });

  if (!hotel) {
    return res.json({
      success: false,
      message: "No Hotel found",
    });
  }

  const bookings = await Booking.find({ hotel: hotel._id })
    .populate("room hotel user")
    .sort({ createdAt: -1 });

  // Total Bookings
  const totalBookings = bookings.length;

  // Total Revenue
  const totalRevenue = bookings.reduce(
    (acc, booking) => acc + booking.totalPrice,
    0);

  res.json({success: true,dashboardData: {totalBookings,totalRevenue, bookings}});
}
catch(error) {
    res.json({success: false, message: error.message});
   }

}

export const stripePayment= async(req, res)=>{
    try {
        const {bookingId}= req.body;

        const booking= await Booking.findById(bookingId);
        const roomData= await Room.findById(booking.room).populate('hotel');
        const totalPrice=booking.totalPrice;
        const {origin} =req.headers;

        const stripeInstance= new stripe(process.env.STRIPE_SECRET_KEY);
        const line_items =[{
            price_data:{
                currency: "usd",
                product_data:{
                    name:roomData.hotel.name,
                },
                unit_amount: totalPrice * 100 
            },
            quantity:1,

        }]
  //  create checkout session
    const session = await stripeInstance.checkout.sessions.create({
      
      mode: "payment",
      line_items,
      success_url: `${origin}/loader/my-bookings`,
      cancel_url: `${origin}/my-bookings`,
      metadata: {
        bookingId,
      },
    });

    res.json({success: true, url: session.url});
    

    } catch (error) {
         res.json({success: false,message: "Payment Failed"});
    

    }
}

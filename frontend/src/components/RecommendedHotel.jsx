import React, { useEffect, useState } from 'react'

import HotelCard from './HotelCard'
import Title from './Title'

import { useAppContext } from '../context/AppContext';
const RecommendedHotel = () => {

     const {rooms,  searchedCities}= useAppContext();

     const [recommendedRooms, setRecommendedRooms]= useState([]);

     const filterHotel=()=>{
        const filteredHotels= rooms.slice().filter(room =>
            searchedCities.includes(room.hotel.city));
        setRecommendedRooms(filteredHotels);
     }

    useEffect(()=>{
        filterHotel()
     }, [rooms, searchedCities]);




  return  recommendedRooms.length > 0 && (
  

    <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>

        <Title title='Recommended Hotels' subTitle='Handpicked stays tailored to your preferences using intelligent recommendations to create your perfect getaway experience.'/>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-20 w-full max-w-7xl'>
            {recommendedRooms.slice(0,4).map((room, index)=>(
               <HotelCard key={room._id} room={room} index={index}/>
            ))}
        </div>

       
    </div>
  )
}

export default RecommendedHotel;
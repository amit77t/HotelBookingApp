import React from 'react'

import HotelCard from './HotelCard'
import Title from './Title'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext';
function FeaturedDestination() {

     const {rooms, navigate}= useAppContext();


  return  rooms.length > 0 && (
  

    <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>

        <Title title='Featured Destinations' subTitle='Explore our carefully curated destinations around the world, perfect for relaxing getaways, adventurous trips, and memorable stays.'/>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mt-20 w-full max-w-7xl'>
            {rooms.slice(0,4).map((room, index)=>(
               <HotelCard key={room._id} room={room} index={index}/>
            ))}
        </div>

        <button  onClick={()=>{navigate('/rooms'); scrollTo(0,0)}} className='px-4 py-2 my-16 font-medium text-sm border border-gray-300 rounded-bg-white
         hover:bg-gray-50 transition-all cursor-pointer'>
            View All Destinations
        </button>
    </div>
  )
}

export default FeaturedDestination
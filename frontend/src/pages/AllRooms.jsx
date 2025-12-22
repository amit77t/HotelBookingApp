import React, { use, useMemo, useState } from 'react'
import { assets, facilityIcons, roomsDummyData } from '../assets/assets'
import { useNavigate, useSearchParams } from 'react-router-dom';
import StartRating from '../components/StartRating';
import { useAppContext } from '../context/AppContext';

const CheckBox =({label, selected = false, onChange =() => {}})=>{
    return (
        <label className='flex gap-3 items-center cursor-pointer mt-2 text-sm'>
            <input type="checkbox" checked={selected} onChange={(e)=>onChange(e.target.checked, label)} />
            <span className='font-light select-none'>{label}</span>

        </label>
    )
} 

const RadioButton = ({ label, selected = false, onChange =() => {}})=>{
    return (
        <label className='flex gap-3 items-center cursor-pointer mt-2 text-sm'>
            <input type="radio" name="sortOption" checked={selected}  onChange={()=>onChange(label)} />
            <span className='font-light select-none'>{label}</span>

        </label>
    )} 

const AllRooms = () => {

    const [searchParams, setSearchParams]= useSearchParams();
    const {rooms,  navigate, currency}= useAppContext();
   
    const [openFilter, setOpenFilter] = useState(false);
    const [selectedFilters, setSelectedFilters]= useState({
        roomType: [],
        priceRange: [],
    });
    const [selectedSortOption, setSelectedSortOption]= useState('');

const roomTypes=[
        "Single Bed",
        "Double Bed",
        "Luxury Room",
        "Family Suite",
    ];

const priceRanges=[
      '0 to 500',
      '500 to 1000',
       '1000 to 2000',
       '2000 to 3000',
    ];

const sortOptions=[
       "Price Low to High",
       "Price High to Low",
       "Newest First"
    ];

   // handle changes for filter ans sortings
   const handleFilterChange=(checked, value, type)=>{
      setSelectedFilters((prevFilters)=>{
        const updatedFilters= {...prevFilters};
      
            if(checked){
                updatedFilters[type].push(value);
            }else{
                updatedFilters[type]= updatedFilters[type].filter(item => item !== value);
            }
            return updatedFilters;
        });
   };

   const handleSortChange=(sortOption)=>{
      setSelectedSortOption(sortOption);
   };

   // fuction ro check if a room matches the selected room types
   const matchesRoomType=(room)=>{
      return selectedFilters.roomType.length ===0 || selectedFilters.roomType.includes(room.roomType);
   }

   // fuction to check if a room matches the selected price range

   const matchesPriceRange=(room)=>{
    return selectedFilters.priceRange.length ===0 || selectedFilters.priceRange.some(range=>{
        const [min, max]= range.split(' to ').map(Number);
        return room.pricePerNight >= min && room.pricePerNight <= max;
    }   );
   }

   // fuction to sort rooms based on selected sort option

    const sortRooms=(a, b)=>{
        if(selectedSortOption ==="Price Low to High"){
            return a.pricePerNight - b.pricePerNight;
        }else if(selectedSortOption ==="Price High to Low"){
            return b.pricePerNight - a.pricePerNight;
        }else if(selectedSortOption ==="Newest First"){
            return new Date(b.createdAt) - new Date(a.createdAt);
        }   
        return 0;
    }

    // fuction  filter destination 
    const filterDestinations=(room)=>{
        const destination= searchParams.get('destination');
        if(!destination) return true;
        return room.hotel.city.toLowerCase().includes(destination.toLowerCase());
    }

    // filter and sort rooms based on the selected filters and sort optin
     const filteredAndSortedRooms= useMemo(()=>{
        return rooms
        .filter(room=>matchesRoomType(room) && matchesPriceRange(room) && filterDestinations(room))
        .sort(sortRooms);
    }, [rooms, selectedFilters, selectedSortOption , searchParams]);

    // clear all filters

    const clearAllFilters=()=>{
        setSelectedFilters({
            roomType: [],
            priceRange: [],
        });
        setSelectedSortOption('');
        setSearchParams({}); // clear search params as well
    };

  return (
    <div className='flex flex-col-reverse lg:flex-row items-start justify-between pt-28 md:pt-35 px-4 md:-16 lg:px-24'>

       <div>
          <div className='flex flex-col items-start text-left'>
            <h1 className='font-playfair text-4xl md:text-[40px]'>Hotel Rooms</h1>
            <p className='text-sm md:text-base text-gray-500/90 mt-2'>Explore our collection of luxurious rooms designed for comfort and style.</p>
          </div>

          {filteredAndSortedRooms.map((room) => (
            
            <div  key={room._id} className='flex flex-col md:flex-row items-start py-10 gap-6'>
                <img onClick={()=> {navigate(`/rooms/${room._id}`); scrollTo(0,0)}} src={room.images[0]} alt={room.name} title='View Room Details' className='max-h-65 md:w-1/2 rounded-xl shadow-lg object-cover cursor-pointer'/>
               <div className='md:w-1/2 flex flex-col gap-2'>
                <p className='text-gray-500'>{room.hotel.city}</p>
                <p  onClick={()=> {navigate(`/rooms/${room._id}`); scrollTo(0,0)}} className='text-gray-800 text-3xl font-playfair cursor-pointer'>{room.hotel.name}</p>
                 <div className='flex items-center'>
                    <StartRating/>
                    <p className='ml-2'>200+ reviews</p>

                 </div>
                 <div className='flex items-center gap-1 text-gray-500 mt-2 text-sm'>
                    <img src={assets.locationIcon} alt="location-icon" />
                    <span>{room.hotel.address}</span>
                 </div>
                 {/* room amenities */}
                 <div className='flex flex-wrap items-center mt-3 mb-6 gap-4'>
                   {room.amenities.map((amenity, index) => (
                    <div key={amenity} className='flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F5F5FF]/70'> 
                        <img src={facilityIcons[amenity]} alt={amenity}  
                        className='w-5 h-5'/>
                        <p className='text-xs'>{amenity}</p>
                    </div>
                   ))}
                 </div>

                 {/* room price */}
                 <p className='text-xl font-medium text-gray-700'> ₹{room.pricePerNight} /night</p>
               </div>
            </div>

          ))}
       </div>
       {/* left side */}
       <div className='bg-white w-80 border border-gray-300 text-gray-600 max-lg:mb-8 lg:mt-16'>

          <div className={`flex  items-center justify-between px-4 py-3 lg:border-b border-gray-300 ${openFilter  && "border-b"}`}>
            <p className='text-base font-medium text-gray-800'>Filters</p>
            <div className='text-xs cursor-pointer'>
                <span onClick={()=> setOpenFilter(!openFilter)} className='lg:hidden'>
                    {openFilter ? 'Hide' : 'Show'}
                </span>
                <span className='hidden lg:block'>Clear</span>
            </div>
          </div>


          <div className={`${openFilter ? 'h-auto' : "h-0 lg:h-auto"} 
          overflow-hidden transition-all duration-700`}>
            <div className='px-5 pt-5'> 
                <p className='font-medium text-gray-800 pb-2'>Popular Filters</p>
                {roomTypes.map((room, index)=>(
                    <CheckBox key={index} label={room} selected={selectedFilters.roomType.includes(room)} onChange={(checked)=>
                        handleFilterChange(checked,room, 'roomType')
                    } />


                ))}
            </div>
            <div className='px-5 pt-5'> <p className='font-medium text-gray-800 pb-2'>Price Range</p>
                {priceRanges.map((range, index)=>(
                    <CheckBox key={index} label={`${currency} ${range}`} selected={selectedFilters.priceRange.includes(range)} onChange={(checked)=>
                        handleFilterChange(checked,range, 'priceRange')
                    } />

                ))}
            </div>
             <div className='px-5 pt-5 pb-7'> 
                <p className='font-medium text-gray-800 pb-2'>
                Sort By</p>
                {sortOptions.map((option, index)=>(
                    <RadioButton key={index} label={option} 
                    selected={selectedSortOption === option} onChange={(checked)=>
                        handleSortChange(checked,option, 'sortOption')
                    } />

                ))}
            </div>
          </div>

          


       </div>
    </div>
  )
}

export default AllRooms
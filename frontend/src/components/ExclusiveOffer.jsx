import React from 'react'
import Title from './Title'
import { assets, exclusiveOffers } from '../assets/assets'

const ExclusiveOffer = () => {
  return (
    <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 xl:px-32 pt-20 pb-30'>

        <div className='flex flex-col md:flex-row items-center justify-between w-full'>
            <Title align="left" title="Exclusive Offers" subTitle='Discover our exclusive deals and special offers for your next stay.'/>
            <button className='flex items-center gap-2 group'>View All Offers
                <img src={assets.arrowIcon} alt="arrow-icon" className='group-hover:translate-x-1 transition-all' />
            </button>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12'> 
           {exclusiveOffers.map((items)=>(
            <div key={items.id} className='group relative flex flex-col items-start
            justify-between gap-1 pt-12 md:pt-18 px-4 rounded-xl text-white bg-no-repeat bg-cover bg-center'
            style={{backgroundImage:`url(${items.image})`}}>
                <p className='px-3 py-1 absolute top-4 left-4 text-xs bg-white text-gray-800 font-medium rounded-full'>
                    {items.priceOff}
                </p>

                <div>
                    <p className='text-2xl font-medium font-playfair'>{items.title}</p>
                    <p>{items.description}</p>
                    <p className='text-xs text-white/70 mt-3'>Expires {items.expiryDate}</p>
                </div>
                <button className='flex items-center gap-2 font-medium cursor-pointer mt-4 mb-5'>
                    View Offers
                    <img className="invert group-hover:translate-x-1 transition-all" src={assets.arrowIcon} alt="arrow-icon" />
                </button>
            </div>
           ))}

        </div>
    </div>
  )
}

export default ExclusiveOffer
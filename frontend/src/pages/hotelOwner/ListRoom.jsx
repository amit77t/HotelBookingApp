import React, { useState } from "react";
import Title from "../../components/Title";

import { useAppContext } from "../../context/AppContext";
import toast from "react-hot-toast";

const ListRoom = () => {
  const [rooms, setRooms] = useState([]);

  const {axios, getToken, user}= useAppContext();

  // fetch room for hotel owner
  const fetchRooms = async () => {
    try {
      const { data } = await axios.get("/api/rooms/owner", {
        headers: { Authorization: `Bearer ${await getToken()}` }}); 
     if(data.success)
     {
        setRooms(data.rooms);
     }else{
       toast.error(data.message);
     }
     
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Toggle Availability of the room

  const toggleAvailability = async (roomId) => {
  
      const { data } = await axios.post(`/api/rooms/toggle-availability`,
        { roomId },
        { headers: { Authorization: `Bearer ${await getToken()}` } }
      );
      if (data.success) {
        toast.success(data.message);
        fetchRooms();
      } else {  
        toast.error(data.message);
      }
    
  }

  React.useEffect(() => {
   if(user) 
    {
      fetchRooms();
    }
  }, [user]);

  return (
    <div className="w-full">

      {/* Page Title */}
      <Title
        align="left"
        font="outfit"
        title="Room Listings"
        subtitle="View, edit, or manage all listed rooms. Keep the information up-to-date to provide the best experience for users."
      />

      {/* Rooms Table */}
      <div className="w-full max-w-3xl text-left border border-gray-300 rounded-lg max-h-80 overflow-y-scroll mt-8">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-4 text-gray-800 font-medium">Name</th>
              <th className="py-3 px-4 text-gray-800 font-medium max-sm:hidden">
                Facility
              </th>
              <th className="py-3 px-4 text-gray-800 font-medium">
                Price / night
              </th>
              <th className="py-3 px-4 text-gray-800 font-medium text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {rooms.map((item, index) => (
              <tr key={index} className="border-t border-gray-300">

                {/* Room Name */}
                <td className="py-3 px-4 text-gray-700">
                  {item.roomType}
                </td>

                {/* Amenities */}
                <td className="py-3 px-4 text-gray-700 max-sm:hidden">
                  {item.amenities.join(", ")}
                </td>

                {/* Price */}
                <td className="py-3 px-4 text-gray-700">
                  ₹ {item.pricePerNight}
                </td>

                {/* Actions */}
                <td className="py-3 px-4 text-center">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      onChange={() => toggleAvailability(item._id)}

                      type="checkbox"
                      className="sr-only peer"
                      checked={item.isAvailable}
                      // onChange={() => {
                      //   const updatedRooms = [...rooms];
                      //   updatedRooms[index].isAvailable =
                      //     !updatedRooms[index].isAvailable;
                      //   setRooms(updatedRooms);
                      // }}
                     
                    />
                    <div className="w-12 h-7 bg-slate-300 rounded-full peer peer-checked:bg-blue-600 transition-colors duration-200" />
                    <span className="dot absolute left-1 top-1 w-5 h-5 bg-white rounded-full transition-transform duration-200 peer-checked:translate-x-5" />
                  </label>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListRoom;

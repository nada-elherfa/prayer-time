import type React from "react";

interface PrayerProps {
  name: string;
  time: string;
  image: string
}

const Prayer: React.FC<PrayerProps> = ({name, time, image}) => {


  return (
    <div className="max-w-50 rounded-lg shadow-lg overflow-hidden bg-white ">
      {/* Media Image */}
      <img
        className="w-full h-48 object-cover"
        src={image}
        alt="Media content"
      />
      {/* Card Content */}
      <div className="flex p-4 flex-col  items-start">
        {/* Title */}
        <h3 className="text-xl  font-semibold text-gray-800 mb-2">{name}</h3>
        {/* clock */}
        <span className="text-4xl text-gray-500 ">{time}</span>
      </div>
    </div>
  )
}

export default Prayer
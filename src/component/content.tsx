import Prayer from "./prayer";
import FajrImage from "../assets/img/Fajr.jpg"
import DhurImage from "../assets/img/Dhuhr.jpg"
import AserImage from "../assets/img/Asr.jpg"
import MaghribImage from "../assets/img/Maghrib.jpg"
import IshaImage from "../assets/img/Isha.jpg"
import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import moment from "moment";

interface City {
  displayName: string;
  apiName: string;
}
interface Prayers {
  key: keyof Timings;
  displayName: string;
}

interface Timings {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

interface ApiResponse {
  data: Array<{
    date: { gregorian: { date: string } };
    timings: Timings;
  }>;
}

const Content: React.FC = () => {
  // useState
  const [timings, setTimings] = useState<Timings>({
    Fajr: "",
    Dhuhr: "",
    Asr: "",
    Maghrib: "",
    Isha: ""
  })
  const [remainingTime, setRemainingTime] = useState<string>("")
  const [nextPrayerIndex, setNextPrayerIndex] = useState<number>(0)
  const [today, setToday] = useState<string>("")


  const cities: City[] = [
    { displayName: "الفيوم", apiName: "Elfayoum" },
    { displayName: "القاهرة", apiName: "Cairo" },
    { displayName: "الاسكندرية", apiName: "Alexandria" },
  ];
  const PrayersArray: Prayers[] = [
    { key: "Fajr", displayName: "الفجر" },
    { key: "Dhuhr", displayName: "الضهر" },
    { key: "Asr", displayName: "العصر" },
    { key: "Maghrib", displayName: "المغرب" },
    { key: "Isha", displayName: "العشاء" },

  ];

  // get city storage
  const getCity = (): City => {
    const savedCity = localStorage.getItem("selectedCity");
    if (savedCity) {
      const parsedCity = JSON.parse(savedCity) as City;

      return cities.find((c) => c.apiName === parsedCity.apiName) || cities[0];
    }
    return cities[0];
  };
  const [selectedCity, setSelectedCity] = useState<City>(() => getCity())

  // get prayer time from Api
  const getTimings = useCallback(async () => {

    try {
      const response = await axios.get<ApiResponse>(
        `https://api.aladhan.com/v1/hijriCalendarByCity?country=EG&city=${selectedCity.apiName}`
      );

      const todayEG: Date = new Date();
      const todayFormatted = format(todayEG, "dd-MM-yyyy");
      const todayData = response.data.data.find(
        (item) => item.date.gregorian.date === todayFormatted
      );
      if (todayData) {
        const trimmedTimings: Timings =
        {
          Fajr: todayData.timings.Fajr.slice(0, 5),
          Dhuhr: todayData.timings.Dhuhr.slice(0, 5),
          Asr: todayData.timings.Asr.slice(0, 5),
          Maghrib: todayData.timings.Maghrib.slice(0, 5),
          Isha: todayData.timings.Isha.slice(0, 5)
        };
        setTimings(trimmedTimings);
      } else {

      }


    } catch (error) {

      console.error("خطأ في جلب أوقات الصلاة:", error);
    }
  }, [selectedCity])



  useEffect(() => {
    getTimings()
  }, [selectedCity])


  // Setting a countdown timer and updating the date
  useEffect(() => {
    const interval = setInterval(() => {
      setupCountdownTimer();
    }, 1000);

    const t: Date = new Date();
    setToday(format(t, 'dd MMMM yyyy | hh:mm', { locale: ar }))

    return () => {
      clearInterval(interval)
    }
  }, [timings])


  // setup countdown timer
  const setupCountdownTimer = useCallback(() => {
    const momentNow = moment()
    let nextPrayer = 0;

    // Set the next prayer time to the present time.
    if (momentNow.isAfter(moment(timings.Fajr, "HH:mm"))
      && momentNow.isBefore(moment(timings.Dhuhr, "HH:mm"))) {
      nextPrayer = 1;
    } else if (momentNow.isAfter(moment(timings.Dhuhr, "HH:mm"))
      && momentNow.isBefore(moment(timings.Asr, "HH:mm"))) {
      nextPrayer = 2
    } else if (momentNow.isAfter(moment(timings.Asr, "HH:mm"))
      && momentNow.isBefore(moment(timings.Maghrib, "HH:mm"))) {
      nextPrayer = 3
    } else if (momentNow.isAfter(moment(timings.Maghrib, "HH:mm"))
      && momentNow.isBefore(moment(timings.Isha, "HH:mm"))) {
      nextPrayer = 4
    } else {
      nextPrayer = 0
    }

    setNextPrayerIndex(nextPrayer)

    const nextPrayerObject = PrayersArray[nextPrayer];
    const nextPrayerTime = timings[nextPrayerObject.key]
    const nextPrayerTimeMoment = moment(nextPrayerTime, "HH:mm")

    let remainingTime = moment(nextPrayerTime, "HH:mm").diff(momentNow)

    // If Fajr tomorrow
    if (remainingTime < 0) {
      const midnightDiff = moment("23:59:59", "HH:mm:ss").diff(momentNow)
      const fajerMidnightDiff = nextPrayerTimeMoment.diff(moment("00:00:00", "HH:mm:ss"))

      const totalDiff = midnightDiff + fajerMidnightDiff
      remainingTime = totalDiff
    }

    const durationRemainigTime = moment.duration(remainingTime)

    setRemainingTime(`${durationRemainigTime.seconds()} : ${durationRemainigTime.minutes()} : ${durationRemainigTime.hours()}`)

  }, [timings, PrayersArray])

  useEffect(() => {
    localStorage.setItem("selectedCity", JSON.stringify(selectedCity));
  }, [selectedCity]);

  return (
    <>

      {/* start top row */}
      <section className="flex justify-around">
        <div>
          <h2 className="text-lg font-medium mb-4 text-gray-500">{today}</h2>
          <h1 className="text-4xl  font-semibold">{selectedCity.displayName}</h1>
        </div>
        <div>
          <h2 className="text-m font-medium text-gray-500 mb-4"> متبقي حتى صلاة {PrayersArray[nextPrayerIndex].displayName}</h2>
          <h1 className="text-4xl  font-semibold">{remainingTime}</h1>
        </div>
      </section>
      {/* end top row */}
      <hr className="border-t border-gray-300 my-10" />
      {/* start prayer cards */}
      <section className="flex flex-wrap gap-10 justify-around">
        <Prayer name="الفجر" time={timings.Fajr} image={FajrImage} />
        <Prayer name="الضهر" time={timings.Dhuhr} image={DhurImage} />
        <Prayer name="العصر" time={timings.Asr} image={AserImage} />
        <Prayer name="المغرب" time={timings.Maghrib} image={MaghribImage} />
        <Prayer name="العشاء" time={timings.Isha} image={IshaImage} />
      </section>
      {/* end prayer cards */}
      {/* start select */}
      <select value={selectedCity.apiName}
        onChange={(e) => {
          const city = cities.find((c) => c.apiName === e.target.value);
          if (city) {
            setSelectedCity(city);
          }
        }} className="block w-60 px-4 py-2 mt-10 text-gray-700 bg-[#EBD6FB] border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-blue-300">
        {cities.map((city) => (
          <option key={city.apiName} value={city.apiName}>
            {city.displayName}
          </option>
        ))}
      </select>
      {/* end select */}
    </>
  )
}

export default Content

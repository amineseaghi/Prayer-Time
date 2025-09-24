import React from 'react'
import Grid from '@mui/material/GridLegacy'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Prayer from './Prayer'
import Select from '@mui/material/Select'
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl'
import axios from 'axios'
import moment from 'moment'
import "moment/dist/locale/ar-ma"
import { useState, useEffect } from 'react'



moment.locale("ar")



export default function MainContent() {

    

    // STATES
    const [nextPrayerIndex, setNextPrayerIndex] = useState(1) 

    const [timings, setTimings] = useState({

        Fajr: "06:09",
        Dhuhr: "13:27",
        Asr: "16:58",
        Maghrib: "19:38",
        Isha: "20:45",
    })

    const [selectedCity, setSelectedCity] = useState({
        displayName : "مراكش",
        apiName : "Marrakech"
    })

    const [today, setToday] = useState("")


    const avilableCities = [
        {
            displayName : "مراكش",
            apiName : "Marrakech"
        },
        {
            displayName : "الرباط",
            apiName : "Rabat"
        },
        {
            displayName : "الدارالبيضاء",
            apiName : "Casablanca"
        }
    ]


    const getTimings = async () => {
        console.log("Calling the api")
        const response = await axios.get(`https://api.aladhan.com/v1/timingsByCity?city=${selectedCity.apiName}&country=Morocco&method=2`)
        console.log("the data is", response.data.data.timings)
        setTimings(response.data.data.timings)
    }
    

    useEffect(() => {
        getTimings()

    }, [selectedCity])


    useEffect(() => {
         let interval = setInterval(() => {
            console.log("Calling timer")
            setupCountDownTimer()
        }, 1000)

        const t = moment()
        setToday(t.format("MMM Do YYYY | h:mm"))

        return () => {
            clearInterval(interval)
        }
    }, [timings])

    const prayersArray = [
        {key:"Fajr", displayName:"الفجر"},
        {key:"Dhuhr", displayName:"الظهر"},
        {key:"Asr", displayName:"العصر"},
        {key:"Maghrib", displayName:"المغرب"},
        {key:"Isha", displayName:"العشاء"}
    ]

    const [remainingTime, setRemainingTime] = useState("")

    const setupCountDownTimer = () => {
        const momentNow = moment()

        let prayerIndex = 2

        if(
            momentNow.isAfter(moment(timings["Fajr"], "hh:mm")) &&
            momentNow.isBefore(moment(timings["Dhuhr"], "hh:mm"))
        ){
            prayerIndex = 1
        }else if(
            momentNow.isAfter(moment(timings["Dhuhr"], "hh:mm")) &&
            momentNow.isBefore(moment(timings["asr"], "hh:mm"))
        ){
            prayerIndex = 2
        }else if(
            momentNow.isAfter(moment(timings["asr"], "hh:mm")) &&
            momentNow.isBefore(moment(timings["Maghrib"], "hh:mm"))
        ){
            prayerIndex = 3
        }else if(
            momentNow.isAfter(moment(timings["Maghrib"], "hh:mm")) &&
            momentNow.isBefore(moment(timings["Isha"], "hh:mm"))
        ){
            prayerIndex = 4
        }else (
            prayerIndex = 0
        )

        setNextPrayerIndex(prayerIndex)

        const Maghrib = timings["Maghrib"]
        const MaghribMoment = moment(Maghrib, "hh:mm")
        console.log(momentNow.isBefore(MaghribMoment))


    // Now after knowing what the next Prayer is , we can step the timer countdown by getting the prayer's time.
        const nextPrayerObject = prayersArray[prayerIndex]
        const nextPrayerTime = timings[nextPrayerObject.key]
        const nextPrayerTimeMoment = moment(nextPrayerTime, "hh:mm")

        let remainingTime = moment(nextPrayerTime, "hh:mm").diff(momentNow)

        if(remainingTime < 0){
            const midnightDiff = moment("23:59:59", "hh:mm:ss").diff(momentNow)
            const fajrToMidnightDiff = nextPrayerTimeMoment.diff(moment("00:00:00", "hh:mm:ss"))
            const totalDiffrence = midnightDiff + fajrToMidnightDiff 
            remainingTime = totalDiffrence
        }


        console.log(remainingTime)



        const durationRemainingTime = moment.duration(remainingTime)
        setRemainingTime(`${durationRemainingTime.seconds()} : ${durationRemainingTime.minutes()} : ${durationRemainingTime.hours()}`)


        console.log("duration is", 
            durationRemainingTime.hours(), 
            durationRemainingTime.minutes(), 
            durationRemainingTime.seconds())

    }
    

    const handleCityChange = (event) => {
        const cityObject = avilableCities.find((city) => {
            return city.apiName == event.target.value
        })
    console.log("the new value is",event.target.value)
    setSelectedCity(cityObject)
    }


  return (
    <>
    {/* TOP ROW */}
        <Grid container>
            <Grid xs={6}>
                <div>
                    <h2>{today}</h2>
                    <h1>{selectedCity.displayName}</h1>
                </div>
            </Grid>

            <Grid xs={6}>
                <div>
                    <h2>متبقي حتى صلاة {prayersArray[nextPrayerIndex].displayName}</h2>
                    <h1>{remainingTime}</h1>
                </div>
            </Grid>
        </Grid>
        {/* TOP ROW */}

        <Divider style={{borderColor: "black", opacity:"0.2"}}/>

        {/* Prayers Cards */}
        <Stack direction="row" 
               justifyContent="space-around"
               style={{marginTop: "50px", gap:"5px"}}
               >
            <Prayer name="الفجر" time={timings.Fajr} image="./src/images/fajr.jpg"/>
                 
            <Prayer name="الظهر" time={timings.Dhuhr} image="./src/images/dohr.jpg"/>

            <Prayer name="العصر" time={timings.Asr} image="./src/images/aser.jpg"/>

            <Prayer name="المغرب" time={timings.Maghrib} image="./src/images/maghreb.jpg"/>

            <Prayer name="العشاء" time={timings.Isha} image="./src/images/aichaa.jpg"/>

        </Stack>
        {/*== Prayers Cards ==*/}

        {/* SELECT */}

        <Stack direction="row" justifyContent="center" style={{marginTop:"40px"}}>
            <FormControl style={{width:"20%", borderColor:"gray", border:"20px"}}>
                <InputLabel id="demo-simple-select-label">
                <span style={{color:"gray", fontSize:"20px"}}>المدينة</span>
                </InputLabel>
                <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    //value={age}
                    label="Age"
                    onChange={handleCityChange}
                >
                    {avilableCities.map((city) => {
                        return(
                            <MenuItem 
                            value={city.apiName} 
                            key={city.apiName}
                            >
                            {city.displayName}
                            </MenuItem>
                        )
                    })}
                    
                </Select>
            </FormControl>
        </Stack>
    </>
  )
}

import React from "react";
// import Grid from "@mui/material/GridLegacy";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Prayer from "./Prayer";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import axios from "axios";
import moment from "moment";
import "moment/dist/locale/ar-ma";
import { useState, useEffect } from "react";

moment.locale("ar-ma");

export default function MainContent() {
  // STATES
  const [nextPrayerIndex, setNextPrayerIndex] = useState(1);

  const [timings, setTimings] = useState({
    Fajr: "06:09",
    Dhuhr: "13:27",
    Asr: "16:58",
    Maghrib: "19:38",
    Isha: "20:45",
  });

  const [selectedCity, setSelectedCity] = useState({
    displayName: "مراكش",
    apiName: "Marrakech",
  });

  const [today, setToday] = useState("");

  const [hijri, setHijri] = useState("");


  const avilableCities = [
    {
      displayName: "مراكش",
      apiName: "Marrakech",
    },
    {
      displayName: "الرباط",
      apiName: "Rabat",
    },
    {
      displayName: "الدارالبيضاء",
      apiName: "Casablanca",
    },
  ];

  const getTimings = async () => {
    console.log("Calling the api");
    const { data } = await axios.get(
      "https://api.aladhan.com/v1/timingsByCity",
      {
        params: {
          city: selectedCity.apiName,
          country: "Morocco",
          school: 0, // مالكي/شافعي (العصر ظلّ واحد)
          timezonestring: "Africa/Casablanca",
          // إذا بغيتي تفرض "طريقة المغرب" صراحة:
          // method: <ID ديال Morocco من /v1/methods>
          // وإذا كان فرق ديال دقائق زِد tuning (الترتيب تحت):
          // tune: '0,0,0,5,0,7,0,0,0' // مثال: الظهر +5د، المغرب +7د
        },
      }
    );
    console.log("the data is", data.data.timings);
    setTimings(data.data.timings);
  };

  useEffect(() => {
    getTimings();
  }, [selectedCity]);

  useEffect(() => {
    let interval = setInterval(() => {
      console.log("Calling timer");
      setupCountDownTimer();
    }, 1000);

    const now = new Date();

    const gParts = new Intl.DateTimeFormat("ar-MA-u-nu-latn", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).formatToParts(now);

    const gWeekday = gParts.find((p) => p.type === "weekday")?.value ?? "";
    const gDay = gParts.find((p) => p.type === "day")?.value ?? "";
    let gMonth = gParts.find((p) => p.type === "month")?.value ?? "";
    const gYear = gParts.find((p) => p.type === "year")?.value ?? "";

    // تصحيح اسم الشهر (اختياري)
    // const GREG_MONTH_FIX = { شتنبر: "شتنبير" };
    // gMonth = GREG_MONTH_FIX[gMonth] || gMonth;

    // وقت 24h بالأرقام اللاتينية
    const timeText = new Intl.DateTimeFormat("ar-MA-u-nu-latn", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);

    setToday(`${gWeekday} ${gDay} ${gMonth} ${gYear} | ${timeText}`);

    // === Hijri (ar-MA + latn digits) مع تصحيح اسمَي الشهرين ===
    // const now = new Date();

    // نفرّق الأجزاء باش نبدّل اسم الشهر إذا كان "…الآخرة"
    const fmt = new Intl.DateTimeFormat("ar-MA-u-ca-islamic-nu-latn", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const parts = fmt.formatToParts(now);

    let weekday = parts.find((p) => p.type === "weekday")?.value ?? "";
    let day = parts.find((p) => p.type === "day")?.value ?? "";
    let month = parts.find((p) => p.type === "month")?.value ?? "";
    let year = parts.find((p) => p.type === "year")?.value ?? "";

    // خريطة التصحيح: الآخر → الثاني
    const MONTH_FIX = {
      "ربيع الآخر": "ربيع الثاني",
      "جمادى الآخرة": "جمادى الثانية",
    };
    month = MONTH_FIX[month] || month;

    setHijri(`${weekday}، ${day} ${month} ${year} هـ`);

    return () => {
      clearInterval(interval);
    };
  }, [timings]);

  const prayersArray = [
    { key: "Fajr", displayName: "الفجر" },
    { key: "Dhuhr", displayName: "الظهر" },
    { key: "Asr", displayName: "العصر" },
    { key: "Maghrib", displayName: "المغرب" },
    { key: "Isha", displayName: "العشاء" },
  ];

  const [remainingTime, setRemainingTime] = useState("");

  const setupCountDownTimer = () => {
    const momentNow = moment();

    let prayerIndex = 2;

    if (
      momentNow.isAfter(moment(timings["Fajr"], "HH:mm")) &&
      momentNow.isBefore(moment(timings["Dhuhr"], "HH:mm"))
    ) {
      prayerIndex = 1;
    } else if (
      momentNow.isAfter(moment(timings["Dhuhr"], "HH:mm")) &&
      momentNow.isBefore(moment(timings["Asr"], "HH:mm"))
    ) {
      prayerIndex = 2;
    } else if (
      momentNow.isAfter(moment(timings["Asr"], "HH:mm")) &&
      momentNow.isBefore(moment(timings["Maghrib"], "HH:mm"))
    ) {
      prayerIndex = 3;
    } else if (
      momentNow.isAfter(moment(timings["Maghrib"], "HH:mm")) &&
      momentNow.isBefore(moment(timings["Isha"], "HH:mm"))
    ) {
      prayerIndex = 4;
    } else prayerIndex = 0;

    setNextPrayerIndex(prayerIndex);

    const Maghrib = timings["Maghrib"];
    const MaghribMoment = moment(Maghrib, "HH:mm");
    console.log(momentNow.isBefore(MaghribMoment));

    // Now after knowing what the next Prayer is , we can step the timer countdown by getting the prayer's time.
    const nextPrayerObject = prayersArray[prayerIndex];
    const nextPrayerTime = timings[nextPrayerObject.key];
    const nextPrayerTimeMoment = moment(nextPrayerTime, "HH:mm");

    let remainingTime = moment(nextPrayerTime, "HH:mm").diff(momentNow);

    if (remainingTime < 0) {
      const midnightDiff = moment("23:59:59", "HH:mm:ss").diff(momentNow);
      const fajrToMidnightDiff = nextPrayerTimeMoment.diff(
        moment("00:00:00", "HH:mm:ss")
      );
      const totalDiffrence = midnightDiff + fajrToMidnightDiff;
      remainingTime = totalDiffrence;
    }

    console.log(remainingTime);

    const d = moment.duration(remainingTime);
    const h = String(d.hours()).padStart(2, "0");
    const m = String(d.minutes()).padStart(2, "0");
    const s = String(d.seconds()).padStart(2, "0");

    setRemainingTime(`${h}:${m}:${s}`);

    console.log("duration is", h, m, s);
  };

  const handleCityChange = (event) => {
    const cityObject = avilableCities.find((city) => {
      return city.apiName == event.target.value;
    });
    console.log("the new value is", event.target.value);
    setSelectedCity(cityObject);
  };

  return (
    <>
      {/* TOP ROW */}
      <Grid container>
        <Grid size={6}>
          <div>
            <h2>{today}</h2>
            <div style={{ fontSize: "1.1rem", opacity: 0.85 }}>{hijri}</div>
            <h1>{selectedCity.displayName}</h1>
          </div>
        </Grid>

        <Grid size={6}>
          <div>
            <h2>متبقي حتى صلاة {prayersArray[nextPrayerIndex].displayName}</h2>
            <h1>{remainingTime}</h1>
          </div>
        </Grid>
      </Grid>
      {/* TOP ROW */}

      <Divider style={{ borderColor: "black", opacity: "0.2" }} />

      {/* Prayers Cards */}
      <Stack
        direction="row"
        justifyContent="space-around"
        style={{ marginTop: "50px", gap: "5px" }}
      >
        <Prayer
          name="الفجر"
          time={timings.Fajr}
          image="./src/images/fajr.jpg"
        />

        <Prayer
          name="الظهر"
          time={timings.Dhuhr}
          image="./src/images/dohr.jpg"
        />

        <Prayer name="العصر" time={timings.Asr} image="./src/images/aser.jpg" />

        <Prayer
          name="المغرب"
          time={timings.Maghrib}
          image="./src/images/maghreb.jpg"
        />

        <Prayer
          name="العشاء"
          time={timings.Isha}
          image="./src/images/aichaa.jpg"
        />
      </Stack>
      {/*== Prayers Cards ==*/}

      {/* SELECT */}

      <Stack
        direction="row"
        justifyContent="center"
        style={{ marginTop: "40px" }}
      >
        <FormControl
          style={{ width: "20%", borderColor: "gray", border: "20px" }}
        >
          <InputLabel id="demo-simple-select-label">
            <span style={{ color: "gray", fontSize: "20px" }}>المدينة</span>
          </InputLabel>
          <Select
            labelId="demo-simple-select-label"
            id="demo-simple-select"
            //value={age}
            value={selectedCity.apiName || ""}
            label="المدينة"
            onChange={handleCityChange}
          >
            {avilableCities.map((city) => {
              return (
                <MenuItem value={city.apiName} key={city.apiName}>
                  {city.displayName}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
      </Stack>
    </>
  );
}

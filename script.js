// Wait for the HTML to load before running the script
document.addEventListener("DOMContentLoaded", () => {

  const useFileMode = false;
  let allBuses = [];
  const apiUrl = "https://capi.busmaps.com:8443/nextDepartures" +
    "?stopId=2644940309058587667" +
    "&regionName=central_europe" +
    "&countryIso=LTU" +
    "&radius=0&results=5&barrierMode=0";
  const apiHeaders = {
    "capi-key": "Bearer 30981eaa34fc5c08a44710581511db1a",
    "capi-host": "busmaps.com"
  };

  function minutesUntil(time) {
    if (!time || time === "N/A") return "N/A";

    const [hours, minutes] = time.split(":").map(Number);
    const vilniusParts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Vilnius",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());
    const currentHours = Number(vilniusParts.find(part => part.type === "hour").value);
    const currentMinutes = Number(vilniusParts.find(part => part.type === "minute").value);
    let difference = (hours * 60 + minutes) - (currentHours * 60 + currentMinutes);

    if (difference < 0) difference += 24 * 60;
    return difference;
  }

  function fetchBusData() {
    const request = useFileMode
      ? fetch(`busInfo.txt?t=${Date.now()}`).then(response => {
          if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
          return response.text();
        })
      : fetch(apiUrl, { headers: apiHeaders }).then(response => {
          if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
          return response.json();
        });

    request
      .then(data => {
        if (useFileMode) {
          allBuses = data.trim().split("\n").map(row => {
            const columns = row.split(";");
            return {
              line: columns[0]?.trim() || "L_N/A",
              fLine: columns[1]?.trim() || "FL_N/A",
              AT: columns[2]?.trim() || "AT_N/A",
              col: columns[3]?.trim() || "CL_008000",
              soon: columns[4]?.trim() || "EX_N/A"
            };
          }).filter(bus => bus.line !== "L_N/A");

          updateDisplay();
          return;
        }

        const departures = data.stopDepartures?.[0]?.departureList || [];
        allBuses = departures.slice(0, 5).map(trip => {
          const rawTime = trip.rtDepartureTime || trip.departureTime || "N/A";
          const arrivalTime = rawTime.includes("T")
            ? rawTime.substring(11, 16)
            : rawTime.substring(0, 5);

          return {
            line: `L_${trip.routeShortName || "N/A"}`,
            fLine: `FL_${trip.routeLongName || "N/A"}`,
            AT: `AT_${arrivalTime}`,
            col: `CL_${trip.routeColor || "008000"}`,
            soon: `EX_${minutesUntil(arrivalTime)}`
          };
        });

        updateDisplay();
      })
      .catch(error => console.error('Error fetching the bus info:', error));
  }

  function updateDisplay() {
    // Loop exactly 5 times to match your 5 HTML blocks
    for (let i = 0; i < 5; i++) {
      const bus = allBuses[i];
      const idSuffix = i + 1; // This gives us 1, 2, 3, 4, 5 to match your IDs

      // Grab the HTML elements for the current row
      const numElement = document.getElementById(`busNum${idSuffix}`);
      const fullElement = document.getElementById(`busFull${idSuffix}`);
      const timeElement = document.getElementById(`busTime${idSuffix}`);
      const soonElement = document.getElementById(`busSoon${idSuffix}`);

      if (bus) {
        // If the bus exists, update the text.
        numElement.textContent = bus.line.replace('L_', '');
        fullElement.textContent = bus.fLine.replace('FL_', '');
        timeElement.textContent = bus.AT.replace('AT_', '');
        soonElement.textContent = ` (In ${bus.soon.replace('EX_', '')} min)`;
        
        // Bonus: Apply the color code from the text file to the bus number!
        numElement.style.color = '#' + bus.col.replace('CL_', '');
        
      } else {
        // If there is no bus for this slot, reset to N/A
        numElement.textContent = "N/A";
        fullElement.textContent = "N/A";
        timeElement.textContent = "N/A";
        soonElement.textContent = "N/A";
        numElement.style.color = 'inherit'; // Reset color
      }
    }
  }

  // Execute immediately on load, then every 30 seconds
  fetchBusData();
  setInterval(fetchBusData, 30000);
  
});
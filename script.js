// Wait for the HTML to load before running the script
document.addEventListener("DOMContentLoaded", () => {
  
  let allBuses = []; 

  function fetchBusData() {
    // THE FIX: Generate a unique timestamp and attach it to the file path
    const timestamp = new Date().getTime();
    const url = `busInfo.txt?t=${timestamp}`;

    // Fetch using the new unique URL
    fetch(url)
      .then(response => {
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        return response.text();
      })
      .then(data => {
        allBuses = []; 
        const rows = data.trim().split('\n');

        rows.forEach(row => {
          const columns = row.split(';');
          if (columns.length >= 5) {
            allBuses.push({
              line: columns[0].trim(),
              fLine: columns[1].trim(),
              AT: columns[2].trim(),
              col: columns[3].trim(),
              soon: columns[4].trim()
            });
          }
        });

        // Call the function to push the new data into the HTML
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

  // Execute immediately on load, then every 5 seconds
  fetchBusData();
  setInterval(fetchBusData, 5000);
  
});
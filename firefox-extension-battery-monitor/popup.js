// popup.js
document.addEventListener('DOMContentLoaded', async function() {
  const batteryDisplay = document.getElementById('battery-display');
  const statusElement = document.getElementById('status');
  const timeInfoElement = document.getElementById('time-info');

  try {
    // Wait a bit to ensure data is available
    await new Promise(resolve => setTimeout(resolve, 500));

    // Get the stored battery information
    const result = await browser.storage.local.get([
      'batteryPercentage',
      'isCharging',
      'chargingTime',
      'dischargingTime',
      'error'
    ]);

    console.log('Retrieved data:', result); // Debug log

    // Check if we have an error state
    if (result.error) {
      console.log('Error found in storage:', result.error);
      batteryDisplay.textContent = 'Err';
      statusElement.textContent = 'Check console for details';
      statusElement.className = '';
      timeInfoElement.textContent = `Error: ${result.error}`;
      return;
    }

    if (result && typeof result === 'object' && 'batteryPercentage' in result) {
      // Handle the case where batteryPercentage might be a string like 'Err'
      if (typeof result.batteryPercentage === 'string' && result.batteryPercentage === 'Err') {
        batteryDisplay.textContent = 'Err';
        statusElement.textContent = 'Native messaging error';
        statusElement.className = '';
        timeInfoElement.textContent = 'Check native messaging setup';
        return;
      }

      batteryDisplay.textContent = result.batteryPercentage + '%';

      // Format time based on charging status
      if (result.isCharging) {
        statusElement.textContent = 'Charging';
        statusElement.className = 'charging-status';

        if (!result.chargingTime || result.chargingTime === 0 || result.chargingTime === Infinity) {
          timeInfoElement.textContent = 'Time: Fully charged or N/A';
        } else {
          const hours = Math.floor(result.chargingTime / 3600);
          const minutes = Math.floor((result.chargingTime % 3600) / 60);

          if (hours > 0) {
            timeInfoElement.textContent = `Time to full: ${hours}h ${minutes}m`;
          } else {
            timeInfoElement.textContent = `Time to full: ${minutes}m`;
          }
        }
      } else {
        statusElement.textContent = 'Discharging';
        statusElement.className = 'discharging-status';

        if (!result.dischargingTime || result.dischargingTime === 0 || result.dischargingTime === Infinity) {
          timeInfoElement.textContent = 'Time: On AC power or N/A';
        } else {
          const hours = Math.floor(result.dischargingTime / 3600);
          const minutes = Math.floor((result.dischargingTime % 3600) / 60);

          if (hours > 0) {
            timeInfoElement.textContent = `Time remaining: ${hours}h ${minutes}m`;
          } else {
            timeInfoElement.textContent = `Time remaining: ${minutes}m`;
          }
        }
      }
    } else {
      batteryDisplay.textContent = '--%';
      statusElement.textContent = 'Waiting for data...';
      timeInfoElement.textContent = 'Time: Calculating...';
    }
  } catch (error) {
    console.error('Error retrieving battery information:', error);
    console.error(error.stack); // Log the full error stack
    batteryDisplay.textContent = 'Err';
    statusElement.textContent = 'Could not retrieve data';
    timeInfoElement.textContent = 'Time: N/A';
  }
});
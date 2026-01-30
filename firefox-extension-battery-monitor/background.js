// background.js
// This script runs in the background and updates the battery percentage
// Uses native messaging to communicate with an external Python script
// that reads battery data from /sys/class/power_supply/BAT0/

// Function to get battery information from native application
async function getBatteryInfoFromNative() {
  try {
    console.log('Attempting to connect to native application...');
    console.log('Extension ID:', browser.runtime.id);

    // Connect to the native application
    const port = browser.runtime.connectNative('battery_reader');

    return new Promise((resolve, reject) => {
      // Set up a timeout to prevent hanging
      const timeout = setTimeout(() => {
        port.disconnect();
        reject(new Error('Timeout communicating with native application'));
      }, 5000); // 5 second timeout

      port.onMessage.addListener(response => {
        console.log('Received response from native app:', response);
        clearTimeout(timeout);

        // Validate the response
        if (typeof response.level === 'number' &&
            typeof response.charging === 'boolean' &&
            typeof response.chargingTime === 'number' &&
            typeof response.dischargingTime === 'number') {
          resolve({
            level: response.level,
            charging: response.charging,
            chargingTime: response.chargingTime,
            dischargingTime: response.dischargingTime
          });
        } else {
          reject(new Error('Invalid response format from native application'));
        }
      });

      port.onDisconnect.addListener(() => {
        clearTimeout(timeout);
        const error = browser.runtime.lastError;
        if (error) {
          console.error('Runtime error in native messaging:', error);
          reject(new Error(`Native messaging error: ${error.message}`));
        } else {
          // No runtime error but we still didn't receive a response
          console.log('Native messaging disconnected without response');
          reject(new Error('Native messaging disconnected without response'));
        }
      });

      console.log('Sending message to native app...');
      // Send empty message to trigger reading
      port.postMessage({});
    });
  } catch (error) {
    console.error('Error communicating with native application:', error);
    // Return a default value if native messaging fails
    throw error; // Re-throw to be handled by caller
  }
}

// Function to get battery info with fallback to manual file reading (for debugging)
async function getBatteryInfo() {
  try {
    // Try native messaging first
    return await getBatteryInfoFromNative();
  } catch (error) {
    console.error('Native messaging failed, trying direct file access (will not work in extension):', error);

    // Since extensions can't directly access system files, we'll return a more accurate default
    // based on what we can detect, or return an error
    console.log('Native messaging failed, falling back to error state');
    throw new Error('Native messaging failed: ' + error.message);
  }
}

// Function to create a canvas with the battery percentage and charging indicator
function createIconWithPercentage(percentage, isCharging) {
  // Create a canvas element with larger dimensions for better text rendering
  const canvas = document.createElement('canvas');
  canvas.width = 96;  // Triple size for maximum text rendering quality
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  // Scale context to make text sharper when downscaled
  ctx.scale(3, 3); // Scale by 3 to make effective drawing area 32x32 but with higher resolution

  // Transparent background
  ctx.clearRect(0, 0, 32, 32);

  // White text for the percentage (maximum possible size, no % symbol)
  ctx.font = 'bold 30px Arial'; // Maximum font size for ultimate visibility
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF'; // White text
  ctx.fillText(percentage.toString(), 16, 18); // Centered in the 32x32 logical space

  // Draw charging symbol in bottom-left if charging
  if (isCharging) {
    // Draw lightning bolt symbol
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('⚡', 1, 31); // Position in bottom-left
  }

  // Create a new canvas at the required size and draw the scaled content
  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = 32;
  finalCanvas.height = 32;
  const finalCtx = finalCanvas.getContext('2d');

  // Draw the high-resolution content onto the final canvas
  finalCtx.drawImage(canvas, 0, 0, 32, 32);

  return finalCanvas;
}

// Update the icon with the battery percentage
async function updateBatteryIcon() {
  // Try to get battery info from native application first
  let batteryInfo;
  try {
    batteryInfo = await getBatteryInfo();
    console.log('Successfully got battery info from native app:', batteryInfo);

    // Clear any previous error state
    await browser.storage.local.remove(['error']);
  } catch (error) {
    console.error('Failed to get battery info from native app:', error);

    // For debugging purposes, let's store an error state
    await browser.storage.local.set({
      batteryPercentage: 'Err',
      isCharging: false,
      chargingTime: 0,
      dischargingTime: 0,
      error: error.message
    });

    // Don't update the icon in case of error to preserve previous value
    return;
  }

  // Create the icon with the percentage and charging status
  const canvas = createIconWithPercentage(batteryInfo.level, batteryInfo.charging);

  // Convert canvas to image data for the icon
  const imageData = canvas.getContext('2d').getImageData(0, 0, 32, 32);

  try {
    // Set the icon
    await browser.browserAction.setIcon({
      imageData: imageData
    });
    console.log('Icon updated successfully');
  } catch (setIconError) {
    console.error('Failed to set icon:', setIconError);
    // Still store the data even if icon update fails
  }

  // Store the battery info in extension storage for the popup
  await browser.storage.local.set({
    batteryPercentage: batteryInfo.level,
    isCharging: batteryInfo.charging,
    chargingTime: batteryInfo.chargingTime,
    dischargingTime: batteryInfo.dischargingTime
  });

  console.log('Battery info updated successfully:', batteryInfo); // Debug log
}

// Initialize the extension with a small delay to ensure everything is loaded
setTimeout(updateBatteryIcon, 1000);

// Update the battery percentage every 10 seconds (10,000 milliseconds) for debugging
const updateInterval = setInterval(updateBatteryIcon, 10000);

// Also update when the extension is activated
browser.runtime.onStartup.addListener(updateBatteryIcon);
browser.runtime.onInstalled.addListener(() => {
  setTimeout(updateBatteryIcon, 1000);
});

// Clean up interval when extension is unloaded
browser.runtime.onSuspend.addListener(() => {
  clearInterval(updateInterval);
});
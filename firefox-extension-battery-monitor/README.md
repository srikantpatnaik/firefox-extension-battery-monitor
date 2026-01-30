# Battery Percentage Extension

This Firefox extension displays the actual battery percentage in the toolbar by reading from system files using a native messaging approach.

## Files Included

- `manifest.json` - Extension manifest file
- `background.js` - Background script that updates the battery percentage
- `popup.html` - Popup UI to display the battery percentage
- `popup.js` - Script for the popup UI
- `read_battery.py` - Python script that reads battery data from system files
- `battery_reader.json` - Native messaging manifest file
- `README.md` - This file

## Features

1. **Full Icon Display**: The battery percentage is displayed in the full icon with white text on transparent background
2. **Two-Digit Display**: Shows only the two digits (e.g., "55") without the % symbol in the icon
3. **Charging Indicator**: Shows a lightning bolt symbol (⚡) in the bottom-left when charging
4. **Detailed Information**: Hover to see charging status and estimated time to full charge or discharge
5. **Efficient Resource Usage**: The extension updates every 30 seconds instead of every minute
6. **Largest Possible Font**: Uses maximum font size (20px) for better visibility
7. **Actual System Data**: Reads real battery data from `/sys/class/power_supply/BAT0/`

## How It Works

1. The extension communicates with a native Python application using Firefox's native messaging API
2. The Python script reads actual battery data from `/sys/class/power_supply/BAT0/`
3. The percentage is rounded to a whole number and constrained to 1-99 range
4. The percentage is displayed in the full toolbar icon as white text (two digits only) on transparent background
5. A charging symbol appears when the device is charging
6. The percentage updates every 30 seconds

## Installation Instructions

### Step 1: Prepare the Native Messaging Component
1. Make the Python script executable:
   ```bash
   chmod +x /path/to/extension/read_battery.py
   ```

2. Test the Python script directly to ensure it works:
   ```bash
   python3 /path/to/extension/read_battery.py
   ```
   You should see output like: `{"level": XX, "charging": true/false, "chargingTime": XXXX, "dischargingTime": XXXX}`

3. Create the native messaging hosts directory (if it doesn't exist):
   ```bash
   mkdir -p ~/.mozilla/native-messaging-hosts
   ```

4. Copy the manifest file to the native messaging hosts directory:
   ```bash
   cp /path/to/extension/battery_reader.json ~/.mozilla/native-messaging-hosts/
   ```

### Step 2: Install the Firefox Extension
1. Open Firefox and navigate to `about:debugging`
2. Click on "This Firefox"
3. Click "Load Temporary Add-on"
4. Navigate to the extension folder and select the `manifest.json` file

### Step 3: Verify Native Messaging Setup
1. In Firefox, go to `about:config`
2. Search for `dom.ipc.native-messaging` and ensure it's set to `true`
3. Restart Firefox completely (close all windows)

### Step 4: Troubleshooting
If the extension still shows "Err", check:
1. That Firefox was completely restarted after installing the native messaging component
2. That the path in `~/.mozilla/native-messaging-hosts/battery_reader.json` is correct
3. That the Python script has execute permissions
4. Open Firefox's browser console (Ctrl+Shift+J) and check for any error messages related to native messaging
5. For temporary add-ons, Firefox generates a random UUID. To find the actual extension ID:
   - Go to `about:debugging` → "This Firefox"
   - Find your extension in the list
   - Click "Inspect" to open the debugger
   - In the console, run: `browser.runtime.id`
   - Update the `battery_reader.json` file with this ID in the `allowed_extensions` array
6. Check that the native messaging manifest file is properly formatted JSON with no extra characters
7. Make sure the Python script path in the manifest is absolute and correct

## Installation Scripts

The extension includes automation scripts to simplify installation:

### Automatic Installation
Run the installation script to set up the native messaging component:
```bash
./install.sh
```

This script will:
- Make the Python script executable
- Test the Python script functionality
- Create the native messaging hosts directory if it doesn't exist
- Copy and update the manifest file with the correct path to the Python script
- Place the manifest file in `~/.mozilla/native-messaging-hosts/`

### Building XPI Package
To create a distributable XPI file:
```bash
./build_xpi.sh
```

This creates a `battery-percentage.xpi` file that can be installed in Firefox.

## Verification

Once installed correctly:
1. The extension should appear in your toolbar with the actual battery percentage displayed in the full icon (larger font size for better visibility)
2. Click on the extension icon to see the detailed popup with battery information
3. The percentage will update every 10 seconds with fresh data from the system files
4. A charging indicator (⚡) will appear when the device is charging

## Making the Extension Persistent

There are two ways to make the extension persist after Firefox restarts:

### Method 1: Install as a Permanent Add-on (Recommended)
1. Run `./build_xpi.sh` to create `battery-percentage.xpi`
2. Open Firefox and go to `about:addons`
3. Click the gear icon and select "Install Add-on From File..."
4. Select the generated XPI file
5. You'll still need to install the native messaging component separately using `./install.sh`

### Method 2: Use Firefox's Built-in Extension Manager
- Once installed via the XPI method, the extension will automatically persist
- The native messaging component will also persist after Firefox restarts

### Important Notes:
- The native messaging component (the Python script and manifest) must be installed separately using `./install.sh`
- This component persists across Firefox restarts once installed
- The extension itself needs to be installed as a permanent add-on to persist
- For development/testing, temporary add-ons need to be reloaded after each Firefox restart

## Troubleshooting

If the extension shows "Err" or doesn't update:
1. Check that the Python script has execute permissions
2. Verify the path in `battery_reader.json` is correct
3. Ensure the manifest file is in the correct location (`~/.mozilla/native-messaging-hosts/`)
4. Check that Firefox was restarted after installing the native messaging component
5. Look at Firefox's browser console for any error messages
6. Run the Python script directly to test: `python3 read_battery.py <<< $'\\x00\\x00\\x00\\x00'`

### Common Error: "Native messaging disconnected without response"

If you see this error in the Firefox console:
```
Native messaging disconnected without response background.js:50:19
Native messaging failed, trying direct file access (will not work in extension): Error: Native messaging disconnected without response
```

This usually indicates:
1. The native messaging host is not properly installed
2. The path to the Python script in the manifest is incorrect
3. The Python script doesn't have execute permissions
4. The Firefox extension ID in the manifest doesn't match the actual extension ID

To fix:
1. Run the installation script again: `./install.sh`
2. Verify the manifest file has the correct path: `cat ~/.mozilla/native-messaging-hosts/battery_reader.json`
3. Ensure the Python script is executable: `chmod +x read_battery.py`
4. Restart Firefox completely after installing the native messaging component
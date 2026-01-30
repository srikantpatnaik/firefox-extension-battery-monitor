#!/bin/bash

# Automated installation script for Battery Percentage Firefox Extension
set -e  # Exit on any error

echo "Installing Battery Percentage Firefox Extension..."

# Get the current directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXTENSION_DIR="$SCRIPT_DIR"

echo "Extension directory: $EXTENSION_DIR"

# Make the Python script executable
echo "Making Python script executable..."
chmod +x "$EXTENSION_DIR/read_battery.py"

# Test the Python script
echo "Testing Python script..."
python3 "$EXTENSION_DIR/read_battery.py" <<< $'\\x00\\x00\\x00\\x00' || {
    echo "Error: Python script test failed!"
    exit 1
}

# Create the native messaging hosts directory if it doesn't exist
NATIVE_MSG_DIR="$HOME/.mozilla/native-messaging-hosts"
echo "Creating native messaging directory: $NATIVE_MSG_DIR"
mkdir -p "$NATIVE_MSG_DIR"

# Copy the manifest file to the native messaging hosts directory
MANIFEST_FILE="$EXTENSION_DIR/battery_reader.json"
TARGET_MANIFEST="$NATIVE_MSG_DIR/battery_reader.json"

echo "Copying manifest file to $TARGET_MANIFEST"
cp "$MANIFEST_FILE" "$TARGET_MANIFEST"

# Verify the manifest file has the correct path
echo "Updating manifest path in $TARGET_MANIFEST"
sed -i "s|\"path\": \".*read_battery.py\"|\"path\": \"$EXTENSION_DIR/read_battery.py\"|g" "$TARGET_MANIFEST"

echo "Manifest file updated."

# Verify the manifest is valid JSON
if ! python3 -m json.tool < "$TARGET_MANIFEST" > /dev/null 2>&1; then
    echo "Error: Invalid JSON in manifest file!"
    exit 1
fi

echo "Native messaging host installed successfully!"

echo ""
echo "==========================================="
echo "Installation Complete!"
echo "==========================================="
echo ""
echo "To finish setup:"
echo "1. Open Firefox and go to about:debugging"
echo "2. Click 'This Firefox'"
echo "3. Click 'Load Temporary Add-on'"
echo "4. Select the manifest.json file from: $EXTENSION_DIR"
echo ""
echo "Note: You need to reload the extension after each Firefox restart."
echo "For a permanent installation, you'll need to package as XPI and sign it."
echo ""
echo "For permanent installation without signing:"
echo "- Use Firefox Developer Edition or Nightly"
echo "- Go to about:config and set xpinstall.signatures.required to false"
echo "- Then you can install the XPI file directly"
echo ""
echo "To verify the native messaging is working, run:"
echo "  python3 '$EXTENSION_DIR/read_battery.py' <<< \$'\\\\x00\\\\x00\\\\x00\\\\x00'"
echo ""
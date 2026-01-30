#!/bin/bash

# Script to build the XPI file for the Battery Percentage extension
set -e  # Exit on any error

echo "Building XPI file for Battery Percentage extension..."

# Get the current directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXTENSION_DIR="$SCRIPT_DIR"

# Create a temporary directory for building
BUILD_DIR=$(mktemp -d)
echo "Using temporary build directory: $BUILD_DIR"

# Copy all necessary files to build directory
# (excluding install scripts and development files)
cp "$EXTENSION_DIR"/manifest.json "$BUILD_DIR/"
cp "$EXTENSION_DIR"/background.js "$BUILD_DIR/"
cp "$EXTENSION_DIR"/popup.html "$BUILD_DIR/"
cp "$EXTENSION_DIR"/popup.js "$BUILD_DIR/"
cp "$EXTENSION_DIR"/read_battery.py "$BUILD_DIR/"

echo "Files copied to build directory."

# Create the XPI file
OUTPUT_XPI="$EXTENSION_DIR/battery-percentage.xpi"
echo "Creating XPI file: $OUTPUT_XPI"

# Change to build directory and create zip archive
cd "$BUILD_DIR"
zip -r "$OUTPUT_XPI" .

echo "XPI file created successfully: $OUTPUT_XPI"

# Cleanup
rm -rf "$BUILD_DIR"

echo ""
echo "==========================================="
echo "XPI Build Complete!"
echo "==========================================="
echo ""
echo "To install the extension permanently:"
echo "1. Open Firefox"
echo "2. Go to about:addons"
echo "3. Click the gear icon and select 'Install Add-on From File...'"
echo "4. Select the file: $OUTPUT_XPI"
echo ""
echo "Note: For distribution, this extension would need to be signed by Mozilla."
echo "For personal use, the unsigned XPI can be installed in Firefox Developer Edition"
echo "or by setting xpinstall.signatures.required to false in about:config (not recommended)."
echo "For unsigned XPI installation, use Firefox Developer Edition or Nightly,"
echo "go to about:config and set xpinstall.signatures.required to false."
echo ""
#!/usr/bin/env python3
# Test script to verify native messaging is working
import struct
import json
import subprocess
import sys

# Create a length-prefixed message (empty message in this case)
message = b'{}'
length_prefix = struct.pack('<I', len(message))  # Little-endian 32-bit integer
full_message = length_prefix + message

# Run the script and send the message
process = subprocess.Popen(
    ['python3', '/home/sri/Documents/batt_ext_ff/firefox-extension-battery-monitor/read_battery.py'],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE
)

stdout, stderr = process.communicate(input=full_message)

# Parse the response
if len(stdout) >= 4:
    response_length = struct.unpack('<I', stdout[:4])[0]
    response_json = stdout[4:4+response_length].decode('utf-8')
    print(response_json)
else:
    print("Error: Invalid response format")
    print("Raw output:", stdout)
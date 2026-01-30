#!/usr/bin/env python3
"""
Script to read battery information from system files
"""

import json
import sys
import os

def get_battery_info():
    """
    Reads battery information from /sys/class/power_supply/
    Tries multiple battery sources if BAT0 is not available
    """
    try:
        # First, try to find any battery in the system
        power_supply_dir = "/sys/class/power_supply/"

        # Look for any directory that represents a battery
        for dirname in os.listdir(power_supply_dir):
            dir_path = os.path.join(power_supply_dir, dirname)

            # Skip if not a directory
            if not os.path.isdir(dir_path):
                continue

            # Check if this is a battery by looking for type file
            type_path = os.path.join(dir_path, "type")
            if os.path.exists(type_path):
                with open(type_path, 'r') as f:
                    supply_type = f.read().strip().lower()

                # If it's a battery, try to read its information
                if supply_type == "battery":
                    capacity_path = os.path.join(dir_path, "capacity")
                    status_path = os.path.join(dir_path, "status")

                    # Check if capacity and status files exist
                    if os.path.exists(capacity_path) and os.path.exists(status_path):
                        # Read capacity
                        with open(capacity_path, 'r') as f:
                            capacity = int(f.read().strip())

                        # Read status
                        with open(status_path, 'r') as f:
                            status = f.read().strip().lower()

                        # Read energy values for time calculation if available
                        energy_now_path = os.path.join(dir_path, "energy_now")
                        energy_full_path = os.path.join(dir_path, "energy_full")
                        power_now_path = os.path.join(dir_path, "power_now")

                        charging_time = 0
                        discharging_time = 0

                        try:
                            # Try to read energy values for time estimation
                            if os.path.exists(energy_now_path) and os.path.exists(energy_full_path) and os.path.exists(power_now_path):
                                with open(energy_now_path, 'r') as f:
                                    energy_now = float(f.read().strip())
                                with open(energy_full_path, 'r') as f:
                                    energy_full = float(f.read().strip())
                                with open(power_now_path, 'r') as f:
                                    power_now = abs(float(f.read().strip()))  # Use absolute value

                                # Calculate time based on current rate (in seconds)
                                if status == "charging" and power_now > 0:
                                    charging_time = int(((energy_full - energy_now) / power_now) * 3600)
                                elif status == "discharging" and power_now > 0:
                                    discharging_time = int((energy_now / power_now) * 3600)
                        except (IOError, ValueError, ZeroDivisionError):
                            # If we can't read power info, use default values based on status
                            if status == "charging":
                                charging_time = 3600  # 1 hour default
                            else:
                                discharging_time = 7200  # 2 hours default

                        # Limit capacity to 1-99 range
                        if capacity < 1:
                            capacity = 1
                        elif capacity > 99:
                            capacity = 99

                        return {
                            "level": capacity,
                            "charging": status == "charging",
                            "chargingTime": charging_time,
                            "dischargingTime": discharging_time
                        }

        # If no battery was found, return an error
        return {
            "level": 0,
            "charging": False,
            "chargingTime": 0,
            "dischargingTime": 0,
            "error": "No battery found in /sys/class/power_supply/"
        }

    except Exception as e:
        # If all fails, return an error
        return {
            "level": 0,
            "charging": False,
            "chargingTime": 0,
            "dischargingTime": 0,
            "error": f"Exception occurred: {str(e)}"
        }

def send_message(message):
    """Send a message to the browser."""
    # Encode the message as JSON and send it with a 4-byte little-endian length prefix
    raw_message = json.dumps(message).encode('utf-8')
    sys.stdout.buffer.write(len(raw_message).to_bytes(4, byteorder='little'))
    sys.stdout.buffer.write(raw_message)
    sys.stdout.flush()

def main():
    # Read the input message (length-prefixed)
    # Read 4 bytes for the length
    length_bytes = sys.stdin.buffer.read(4)
    if len(length_bytes) < 4:
        # If no input is provided, just send the battery info
        result = get_battery_info()
        send_message(result)
        return

    # Decode the length
    message_length = int.from_bytes(length_bytes, byteorder='little')

    # Read the message
    message = sys.stdin.buffer.read(message_length)

    # Process the message and send response
    result = get_battery_info()
    send_message(result)

if __name__ == "__main__":
    main()
import requests
import time
import datetime
import sys


cApi_key = "Bearer 30981eaa34fc5c08a44710581511db1a"
cApi_host = "busmaps.com"
StopID = 2644940309058587667

URL = f'https://capi.busmaps.com:8443/nextDepartures?stopId={StopID}&regionName=central_europe&countryIso=LTU&radius=0&results=5&barrierMode=0'

headers = {
    "capi-key": cApi_key,
    "capi-host": cApi_host
}


def update_bus_info():
    response = requests.get(URL, headers=headers)
    if response.status_code == 200:
        bus_data = response.json()
        print("Check")
        stop_info = bus_data['stopDepartures'][0]
        departures = stop_info['departureList']
        with open("busInfo.txt", "w") as f:
            for trip in departures:
                line = trip.get('routeShortName', "N/A")
                lineLong = trip.get('routeLongName', "N/A")
                raw_time = trip.get('rtDepartureTime') or trip.get('departureTime')
                arrival_time = raw_time[:5] if raw_time else "N/A"
                colour = trip.get('routeColor', "N/A")

                hours_left = int(arrival_time[:2]) - datetime.datetime.now().hour-3
                mins_left = int(arrival_time[3:5]) - datetime.datetime.now().minute
                soon = f"{hours_left * 60 + mins_left}"

                print(f"L_{line}; FL_{lineLong}; AT_{arrival_time}; CL_{colour}; EX_{soon};", file=f)

    else:
        print(f"!!!FAIL!!! Code:{response.status_code}")


if "--once" in sys.argv:
    update_bus_info()
else:
    while True:
        update_bus_info()
        time.sleep(30)

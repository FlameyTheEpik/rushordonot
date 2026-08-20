# rushordonot
A simple system to pull bus stop API and display arrival times, busses
Essentially, idea came when me and a friend were talking about how the nearby shopping mall has a nice display for bus arrival times. During that moment, I remembered I sorta kinda know python and knew HTML+CSS before, so I may as well take a crack at it. Turns out the Python, HTML and CSS portions were by far the most simple, and I learned a few new things along the way. So far, it only displays the arrival and bus times of a random stop in Lithuania, but it can be quite easily adapted for more serious use cases.

If anyone were to use it, feel free to change the location, it works anyway and the API is fully free.

The system uses an API pull to check a specific stop from busmaps.com with a python script.
The python script, as a result, records the next 5 bus stops into a .txt file. Every several seconds it is refreshed for maximum accuracy and is rewritten.

The JavaScript code, which had AI utilised to complete it, then reads the information and changes the values depending on the .txt file's contents. That information is displayed in the html website and formatted by the CSS style script.

This was initially meant to run on a raspberry pi zero2w, however, as it can be run through the github pages thing, I believe that's rather useless. Therefore, if utilised, it can be run through github pages and shown on essentially any device, all that needs to be changed is the bus stop ID (1 line of code). The frequency at which it updates can be tweaked, however, due to the limited amount of API calls that busmaps.com allows, around 15-30 seconds is ideal, unless a script is put into place where it automatically shuts down at nighttime.
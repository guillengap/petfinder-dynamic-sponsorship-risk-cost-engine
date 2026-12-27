#!/bin/bash
cd ~/petfinder_kiosk
# Iniciar servidor web local en segundo plano
python3 -m http.server 8000 &
sleep 2
# Abrir navegador en pantalla completa sin barras ni alertas
chromium-browser --kiosk --noerrdialogs --disable-infobars --incognito http://localhost:8000

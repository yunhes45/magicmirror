#!/bin/bash
set -e
cd ~
if [ -f mirror.tar.gz ]; then
  tar -tzf mirror.tar.gz > /dev/null
  rm -rf linux-arm64-unpacked
  tar xzf mirror.tar.gz
  chmod +x linux-arm64-unpacked/magic-mirror linux-arm64-unpacked/chrome_crashpad_handler
  sudo chown root:root linux-arm64-unpacked/chrome-sandbox
  sudo chmod 4755 linux-arm64-unpacked/chrome-sandbox
  sudo ufw --force enable
  sudo systemctl disable --now ssh
  sudo raspi-config nonint do_vnc 1
  rm mirror.tar.gz
fi
if [ ! -f ~/.config/autostart/mirror.desktop ]; then
  mkdir -p ~/.config/autostart
  printf '%s\n' '[Desktop Entry]' 'Type=Application' 'Name=mirror' "Exec=bash -c \"sleep 30; bash $HOME/start.sh\"" > ~/.config/autostart/mirror.desktop
  sudo raspi-config nonint do_boot_behaviour B4
fi
exec linux-arm64-unpacked/magic-mirror
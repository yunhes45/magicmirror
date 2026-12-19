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
  rm mirror.tar.gz

  sudo ufw --force enable
  sudo systemctl disable --now ssh
  sudo raspi-config nonint do_vnc 1
fi

exec linux-arm64-unpacked/magic-mirror
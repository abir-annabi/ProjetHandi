@echo off
rem Helper to run the Next.js production server on port 3002 with logging
cd /d C:\Users\nourr\Downloads\HandiTalents-main\HandiTalents-main\handi_front-master\handi_front-master
npm run start -- --hostname 0.0.0.0 --port 3002 > start-latest.log 2>&1

#!/bin/bash

if [ "$RUN_LEVEL" = "dev" ]; then
  npm run dev
else
  npm run start
fi
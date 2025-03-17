# ----------------- CONFIG

import os

WS_PROTOCOL = os.getenv('WS_PROTOCOL') or 'ws'
HTTP_PROTOCOL = os.getenv('HTTP_PROTOCOL') or 'http'

URL = os.getenv('HOST_URL') or 'localhost:8000'

def ws_url(path):
    return f'{WS_PROTOCOL}://{URL}{path}'

def http_url(path):
    return f'{HTTP_PROTOCOL}://{URL}{path}'

# ----------------- URLS

def login_url():
  return http_url('/api/auth/login/')

def matchmaking_normal_url():
  return ws_url('/ws/matchmaking/normal') 

def matchmaking_ranked_url():
  return ws_url('/ws/matchmaking/ranked')
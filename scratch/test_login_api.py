import requests
import json

url = "http://localhost:3000/api/auth/login"
data = {
    "email": "nimrahshahid744@gmail.com",
    "password": "AIresume@2026!"
}
headers = {'Content-Type': 'application/json'}

try:
    response = requests.post(url, data=json.dumps(data), headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")

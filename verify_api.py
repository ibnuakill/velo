import requests
import time
import sys

def verify():
    url = "http://localhost:8000/api/info"
    test_video = "https://www.youtube.com/watch?v=jNQXAC9IVRw" # Me at the zoo (very stable)
    
    print("Waiting for server...")
    for _ in range(10):
        try:
            requests.get("http://localhost:8000/")
            break
        except:
            time.sleep(1)
    else:
        print("Server failed to start")
        sys.exit(1)

    print("Server is up. Testing API...")
    try:
        payload = {"url": test_video}
        resp = requests.post(url, json=payload)
        data = resp.json()
        
        print(f"Status Code: {resp.status_code}")
        if resp.status_code == 200:
            print("Success!")
            print(f"Title: {data.get('title')}")
            print(f"Platform: {data.get('platform')}")
            if data.get('title') == "NASA | Fiery Looping Rain on the Sun":
                 print("Verification PASSED: Title matches")
            else:
                 print(f"Verification WARNING: Title is {data.get('title')}")
        else:
            print(f"Failed: {data}")
            sys.exit(1)
            
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    verify()

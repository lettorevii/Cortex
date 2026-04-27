import requests
import json

# Test CV analyses API
def test_cv_analyses_api():
    """Test if CV analyses API returns correct data"""
    url = "http://localhost:8000/api/cv-analysis/analyses"

    # First, login to get token
    login_response = requests.post(
        "http://localhost:8000/api/auth/login",
        json={"email": "salih@mail.com", "password": "salih.1salih.1"}
    )

    if login_response.status_code != 200:
        print(f"Login failed: {login_response.status_code}")
        return

    token = login_response.json().get("access_token")
    print(f"Token: {token[:20]}...")

    # Test CV analyses endpoint
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(url, headers=headers)

    print(f"\nStatus: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")

if __name__ == "__main__":
    test_cv_analyses_api()
import requests
import sys

def test_backend_direct():
    """Test backend endpoint directly"""
    try:
        # Test health endpoint
        health = requests.get("http://localhost:8000/health")
        print(f"Health: {health.status_code} - {health.json()}")

        # Test with basic auth (admin user)
        login_data = {
            "email": "admin@cortex.com",
            "password": "admin123"
        }

        login = requests.post("http://localhost:8000/api/auth/login", json=login_data)
        print(f"\nLogin attempt: {login.status_code}")
        print(f"Login response: {login.text[:200]}")

        if login.status_code == 200:
            token = login.json().get("access_token")
            print(f"Token obtained: {token[:20] if token else 'None'}...")

            # Test CV analyses endpoint
            headers = {"Authorization": f"Bearer {token}"}
            analyses = requests.get("http://localhost:8000/api/cv-analysis/analyses", headers=headers)
            print(f"\nCV Analyses: {analyses.status_code}")
            print(f"Response: {analyses.text[:500]}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_backend_direct()
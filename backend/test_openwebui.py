import requests
import json

# Test Ollama format
def test_ollama_format():
    """Test Ollama API format"""
    base_url = "http://localhost:3000"
    api_key = "sk-8b35d612b4944ba8a959da4540c26b37"

    # Ollama format
    ollama_payload = {
        "model": "llama3.2",
        "prompt": "Hello, respond with just 'OK'",
        "stream": False
    }

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    print("Testing Ollama format with auth...")
    try:
        response = requests.post(
            f"{base_url}/ollama/api/generate",
            headers=headers,
            json=ollama_payload,
            timeout=30
        )
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            print(f"SUCCESS! Response: {response.text}")
            return True
        else:
            print(f"Failed: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

    return False

def test_openai_format():
    """Test OpenAI format"""
    base_url = "http://localhost:3000"
    api_key = "sk-8b35d612b4944ba8a959da4540c26b37"

    openai_payload = {
        "model": "llama3.2",
        "messages": [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": "Say OK"}
        ],
        "temperature": 0.7
    }

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    print("\nTesting OpenAI format...")
    endpoints = [
        "/v1/chat/completions",
        "/api/v1/chat/completions"
    ]

    for endpoint in endpoints:
        try:
            response = requests.post(
                f"{base_url}{endpoint}",
                headers=headers,
                json=openai_payload,
                timeout=30
            )
            print(f"{endpoint}: {response.status_code}")
            if response.status_code == 200:
                print(f"SUCCESS! Response: {response.text}")
                return True
        except Exception as e:
            print(f"{endpoint}: Error - {e}")

    return False

def test_get_endpoints():
    """Test GET requests to see what endpoints are available"""
    base_url = "http://localhost:3000"
    api_key = "sk-8b35d612b4944ba8a959da4540c26b37"

    headers = {
        "Authorization": f"Bearer {api_key}"
    }

    print("\nTesting GET endpoints to find available API...")
    endpoints = [
        "/",
        "/api",
        "/api/v1",
        "/api/models",
        "/v1/models",
        "/ollama/api/tags",
        "/api/tags"
    ]

    for endpoint in endpoints:
        try:
            response = requests.get(
                f"{base_url}{endpoint}",
                headers=headers,
                timeout=10
            )
            print(f"GET {endpoint}: {response.status_code}")
            if response.status_code == 200:
                print(f"  Response: {response.text[:200]}")
        except Exception as e:
            print(f"GET {endpoint}: Error - {e}")

if __name__ == "__main__":
    test_ollama_format()
    test_openai_format()
    test_get_endpoints()
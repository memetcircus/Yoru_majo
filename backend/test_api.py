"""
Simple test script for Yoru Majo backend API.
Run this after starting the server to verify basic functionality.
"""
import requests
import json

BASE_URL = "http://localhost:8080"


def test_health_check():
    """Test the health check endpoint."""
    print("Testing health check...")
    response = requests.get(f"{BASE_URL}/")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}\n")
    return response.status_code == 200


def test_start_session():
    """Test starting a new session."""
    print("Testing session start (normal mode)...")
    response = requests.post(
        f"{BASE_URL}/api/session/start",
        json={"mode": "normal"}
    )
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Session ID: {data['sessionId']}")
    print(f"Mode: {data['mode']}")
    print(f"First deck: {data['deckId']}")
    print(f"Cards: {data['cardIds']}\n")
    return data['sessionId'] if response.status_code == 200 else None


def test_fear_selection(session_id):
    """Test selecting fear cards."""
    print("Testing fear card selection...")
    
    # Select first fear card
    response1 = requests.post(
        f"{BASE_URL}/api/card/select/fear",
        json={
            "sessionId": session_id,
            "roundIndex": 0,
            "cardId": "A1"
        }
    )
    print(f"First fear card - Status: {response1.status_code}")
    print(f"Phase complete: {response1.json()['phaseComplete']}")
    
    # Select second fear card
    response2 = requests.post(
        f"{BASE_URL}/api/card/select/fear",
        json={
            "sessionId": session_id,
            "roundIndex": 0,
            "cardId": "A2"
        }
    )
    print(f"Second fear card - Status: {response2.status_code}")
    data = response2.json()
    print(f"Phase complete: {data['phaseComplete']}")
    print(f"Current phase: {data['updatedRound']['phase']}\n")
    return response2.status_code == 200


def test_closer_selection(session_id):
    """Test selecting closer cards."""
    print("Testing closer card selection...")
    
    # Select first closer card
    response1 = requests.post(
        f"{BASE_URL}/api/card/select/closer",
        json={
            "sessionId": session_id,
            "roundIndex": 0,
            "cardId": "A3"
        }
    )
    print(f"First closer card - Status: {response1.status_code}")
    print(f"Round complete: {response1.json()['roundComplete']}")
    
    # Select second closer card
    response2 = requests.post(
        f"{BASE_URL}/api/card/select/closer",
        json={
            "sessionId": session_id,
            "roundIndex": 0,
            "cardId": "A4"
        }
    )
    print(f"Second closer card - Status: {response2.status_code}")
    data = response2.json()
    print(f"Round complete: {data['roundComplete']}")
    print(f"Current phase: {data['updatedRound']['phase']}\n")
    return response2.status_code == 200


def test_round_complete(session_id):
    """Test completing a round."""
    print("Testing round completion...")
    response = requests.post(
        f"{BASE_URL}/api/round/complete",
        json={
            "sessionId": session_id,
            "roundIndex": 0
        }
    )
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Is final round: {data['isFinalRound']}")
    print(f"Vector scores: {json.dumps(data['vectorScores'], indent=2)}\n")
    return response.status_code == 200


def test_get_session(session_id):
    """Test getting session state."""
    print("Testing get session...")
    response = requests.get(f"{BASE_URL}/api/session/{session_id}")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Mode: {data['mode']}")
    print(f"Current round: {data['currentRoundIndex']}")
    print(f"Rounds completed: {len(data['rounds'])}\n")
    return response.status_code == 200


def run_all_tests():
    """Run all tests in sequence."""
    print("=" * 60)
    print("Yoru Majo Backend API Tests")
    print("=" * 60 + "\n")
    
    # Health check
    if not test_health_check():
        print("❌ Health check failed!")
        return
    print("✅ Health check passed\n")
    
    # Start session
    session_id = test_start_session()
    if not session_id:
        print("❌ Session start failed!")
        return
    print("✅ Session start passed\n")
    
    # Fear selection
    if not test_fear_selection(session_id):
        print("❌ Fear selection failed!")
        return
    print("✅ Fear selection passed\n")
    
    # Closer selection
    if not test_closer_selection(session_id):
        print("❌ Closer selection failed!")
        return
    print("✅ Closer selection passed\n")
    
    # Round complete
    if not test_round_complete(session_id):
        print("❌ Round completion failed!")
        return
    print("✅ Round completion passed\n")
    
    # Get session
    if not test_get_session(session_id):
        print("❌ Get session failed!")
        return
    print("✅ Get session passed\n")
    
    print("=" * 60)
    print("All tests passed! ✅")
    print("=" * 60)


if __name__ == "__main__":
    try:
        run_all_tests()
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Make sure it's running on http://localhost:8080")
    except Exception as e:
        print(f"❌ Test failed with error: {e}")

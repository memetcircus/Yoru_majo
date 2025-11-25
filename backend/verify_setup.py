"""
Verification script to check if the backend is properly configured.
Run this before starting the server to verify all dependencies and configuration.
"""
import sys
import os

def check_imports():
    """Check if all required packages are installed."""
    print("Checking imports...")
    try:
        import fastapi
        print("  ✅ fastapi")
    except ImportError:
        print("  ❌ fastapi - run: pip install fastapi")
        return False
    
    try:
        import uvicorn
        print("  ✅ uvicorn")
    except ImportError:
        print("  ❌ uvicorn - run: pip install uvicorn[standard]")
        return False
    
    try:
        import pydantic
        print("  ✅ pydantic")
    except ImportError:
        print("  ❌ pydantic - run: pip install pydantic")
        return False
    
    try:
        import google.generativeai as genai
        print("  ✅ google-generativeai")
    except ImportError:
        print("  ❌ google-generativeai - run: pip install google-generativeai")
        return False
    
    try:
        from google.cloud import firestore
        print("  ✅ google-cloud-firestore")
    except ImportError:
        print("  ❌ google-cloud-firestore - run: pip install google-cloud-firestore")
        return False
    
    try:
        import httpx
        print("  ✅ httpx")
    except ImportError:
        print("  ❌ httpx - run: pip install httpx")
        return False
    
    try:
        import dotenv
        print("  ✅ python-dotenv")
    except ImportError:
        print("  ❌ python-dotenv - run: pip install python-dotenv")
        return False
    
    return True


def check_env_vars():
    """Check if required environment variables are set."""
    print("\nChecking environment variables...")
    
    # Load .env if it exists
    try:
        from dotenv import load_dotenv
        load_dotenv()
    except:
        pass
    
    required_vars = {
        "GEMINI_API_KEY": "Required for LLM analysis and omen generation",
        "GOOGLE_PROJECT_ID": "Required for Google Cloud services",
    }
    
    optional_vars = {
        "ELEVENLABS_API_KEY": "Used by frontend for TTS",
        "FIRESTORE_COLLECTION": "Defaults to 'sessions'",
        "SESSION_TTL_MINUTES": "Defaults to 60",
        "PORT": "Defaults to 8080",
    }
    
    all_set = True
    
    for var, description in required_vars.items():
        value = os.getenv(var)
        if value:
            print(f"  ✅ {var} is set")
        else:
            print(f"  ❌ {var} is NOT set - {description}")
            all_set = False
    
    print("\nOptional variables:")
    for var, description in optional_vars.items():
        value = os.getenv(var)
        if value:
            print(f"  ✅ {var} is set")
        else:
            print(f"  ⚠️  {var} is not set - {description}")
    
    return all_set


def check_files():
    """Check if required files exist."""
    print("\nChecking required files...")
    
    required_files = [
        "main.py",
        "requirements.txt",
        "models/session_state.py",
        "models/events.py",
        "logic/scoring.py",
        "logic/profile_builder.py",
        "hooks/clients.py",
    ]
    
    all_exist = True
    for file in required_files:
        if os.path.exists(file):
            print(f"  ✅ {file}")
        else:
            print(f"  ❌ {file} - missing!")
            all_exist = False
    
    return all_exist


def main():
    """Run all checks."""
    print("=" * 60)
    print("Yoru Majo Backend - Setup Verification")
    print("=" * 60)
    
    imports_ok = check_imports()
    env_ok = check_env_vars()
    files_ok = check_files()
    
    print("\n" + "=" * 60)
    if imports_ok and files_ok:
        print("✅ Setup verification PASSED")
        if not env_ok:
            print("⚠️  Some environment variables are missing")
            print("   The server will run but may use fallback/placeholder responses")
        print("\nYou can now run: python3 main.py")
    else:
        print("❌ Setup verification FAILED")
        print("\nPlease fix the issues above before running the server")
        sys.exit(1)
    print("=" * 60)


if __name__ == "__main__":
    main()

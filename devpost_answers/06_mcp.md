# MCP: How did extending Kiro's capabilities help?

**N/A**

We evaluated MCP (Model Context Protocol) for ElevenLabs and QRNG integrations but chose **NOT to implement it**.

## Why We Didn't Use MCP

### Our Use Case

Yoru Majo required only **3 simple API integrations**:

1. **ANU QRNG:** Single GET request with caching
   - Endpoint: `https://qrng.anu.edu.au/API/jsonI.php`
   - Parameters: `type=uint8`, `length=100`
   - Response: JSON with array of random numbers
   - Caching: Thread-safe in-memory cache with batch fetching

2. **ElevenLabs TTS:** Single POST request with audio streaming
   - Endpoint: `https://api.elevenlabs.io/v1/text-to-speech/{voice_id}`
   - Parameters: Text, voice settings, model
   - Response: Audio stream (MP3)
   - Caching: Static files pre-generated, dynamic TTS on-demand

3. **Gemini AI:** Already integrated via Google SDK
   - Library: `google-genai` Python package
   - No custom protocol needed
   - Direct API calls with type safety

### MCP Overhead vs Benefit Analysis

**MCP Would Require:**
- Server setup for each integration (3 servers)
- Protocol implementation (JSON-RPC)
- Tool definitions and schemas
- Connection management
- Error handling across protocol boundary
- Debugging protocol issues
- Documentation for MCP-specific setup

**Estimated Implementation Time:** 8-12 hours

**Our Direct Implementation Required:**
- Simple API clients in `backend/hooks/clients.py`
- Thread-safe QRNG cache (50 lines)
- ElevenLabs HTTP client (30 lines)
- Error handling with fallbacks (20 lines)

**Actual Implementation Time:** 2-3 hours

**Time Savings:** 5-9 hours by NOT using MCP

### What We Did Instead

**1. Direct API Clients**

```python
# backend/hooks/clients.py

class QRNGClient:
    """Direct ANU QRNG integration with caching"""
    def __init__(self):
        self.endpoint = "https://qrng.anu.edu.au/API/jsonI.php"
        self.cache: List[int] = []
        self.lock = Lock()
        self.batch_size = 100
        self.refill_threshold = 10
    
    async def get_values(self, count: int = 1) -> Tuple[List[int], str]:
        with self.lock:
            if len(self.cache) <= self.refill_threshold:
                await self._refill_cache()
            
            if len(self.cache) >= count:
                values = [self.cache.pop(0) for _ in range(count)]
                return values, "qrng_cache"
            
            # Fallback to pseudo-random
            values = [random.randint(0, 255) for _ in range(count)]
            return values, "pseudo_random_fallback"
```

**Benefits:**
- Simple, readable code
- Easy to debug (no protocol layer)
- Fast implementation (2-3 hours)
- No external dependencies beyond `httpx`

**2. Hybrid Audio System**

Instead of MCP for ElevenLabs, we used:
- **Static files:** Pre-generated MP3s for common lines (instant playback)
- **Dynamic TTS:** ElevenLabs API for persona snapshot and omens (high quality)

```python
# backend/hooks/clients.py

async def generate_tts(text: str, voice_id: str) -> bytes:
    """Direct ElevenLabs API call"""
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
            headers={"xi-api-key": ELEVENLABS_API_KEY},
            json={"text": text, "model_id": "eleven_turbo_v2"}
        )
        return response.content
```

**Benefits:**
- No protocol overhead
- Direct streaming
- Simple error handling
- Easy to test

**3. Error Handling with Fallbacks**

```python
async def get_quantum_randomness() -> int:
    """Get QRNG value with fallback"""
    try:
        values, source = await qrng_client.get_values(1)
        logger.info(f"QRNG source: {source}")
        return values[0]
    except Exception as e:
        logger.warning(f"QRNG failed: {e}, using fallback")
        return random.randint(0, 255)
```

**Benefits:**
- Graceful degradation
- No protocol-level failures
- Simple logging
- Easy to understand

## When MCP Would Have Helped

MCP would have been beneficial if we had:

### 1. Complex Tool Chaining
Example: QRNG → multiple LLM calls → TTS → database → email notification

**Our case:** Simple linear flow (QRNG → LLM → TTS)

### 2. Many External Services
Example: 10+ APIs with different authentication methods

**Our case:** 3 APIs, all simple HTTP requests

### 3. Cross-Session Tool State
Example: Maintaining conversation context across multiple sessions

**Our case:** Session state managed in backend, no cross-session needs

### 4. Dynamic Tool Discovery
Example: User can add new tools at runtime

**Our case:** Fixed set of 3 integrations

### 5. Complex Authentication Flows
Example: OAuth, token refresh, multi-step auth

**Our case:** Simple API keys in environment variables

## Comparison: MCP vs Direct Implementation

| Aspect | MCP | Direct Implementation |
|--------|-----|----------------------|
| **Setup Time** | 8-12 hours | 2-3 hours |
| **Code Complexity** | High (protocol layer) | Low (direct HTTP) |
| **Debugging** | Hard (protocol issues) | Easy (standard HTTP) |
| **Dependencies** | MCP server, protocol libs | `httpx` only |
| **Error Handling** | Protocol + API errors | API errors only |
| **Testing** | Protocol + integration tests | Integration tests only |
| **Documentation** | MCP setup + API docs | API docs only |
| **Maintenance** | Protocol updates + API changes | API changes only |

## Our Decision Process

**Week 1:** Evaluated MCP for ElevenLabs and QRNG

**Questions we asked:**
1. Does MCP simplify our use case? **No** (3 simple APIs)
2. Does MCP enable features we can't build otherwise? **No** (all features achievable with direct HTTP)
3. Does MCP save development time? **No** (8-12 hours setup vs 2-3 hours direct)
4. Does MCP improve maintainability? **No** (adds protocol layer complexity)

**Conclusion:** Direct implementation was the right choice for our scope.

## What We Learned

**MCP is powerful for:**
- Complex multi-tool workflows
- Dynamic tool ecosystems
- Cross-session state management
- Large-scale integrations (10+ services)

**Direct implementation is better for:**
- Simple API integrations (1-3 services)
- Linear workflows
- Fast prototyping
- Small-scale projects

**Key Insight:** Don't use MCP just because it exists. Evaluate if it **solves a problem you actually have**.

## Alternative: If We Had Used MCP

**Hypothetical MCP Setup:**

```json
// .kiro/mcp/qrng_mcp.json
{
  "name": "qrng-server",
  "command": "python",
  "args": ["-m", "mcp_servers.qrng"],
  "tools": [
    {
      "name": "get_quantum_random",
      "description": "Get quantum random number from ANU QRNG",
      "parameters": {
        "count": {"type": "integer", "default": 1}
      }
    }
  ]
}
```

**Additional Work Required:**
1. Write MCP server implementation
2. Handle protocol errors
3. Test protocol communication
4. Document MCP setup for deployment
5. Manage MCP server lifecycle

**Estimated Additional Time:** 6-8 hours

**Benefit Gained:** None (same functionality as direct implementation)

## Final Thoughts

We're **not against MCP**—it's a powerful tool for the right use case. But for Yoru Majo, direct implementation was:
- **Faster** (2-3 hours vs 8-12 hours)
- **Simpler** (no protocol layer)
- **Easier to debug** (standard HTTP)
- **Easier to deploy** (no MCP server management)

**When we'd use MCP in the future:**
- Building a multi-agent system with tool sharing
- Creating a plugin ecosystem for users
- Integrating 10+ external services
- Needing cross-session tool state

For this hackathon project with 3 simple APIs, **direct implementation was the pragmatic choice**.

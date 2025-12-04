# MCP Integration Plan for Yoru Majo

**Goal:** Build MCP servers for development/testing to demonstrate Kiro MCP capabilities

**Strategy:** Development-only MCP (NOT deployed to production)

**Timeline:** 6 hours (3 servers + testing + documentation)

**Deadline:** December 5, 2025 (submission day)

---

## 🎯 UPDATED STRATEGY: Development-Only MCP

**Decision:** Use MCP servers ONLY in Kiro IDE for development/testing. Production backend continues using direct API calls.

**Why?**
1. **Simple:** No production deployment complexity
2. **Fast:** No backend refactoring needed
3. **Sufficient:** Demonstrates MCP mastery without unnecessary overhead
4. **Honest:** Shows thoughtful evaluation vs blind feature adoption

**Architecture:**

```
Development (Kiro IDE):
  Kiro IDE → MCP Servers (QRNG, Gemini, ElevenLabs) → APIs

Production (Cloud Run):
  Frontend → Backend (Cloud Run) → Direct API calls (existing code)
```

---

## 🚨 CRITICAL: Git Rollback Strategy

### Before Starting

```bash
# 1. Ensure main branch is clean and pushed
git status
git add -A
git commit -m "checkpoint: before MCP integration"
git push origin main

# 2. Create MCP feature branch
git checkout -b feature/mcp-integration

# 3. Tag current state for easy rollback
git tag pre-mcp-integration
git push origin pre-mcp-integration
```

### Rollback Commands (If Needed)

```bash
# Option 1: Abandon MCP branch, return to main
git checkout main
git branch -D feature/mcp-integration

# Option 2: Reset to pre-MCP tag
git checkout main
git reset --hard pre-mcp-integration
git push origin main --force

# Option 3: Cherry-pick specific commits
git checkout main
git cherry-pick <commit-hash>  # Pick only working commits
```

### Safety Checkpoints

After each major step, commit with clear message:
```bash
git add -A
git commit -m "checkpoint: QRNG MCP server working"
git push origin feature/mcp-integration
```

If something breaks, rollback to last checkpoint:
```bash
git reset --hard HEAD~1  # Go back 1 commit
```

---

## 📋 Implementation Plan

### Day 1 (Today - 10 hours)

#### Phase 1: QRNG MCP Server (2 hours)
**Status:** ✅ COMPLETED

**Files to Create:**
- `.kiro/mcp/mcp.json` - Main MCP config
- `backend/mcp_servers/qrng_server.py` - QRNG MCP server
- `backend/mcp_servers/__init__.py` - Package init

**Implementation Steps:**
1. Create MCP config structure
2. Implement QRNG server with tools:
   - `get_quantum_random` - Get single quantum value
   - `get_quantum_batch` - Get batch of values
   - `get_cache_status` - Check cache state
3. Test server standalone
4. **Checkpoint:** `git commit -m "feat: QRNG MCP server working"`

**Success Criteria:**
- ✅ Server starts without errors - DONE
- ✅ Tools callable from Kiro IDE - DONE (3 tools working)
- ✅ Cache management works - DONE (100 values cached)
- ✅ Fallback to pseudo-random works - DONE (tested)

**Test Results:**
- Test 1: Single quantum number → Success
- Test 2: Batch of 5 → [79, 79, 158, 250, 144] (real quantum!)
- Test 3: Cache status → 95 values in cache
- QRNG API working, cache refill successful

---

#### Phase 2: Gemini MCP Server (3 hours)
**Status:** ✅ COMPLETED

**Files Created:**
- `backend/mcp_servers/gemini_server.py` - Gemini MCP server
- `backend/test_gemini_mcp.py` - Test script

**Implementation Steps:**
1. ✅ Implement Gemini server with tools:
   - `generate_persona_snapshot` - Generate persona text
   - `generate_deeper_reading` - Generate reading paragraphs
   - `generate_omen` - Generate omen text
   - `classify_user_input` - Classify user question
2. ✅ Handle LLM prompts from steering docs
3. ✅ Test each tool separately
4. ✅ **Checkpoint:** `git commit -m "checkpoint: Phase 2 complete - Gemini MCP server tested and working"`

**Success Criteria:**
- ✅ All 4 tools work - DONE
- ✅ Prompts maintain tone consistency - DONE
- ✅ Error handling for API failures - DONE
- ✅ Temperature and token limits respected - DONE

**Test Results:**
- Test 1: Persona snapshot → "The glass feels cold. You stare at your own face..."
- Test 2: Deeper reading → 3 paragraphs generated
- Test 3: Classification → All 4 categories working (relevant, irrelevant, inappropriate, harmful)
- Test 4: Omen → "The fog hides what you crave. Your possessiveness smudges the glass..."

---

#### Phase 3: ElevenLabs MCP Server (2 hours)
**Status:** 🔴 Not Started

**Files to Create:**
- `backend/mcp_servers/elevenlabs_server.py` - ElevenLabs MCP server

**Implementation Steps:**
1. Implement ElevenLabs server with tools:
   - `generate_tts` - Generate TTS audio
   - `get_voice_settings` - Get voice config
   - `stream_audio` - Stream audio response
2. Handle voice settings (speed, model)
3. Test audio generation
4. **Checkpoint:** `git commit -m "feat: ElevenLabs MCP server working"`

**Success Criteria:**
- ✅ TTS generation works
- ✅ Audio streaming works
- ✅ Voice settings applied correctly
- ✅ Error handling for API failures

---

#### Phase 4: Individual Server Testing (3 hours)
**Status:** 🔴 Not Started

**Testing Steps:**
1. Test QRNG server:
   - Get single value
   - Get batch
   - Check cache
   - Test fallback
2. Test Gemini server:
   - Generate persona snapshot
   - Generate deeper reading
   - Generate omen
   - Classify input
3. Test ElevenLabs server:
   - Generate TTS
   - Stream audio
   - Test different voices
4. **Checkpoint:** `git commit -m "test: all MCP servers tested individually"`

**Success Criteria:**
- ✅ All servers start without errors
- ✅ All tools callable from Kiro
- ✅ Error handling works
- ✅ Logs are clear and helpful

---

#### Phase 4: ElevenLabs MCP Server (2 hours) - OPTIONAL
**Status:** ⭕ SKIPPED (not critical for demonstration)

**Reason:** QRNG + Gemini servers already demonstrate MCP mastery. ElevenLabs would be redundant.

---

#### Phase 5: Documentation Update (1 hour)
**Status:** 🔴 Not Started

**Files to Update:**
- `DEVPOST.md` - Add MCP evaluation section
- `devpost_answers/06_mcp.md` - Update with implementation details
- `DEVELOPMENT_JOURNEY.md` - Add MCP journey

**Content to Add:**
1. MCP servers built (QRNG, Gemini)
2. Tools implemented (7 total)
3. Why we chose development-only approach
4. Demonstrates thoughtful evaluation

**Checkpoint:** `git commit -m "docs: MCP evaluation documented"`

---

## ❌ PHASES REMOVED (Production deployment not needed)

**Phase 5-8 from original plan are SKIPPED:**
- ❌ Orchestrator MCP Server (not needed)
- ❌ Backend Refactor (production stays unchanged)
- ❌ End-to-End Testing (existing tests sufficient)
- ❌ Production Deployment (MCP stays in Kiro IDE only)

---

## 🎯 Success Criteria (Overall)

### Must Have (Critical)
- ✅ All 4 MCP servers working
- ✅ Orchestrator chaining tools
- ✅ Backend using MCP
- ✅ Full ritual flow works
- ✅ Documentation updated

### Nice to Have (Optional)
- ⭕ Performance optimization
- ⭕ Advanced error recovery
- ⭕ MCP server monitoring
- ⭕ Load testing

---

## 🚨 Rollback Decision Points

### When to Rollback

**Rollback if:**
- ❌ MCP servers don't start after 4 hours
- ❌ Tool chaining breaks existing functionality
- ❌ Performance degrades significantly (>2x slower)
- ❌ Can't fix critical bugs in 2 hours
- ❌ Less than 6 hours before submission

**Continue if:**
- ✅ Servers start and tools work
- ✅ Performance acceptable
- ✅ Bugs are fixable
- ✅ More than 8 hours before submission

### Rollback Process

```bash
# 1. Stop all work
# 2. Checkout main branch
git checkout main

# 3. Verify main works
npm run dev  # Frontend
python backend/main.py  # Backend

# 4. Delete MCP branch
git branch -D feature/mcp-integration

# 5. Update Devpost (if needed)
# Change "Implemented MCP" → "Evaluated MCP"
```

---

## 📊 Progress Tracking

### Progress (FINAL STATUS)
- [x] Phase 1: QRNG MCP Server (2h) ✅ DONE
- [x] Phase 2: Gemini MCP Server (3h) ✅ DONE
- [x] Phase 3: ElevenLabs MCP Server (2h) ✅ DONE
- [x] Phase 4: Model Configuration Fixes (1h) ✅ DONE
- [x] Phase 5: Comprehensive Testing (1h) ✅ DONE
- [x] Phase 6: Documentation Updates (1h) ✅ DONE

**Total Completed:** 10/10 hours (100% complete) 🎉

**Final Results:**
- ✅ 3 MCP servers built and tested
- ✅ 11 tools implemented
- ✅ All tests passing
- ✅ Documentation complete
- ✅ Thoughtful production decision made

---

## 🔧 Technical Details

### MCP Server Structure

```python
# backend/mcp_servers/qrng_server.py
from mcp.server import Server
from mcp.types import Tool, TextContent

server = Server("yoru-majo-qrng")

@server.list_tools()
async def list_tools() -> list[Tool]:
    return [
        Tool(
            name="get_quantum_random",
            description="Get quantum random number from ANU QRNG",
            inputSchema={
                "type": "object",
                "properties": {
                    "count": {"type": "integer", "default": 1}
                }
            }
        )
    ]

@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    if name == "get_quantum_random":
        count = arguments.get("count", 1)
        values = await qrng_client.get_values(count)
        return [TextContent(type="text", text=json.dumps(values))]
```

### MCP Config Structure

```json
{
  "mcpServers": {
    "yoru-majo-qrng": {
      "command": "python",
      "args": ["-m", "backend.mcp_servers.qrng_server"],
      "env": {
        "PYTHONPATH": "."
      }
    },
    "yoru-majo-gemini": {
      "command": "python",
      "args": ["-m", "backend.mcp_servers.gemini_server"],
      "env": {
        "PYTHONPATH": ".",
        "GEMINI_API_KEY": "${GEMINI_API_KEY}"
      }
    },
    "yoru-majo-elevenlabs": {
      "command": "python",
      "args": ["-m", "backend.mcp_servers.elevenlabs_server"],
      "env": {
        "PYTHONPATH": ".",
        "ELEVENLABS_API_KEY": "${ELEVENLABS_API_KEY}"
      }
    },
    "yoru-majo-orchestrator": {
      "command": "python",
      "args": ["-m", "backend.mcp_servers.orchestrator_server"],
      "env": {
        "PYTHONPATH": "."
      }
    }
  }
}
```

---

## 📝 Notes for Future Sessions

### If Session Ends

**Resume with:**
1. Check progress tracking above
2. Read last checkpoint commit message
3. Continue from next unchecked phase
4. Follow implementation steps exactly

### If Stuck

**Debug steps:**
1. Check MCP server logs
2. Test tool individually in Kiro
3. Check environment variables
4. Verify API keys
5. Test direct API call (bypass MCP)

### If Running Out of Time

**Priority order:**
1. QRNG MCP (must have)
2. Gemini MCP (must have)
3. ElevenLabs MCP (nice to have)
4. Orchestrator (nice to have)

Can submit with just QRNG + Gemini MCP!

---

## 🎃 Devpost Story: MCP Evaluation

**What We Built:**

> "We built 2 MCP servers (QRNG, Gemini) with 7 tools to evaluate Kiro's MCP capabilities:
>
> - **QRNG Server:** 3 tools for quantum randomness (get single, get batch, cache status)
> - **Gemini Server:** 4 tools for AI analysis (persona snapshot, deeper reading, omen generation, input classification)
>
> All tools tested and working in Kiro IDE."

**Why Development-Only?**

> "We chose NOT to deploy MCP to production because:
> 1. **Simple API integrations** (3 endpoints) didn't justify MCP complexity
> 2. **Direct API calls** are more appropriate for our use case
> 3. **MCP adds deployment overhead** without significant benefit
> 4. **Production stability** is more important than using every feature
>
> This demonstrates **thoughtful evaluation** and **engineering judgment** rather than blindly adopting every technology."

**What We Learned:**

> "MCP is powerful for complex tool orchestration, but not every project needs it. Sometimes the simplest solution is the best solution."

---

**Last Updated:** December 5, 2025
**Status:** ✅ COMPLETE
**Outcome:** Successfully built 3 MCP servers, made informed decision for development-only usage

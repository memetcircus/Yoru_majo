# MCP Integration Plan for Yoru Majo

**Goal:** Implement full MCP architecture with 4 servers + orchestrator

**Timeline:** 20 hours (10 today + 10 tomorrow)

**Deadline:** December 5, 2025 (submission day)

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
**Status:** 🔴 Not Started

**Files to Create:**
- `backend/mcp_servers/gemini_server.py` - Gemini MCP server

**Implementation Steps:**
1. Implement Gemini server with tools:
   - `generate_persona_snapshot` - Generate persona text
   - `generate_deeper_reading` - Generate reading paragraphs
   - `generate_omen` - Generate omen text
   - `classify_user_input` - Classify user question
2. Handle LLM prompts from steering docs
3. Test each tool separately
4. **Checkpoint:** `git commit -m "feat: Gemini MCP server working"`

**Success Criteria:**
- ✅ All 4 tools work
- ✅ Prompts maintain tone consistency
- ✅ Error handling for API failures
- ✅ Temperature and token limits respected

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

### Day 2 (Tomorrow - 10 hours)

#### Phase 5: Orchestrator MCP Server (3 hours)
**Status:** 🔴 Not Started

**Files to Create:**
- `backend/mcp_servers/orchestrator_server.py` - Main orchestrator

**Implementation Steps:**
1. Implement orchestrator with tools:
   - `generate_full_analysis` - Chain QRNG → Gemini (persona + reading)
   - `generate_omen_pipeline` - Chain QRNG → Gemini (omen)
   - `generate_with_tts` - Chain Gemini → ElevenLabs
   - `full_ritual_pipeline` - Chain all three services
2. Implement tool chaining logic
3. Handle errors in chain (retry, fallback)
4. **Checkpoint:** `git commit -m "feat: orchestrator MCP server working"`

**Success Criteria:**
- ✅ Tool chaining works
- ✅ Error handling in chain
- ✅ State management across tools
- ✅ Logging for debugging

---

#### Phase 6: Backend Refactor (3 hours)
**Status:** 🔴 Not Started

**Files to Modify:**
- `backend/main.py` - Update endpoints to use MCP
- `backend/hooks/clients.py` - Add MCP client wrappers
- `backend/logic/omen_generator.py` - Use MCP orchestrator

**Implementation Steps:**
1. Create MCP client wrapper in `clients.py`
2. Update `/api/analysis/complete` to use orchestrator
3. Update `/api/omen/ask` to use orchestrator
4. Keep fallback to direct API if MCP fails
5. **Checkpoint:** `git commit -m "refactor: backend using MCP"`

**Success Criteria:**
- ✅ All endpoints work with MCP
- ✅ Fallback to direct API works
- ✅ No breaking changes to frontend
- ✅ Error messages clear

---

#### Phase 7: End-to-End Testing (2 hours)
**Status:** 🔴 Not Started

**Testing Steps:**
1. Test full ritual flow:
   - Start session
   - Complete rounds
   - Get analysis (via MCP)
   - Ask question
   - Get omen (via MCP)
2. Test error scenarios:
   - MCP server down
   - API failures
   - Network issues
3. Test performance:
   - Latency comparison (MCP vs direct)
   - Memory usage
   - Concurrent requests
4. **Checkpoint:** `git commit -m "test: end-to-end MCP integration working"`

**Success Criteria:**
- ✅ Full ritual works end-to-end
- ✅ Error handling works
- ✅ Performance acceptable
- ✅ No regressions

---

#### Phase 8: Documentation Update (2 hours)
**Status:** 🔴 Not Started

**Files to Update:**
- `DEVPOST.md` - Add MCP section
- `DEVTO_BLOG.md` - Add MCP section
- `devpost_answers/06_mcp.md` - Rewrite with implementation details
- `DEVELOPMENT_JOURNEY.md` - Add MCP journey
- `README.md` - Add MCP architecture diagram

**Content to Add:**
1. MCP architecture diagram
2. Tool chaining examples
3. Benefits of MCP approach
4. Comparison: Direct API vs MCP
5. Lessons learned

**Checkpoint:** `git commit -m "docs: MCP integration documented"`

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

### Day 1 Progress
- [x] Phase 1: QRNG MCP Server (2h) ✅ DONE
- [ ] Phase 2: Gemini MCP Server (3h) 🔄 IN PROGRESS
- [ ] Phase 3: ElevenLabs MCP Server (2h)
- [ ] Phase 4: Individual Testing (3h)

**Total Day 1:** 2/10 hours (20% complete)

### Day 2 Progress
- [ ] Phase 5: Orchestrator (3h)
- [ ] Phase 6: Backend Refactor (3h)
- [ ] Phase 7: E2E Testing (2h)
- [ ] Phase 8: Documentation (2h)

**Total Day 2:** 0/10 hours

**Overall Progress:** 2/20 hours (10% complete) 🚀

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

## 🎃 Frankenstein Angle for Devpost

**MCP Integration Story:**

> "We stitched together 4 MCP servers into an orchestrator that chains quantum randomness, AI analysis, and voice synthesis. This is the ultimate Frankenstein moment: taking incompatible technologies and forcing them to communicate through Kiro's MCP protocol.
>
> The orchestrator acts as the 'brain' that coordinates:
> 1. QRNG server → Quantum random number
> 2. Gemini server → AI analysis using quantum seed
> 3. ElevenLabs server → Voice synthesis of AI output
> 4. All chained together in a single MCP pipeline
>
> This demonstrates not just MCP usage, but MCP mastery—building a multi-server architecture that wouldn't be possible with direct API calls."

---

**Last Updated:** December 4, 2025
**Status:** Ready to start
**Next Step:** Create feature branch and begin Phase 1

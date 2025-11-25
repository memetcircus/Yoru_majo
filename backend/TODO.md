# Yoru Majo Backend - TODO Checklist

## ✅ Critical (COMPLETED!)

### 1. ✅ Implement LLM Integration

**File**: `backend/hooks/clients.py`

#### AnalysisClient.analyze()
- [x] Add `google-generativeai` import
- [x] Initialize Gemini client in `__init__`
- [x] Build system prompt from spec
- [x] Build user prompt with selections and scores
- [x] Call Gemini API
- [x] Parse JSON response safely
- [x] Handle errors with fallback
- [x] Test with real API key

**Status**: ✅ COMPLETE

#### OmenClient.generate_omen()
- [x] Build omen prompt with shadow_title, personality_digest, question
- [x] Call Gemini API to customize omen
- [x] Parse response
- [x] Handle errors with fallback
- [x] Test with real API key

**Status**: ✅ COMPLETE

---

### 2. ✅ Add Firestore Session Persistence

**File**: `backend/main.py`

- [x] Add `google-cloud-firestore` to `requirements.txt`
- [x] Initialize Firestore client
- [x] Create `sessions` collection
- [x] Replace in-memory dict with Firestore operations
- [x] Add session TTL (60 minutes)
- [x] Test session persistence across restarts

**Status**: ✅ COMPLETE

---

### 3. ✅ Add Error Handling

**Files**: All files in `backend/`

- [x] Add logging configuration
- [x] Wrap all external API calls in try/except
- [x] Add fallback responses for LLM failures
- [x] Add fallback for QRNG failures (already done)
- [x] Log errors with informative messages
- [x] Return user-friendly error messages

**Status**: ✅ COMPLETE

---

## 🟡 Important (Before Production)

### 4. Configure CORS

**File**: `backend/main.py`

- [ ] Get frontend domain from user
- [ ] Update `allow_origins` to restrict to frontend only
- [ ] Keep localhost for development
- [ ] Test CORS with real frontend

**Code location**: Line ~40 in `main.py`
```python
allow_origins=["*"],  # TODO: Restrict in production
```

**Estimated time**: 15 minutes

---

### 5. Add Rate Limiting

**File**: `backend/main.py`

- [ ] Add `slowapi` to `requirements.txt`
- [ ] Configure rate limiter
- [ ] Add limits to all endpoints
- [ ] Test rate limiting

**Estimated time**: 1 hour

---

### 6. Add Input Validation

**File**: `backend/models/events.py`

- [ ] Add validators for card IDs (A1-F8 format)
- [ ] Add validators for session IDs (UUID format)
- [ ] Add validators for round indices
- [ ] Add validators for mode values
- [ ] Test validation with invalid inputs

**Estimated time**: 1 hour

---

### 7. Integration Testing

**File**: New file `backend/tests/test_integration.py`

- [ ] Test complete normal mode flow
- [ ] Test complete deep mode flow
- [ ] Test all safety routes
- [ ] Test error cases
- [ ] Test with real LLM
- [ ] Test with real QRNG

**Estimated time**: 2-3 hours

---

## 🟢 Nice to Have (Post-Launch)

### 8. Add Unit Tests

**Files**: New files in `backend/tests/`

- [ ] Test scoring logic
- [ ] Test profile builder
- [ ] Test QRNG client
- [ ] Test session state models
- [ ] Test event models
- [ ] Achieve >80% code coverage

**Estimated time**: 4-6 hours

---

### 9. Add Monitoring

**File**: `backend/main.py`

- [ ] Add Cloud Monitoring client
- [ ] Track API latency
- [ ] Track error rates
- [ ] Track QRNG cache hit rate
- [ ] Track LLM call success rate
- [ ] Set up alerts

**Estimated time**: 2-3 hours

---

### 10. Add Caching

**File**: New file `backend/cache.py`

- [ ] Add Redis client
- [ ] Cache session state
- [ ] Cache analysis results
- [ ] Add cache invalidation
- [ ] Test cache performance

**Estimated time**: 3-4 hours

---

### 11. Optimize Performance

**Files**: Various

- [ ] Profile API endpoints
- [ ] Optimize LLM prompts
- [ ] Reduce API call latency
- [ ] Add connection pooling
- [ ] Optimize JSON serialization

**Estimated time**: 4-6 hours

---

### 12. Add Analytics

**File**: New file `backend/analytics.py`

- [ ] Track session completion rates
- [ ] Track omen template distribution
- [ ] Track QRNG usage
- [ ] Track average session duration
- [ ] Export to BigQuery

**Estimated time**: 3-4 hours

---

## Implementation Order

### Phase 1: MVP (Week 1)
1. ✅ Core game logic (DONE)
2. ✅ API endpoints (DONE)
3. ✅ QRNG integration (DONE)
4. 🔴 LLM integration (TODO)
5. 🔴 Firestore persistence (TODO)
6. 🔴 Error handling (TODO)

### Phase 2: Production Ready (Week 2)
7. 🟡 CORS configuration (TODO)
8. 🟡 Rate limiting (TODO)
9. 🟡 Input validation (TODO)
10. 🟡 Integration testing (TODO)

### Phase 3: Polish (Week 3+)
11. 🟢 Unit tests (TODO)
12. 🟢 Monitoring (TODO)
13. 🟢 Caching (TODO)
14. 🟢 Performance optimization (TODO)
15. 🟢 Analytics (TODO)

---

## Quick Reference

### Files to Edit

**Critical:**
- `backend/hooks/clients.py` - LLM integration
- `backend/main.py` - Firestore persistence
- `backend/requirements.txt` - Add dependencies

**Important:**
- `backend/main.py` - CORS, rate limiting
- `backend/models/events.py` - Input validation

**Nice to Have:**
- `backend/tests/` - Testing
- `backend/analytics.py` - Analytics
- `backend/cache.py` - Caching

### Dependencies to Add

```txt
# Critical
google-generativeai>=0.3.2
google-cloud-firestore>=2.14.0

# Important
slowapi>=0.1.9

# Nice to Have
pytest>=7.4.3
redis>=5.0.1
google-cloud-monitoring>=2.18.0
```

### Environment Variables Needed

```env
# Already configured
GEMINI_API_KEY=...
GOOGLE_PROJECT_ID=...
ELEVENLABS_API_KEY=...
PORT=8080

# May need to add
FIRESTORE_COLLECTION=sessions
SESSION_TTL_MINUTES=60
REDIS_HOST=localhost
REDIS_PORT=6379
```

---

## Testing Checklist

### Before Each Deployment

- [ ] Run `python test_api.py` - All tests pass
- [ ] Test health check endpoint
- [ ] Test session creation
- [ ] Test card selection flow
- [ ] Test round completion
- [ ] Test analysis generation
- [ ] Test omen generation
- [ ] Test all safety routes
- [ ] Check logs for errors
- [ ] Verify QRNG cache working
- [ ] Verify LLM responses correct

### Before Production Launch

- [ ] Load testing (100+ concurrent users)
- [ ] Security audit
- [ ] CORS properly configured
- [ ] Rate limiting working
- [ ] Error handling comprehensive
- [ ] Monitoring dashboards set up
- [ ] Alerts configured
- [ ] Backup strategy in place
- [ ] Rollback plan documented
- [ ] Frontend integration tested

---

## Questions to Answer

1. **LLM Model**: Use `gemini-2.5-flash` or `gemini-2.5-pro`?
2. **Session TTL**: 60 minutes or different?
3. **Classification**: Where should it happen? (separate service recommended)
4. **Error Fallbacks**: Generic text or error to frontend?
5. **Rate Limits**: What limits per endpoint?
6. **Caching**: Redis or Memorystore?
7. **Analytics**: BigQuery or Cloud Logging?

---

## Completion Status

- ✅ **Core Implementation**: 90% complete
- 🔴 **Critical TODOs**: 3 items (6-9 hours)
- 🟡 **Important TODOs**: 4 items (5-7 hours)
- 🟢 **Nice to Have**: 5 items (16-23 hours)

**Total estimated time to production**: 11-16 hours

---

## Notes

- All game logic is complete and tested
- All API endpoints are working
- QRNG integration is production-ready
- Architecture is clean and modular
- Documentation is comprehensive
- Only missing: LLM calls and persistence

**The backend is 90% done and ready for the final 10%!**

# RAVIX — Phase 9 Test Report

**Date:** 2026-12-29
**Runner:** Vitest v5.1.2

## `tests/unit/phase9AI.test.js` (5 tests)
- Disabled provider graceful error & circuit breaker open/reset behavior.
- Prompt injection detection, secret redaction, and `<untrusted_knowledge_data>` wrapping.
- Tool allowlist enforcement & advisory-only moderation (blocks automatic bans from AI predictions).
- Configurable token cost calculation & budget limit checks.
- Guild/user unique indexes on `AIConfiguration`, `AIKnowledgeDocument`, `AIConversation`, plus full command loading (61+ commands, 0 duplicates).

## Limitations
- No live LLM provider adapter (OpenAI/Gemini HTTP calls) is enabled yet — `providerFactory.js` safely returns `DisabledAIProvider` until a concrete adapter and API key are configured.

# Architecture Rules

- Deletion confirmations use explicit item names and removal/preservation summaries at the UI action; the shared confirmation gate cancels on navigation or identity change and never replaces server permissions or deletion guards.

- Public document submissions derive account ownership from the validated locked link, never browser identity; CPF-protected saved content is returned only by the CPF authentication RPC and PDFs use that persisted content on reopen.

- Smoke integrity fixtures and Realtime subscription checks share test-only helpers under tests/smoke, with local behavioral regression coverage so CI failures cannot be hidden by skipped or normalized assertions.
- Run smoke files sequentially with Vitest's supported worker settings because their fixtures share the test account and professional, making parallel database operations interfere with Realtime checks.

- Appointment package membership is proven only by explicit session IDs; standalone origin cannot be converted by heuristics, and batch scheduling inserts the exact session link before synchronization. Display numbering is separate from immutable template step identity to preserve procedures during historical corrections.

- Backend operations own definitive business transitions; frontend validation and cache are advisory only, because retries and concurrent devices must obey the same database rules.
- Service kit steps are self-contained in services.service_components (name, duration, price, professional, room, equipment) validated by validate_kit_steps; kit appointments store price_snapshot and pricing reads appointmentBasePrice, so editing standalone services never changes kits.
- Single-item cash sales use create_single_sale_atomic with a stable request ID and invoker RLS; sales, bookable inventory, ledger and exact stock deductions commit together so failures cannot leave partial sales.
- Multi-item checkout uses create_multi_item_sale_atomic with invoker RLS and a basket request identity; catalog prices, payment fees, item-linked ledger, deferred installments, credit and stock commit together rather than browser compensation.
- Package price/name guards validate only new or changed values, and application quantity guards allow incomplete drafts but reject invalid supplied amounts; unrelated edits must not rewrite legacy records or appointment times.
- Cash transaction creation uses create_cash_transaction_atomic and an insert guard deriving register ownership/status server-side; direct callers cannot select a different professional or a closed register.
- Database settings guards validate business invariants on every write while retaining invoker RLS; frontend formatting is not authoritative.
- Clear query/mutation caches on authenticated identity changes and reject stale profile responses; never automatically retry mutations globally because non-idempotent legacy paths still exist.

- Product usage lifecycle uses product_usage_records and transactional lifecycle RPCs as its sole authority; purchases/products are read mirrors so manual dates, version checks and stock movements cannot diverge.
- Manual daily consumption uses permission-checked atomic record/cancel RPCs with request IDs and audited stock quantities; persisted cycle consumption alone supplies historical per-service statistics so current links cannot redistribute prior usage.

- Receipt PDF summary positioning must use the pure `receiptPdfLayout` helper so spacing and page-break behavior remain regression-testable.- Document fill links freeze a template snapshot (content, version, field schema) at creation and clients submit `{field_id, value}` pairs validated by `submit_document_fill_validated`; never fill by position or from the live template, so edits never shift answers.
- Application records (fichas) lock once completed; corrections only via amend_application_record RPC creating a linked new record, so clinical history stays immutable.
- Application editors save records, items and field values through save_application_record_atomic with a stable draft ID and optimistic version; clinic-local dates and template snapshots are resolved on the server to prevent partial writes and device-dependent history.
- Application editor geometry follows visualViewport directly, with one field scroller and separate action footer; never subtract keyboard height again from the measured visible height.
- Payables desktop tables use a bounded fluid container and stable vertical scrollbar gutter, not content-sized nested horizontal scrollers, to avoid resize feedback while preserving the shared Table component.
- Appointment payment button/label comes only from getPaymentAction in src/lib/paymentAction.ts (package linkage first, step price second) so zero-price package steps never hide the package balance.
- Package 'paid' state and payment method come from financial_entries (resolvePackagePayment in src/lib/packageLedger.ts); session amount_paid without a ledger entry is flagged, never counted.
- Sequential package session changes go through process_package_session_operation (row lock, idempotency key, package_audit_logs in the same transaction) and touch only the requested session; DB triggers enforce one active row per step, the contracted session limit and reason-gated reopen, so no client path can shift or duplicate sessions.
- RLS policies wrap row-independent permission helpers in (SELECT fn()) so Postgres evaluates them once per query instead of once per row; keep this pattern in new policies.
- React Query cache persists to IndexedDB per user (src/lib/queryPersistence.ts) and is wiped on identity change; pages render cached data first and revalidate in background. Realtime invalidations are batched in a 250ms window.
- Bulk deletion goes through bulk_delete_items (invoker RLS, per-item subtransactions reusing the single-item cascade RPCs) so one blocked item never aborts the rest and rules match single deletes.
- Client file removal is queued by AFTER DELETE triggers into storage_cleanup_jobs and drained by process-storage-cleanup (after deletes and daily cron), so every path including account purge frees Storage without trusting browser paths.
- Shared deletion cleanup checks Storage/delete responses and invalidates dependent queries; account-wide file deletion must await a server-authorized durable cleanup job, because deleting the client first invalidates client-based Storage permissions.

- Daily orphan cleanup runs purge_orphan_rows() from process-storage-cleanup (service_role only), so leftovers of deleted items never accumulate.
- Unpaid accounts are purged by purge-unpaid-accounts (daily cron, CRON_SECRET) 90 days after suspension using the pure rule in _shared/unpaidPurge.ts; it re-reads status and checks payments before deleting.
- Activity logs are not kept: access_logs/audit_logs/audit_log inserts are discarded by BEFORE INSERT triggers and no code reads or writes them (owner decision to save storage); operational ledgers (package_audit_logs, boleto_audit_log, payments_audit, product_usage_events) stay.

- Embeddings: util.process_embeddings uses batch_size 3 / max_requests 1, cron every 30s, IVFFlat lists=1 (no HNSW) on clients, services, package_templates, products, client_consultation_notes, client_documents, and the embed function uses one postgres connection (max: 1); keeps the free-tier database within RAM and connection limits.
- Smart search: semantic-search verifies the JWT and calls search_hora_pro_ai (SECURITY INVOKER, authenticated only) with the user token, so RLS alone scopes results; never pass an account id from the browser.
- Professional deletion uses force_delete_professional(id, mode): 'detach' keeps records unassigned, 'purge' reuses the client/appointment/service cascade RPCs; both are admin- and tenant-checked server-side.
- The page scrolls on the window: never make html and body overflow auto/hidden together (body became a dead scroll container that, with overscroll-behavior none, swallowed wheel scrolling on desktop/tablet).

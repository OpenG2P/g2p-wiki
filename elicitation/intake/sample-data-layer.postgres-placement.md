# Interview guide — `data-layer.postgres-placement`  [SYNTHETIC TEST DATA]

> ⚠️ **This is a fabricated sample** used only to exercise `wiki elicit synthesise`.
> The answers below are illustrative, not real OpenG2P deployment knowledge. The
> synthesised page lands in `lessons/proposed/` (the review queue) and should be
> discarded, not promoted.

> **Area:** Data layer (PostgreSQL, OpenSearch, Kafka, Redis)  ·  **Status:** partial  ·  **Tacit:** yes

## What we're trying to learn

**In-cluster vs external/standalone PostgreSQL — when, and how is it set up?**

## Open questions (please answer)

**Q1. At what point do you move Postgres out of the cluster, and how do you migrate it live?**

_Answer:_ As an illustrative rule of thumb, keep Postgres in-cluster for single-node sandboxes and small pilots (under roughly a few hundred thousand records). Move it to a dedicated VM once the registry is the system of record for a live program, or past ~1–2 million records, or when the client requires independent DB backups/HA. For a live move we stand up the external instance, replicate, then cut over during a maintenance window by repointing the DB connection values and restarting the API services; the db-seed job must not re-run against the populated external DB.

**Q2. What goes wrong when teams keep it in-cluster too long?**

_Answer:_ The most common failures are storage exhaustion on the NFS-backed PVC, noisy-neighbour CPU contention with the API/worker pods degrading query latency, and painful restores because the backup story for an in-cluster containerised Postgres is weaker than for a managed/standalone instance.

## Artifacts to attach (worth more than memory)

- [x] (sample) a sanitised description of a standalone Postgres VM spec: 8 vCPU / 32 GB / fast SSD, tuned shared_buffers and max_connections, daily base backup + WAL archiving.

<!-- meta: cell=data-layer.postgres-placement area=data-layer priority=15 tacit=true -->

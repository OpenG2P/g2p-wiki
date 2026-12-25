---
title: No Space Left on the Device Warning
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-no-space-left-on-the-device-warning
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting/no-space-left-on-the-device-warning.md
related:
  - entity-openg2p-deployment
tags:
  - deployment
  - troubleshooting
  - storage
  - logrotate
  - nfs
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 26b4a66e08b08d06ddb288873ade1d7ab099e00cccf50941761abc6b5c32731c
source_urls:
  - https://docs.openg2p.org/operations/deployment/deployment-guide/troubleshooting-section/no-space-left-on-the-device-warning
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting/no-space-left-on-the-device-warning.md`, part of the OpenG2P deployment guide troubleshooting section.

## Summary

This guide addresses storage exhaustion warnings caused by excessive log accumulation on NFS server nodes. The fix is to reconfigure `logrotate` to rotate logs hourly (instead of weekly), cap the log set to 6 rotations, set `maxsize 0` to trigger rotation on schedule regardless of size, and update the systemd `logrotate.timer` to fire hourly. An optional cleanup command removes already-compressed and aged log files to immediately recover disk space.

## Key claims

- The "no space left on device" warning is attributed to NFS server nodes accumulating log files.
- Default `rsyslog` logrotate configuration uses weekly rotation; the fix changes this to hourly with `rotate 6`.
- Setting `maxsize 0` in the logrotate config ensures rotation triggers on the time schedule rather than waiting for a size threshold.
- The systemd timer at `/lib/systemd/system/logrotate.timer` must be changed from `OnCalendar=daily` to `OnCalendar=hourly` and the daemon reloaded for the change to take effect.
- Compressed (`.gz`), numbered (`.1`), and `.old` log files under `/var/log/` can be manually deleted to immediately reclaim space.

## Terminology introduced

- **logrotate** — Linux utility for managing log file rotation, compression, and deletion; configured per-service under `/etc/logrotate.d/`.
- **logrotate.timer** — systemd timer unit that triggers the logrotate service on a schedule.

## Cross-references

- OpenG2P deployment guide (NFS server setup and node configuration)

## Notes for synthesis

- The guide does not identify which specific service or workload is the primary log producer causing the space issue; the fix is general log hygiene rather than targeted.
- No mention of alerting or monitoring thresholds to detect recurrence — a gap if this is being promoted to an operational runbook.
- The instruction to set `maxsize 0` is unconventional (zero typically means "no size limit"), so its exact semantics in this context may warrant verification against the installed logrotate version.

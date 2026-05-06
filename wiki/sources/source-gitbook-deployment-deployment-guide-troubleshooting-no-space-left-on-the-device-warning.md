---
title: No Space Left on the Device Warning
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-troubleshooting-no-space-left-on-the-device-warning
sources:
  - >-
    gitbook/deployment/deployment-guide/troubleshooting/no-space-left-on-the-device-warning.md
related: []
tags:
  - deployment
  - troubleshooting
  - storage
  - logrotate
  - nfs
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 26b4a66e08b08d06ddb288873ade1d7ab099e00cccf50941761abc6b5c32731c
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/troubleshooting/no-space-left-on-the-device-warning
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/troubleshooting/no-space-left-on-the-device-warning.md`, part of the OpenG2P deployment troubleshooting guides.

## Summary

This guide addresses storage exhaustion warnings caused by the NFS server on a cluster node. The prescribed fix is to configure `logrotate` to rotate logs hourly rather than daily, limiting retained log files to 6 and capping maximum log size at 0 (rotate immediately on any size). The guide also covers reloading the systemd `logrotate.timer` to trigger hourly rotation and optionally purging pre-existing compressed and rotated log files to immediately recover disk space.

## Key claims

- The "No Space Left on the Device" warning is caused by the NFS server on a node accumulating excessive log files.
- Setting `rotate 6`, changing the rotation frequency from `weekly` to `hourly`, and adding `maxsize 0` in `/etc/logrotate.d/rsyslog` resolves the issue.
- The logrotate timer at `/lib/systemd/system/logrotate.timer` must be changed from `OnCalendar=daily` to `OnCalendar=hourly` and the timer restarted via `systemctl`.
- The command `sudo logrotate -d /etc/logrotate.conf` can be used to dry-run and validate the configuration before applying.
- Residual compressed and rotated log files (`*.gz`, `*.1`, `*.old` under `/var/log/`) can be removed manually to immediately free storage.

## Terminology introduced

- **logrotate** — Linux utility used to manage log file rotation, compression, and deletion on a schedule.
- **logrotate.timer** — systemd timer unit that triggers the logrotate service; configured here for hourly execution.
- **maxsize 0** — logrotate directive that causes rotation to trigger regardless of file size (effectively on every rotation cycle).

## Cross-references

- NFS server (node-level storage component referenced as the source of the disk pressure)
- OpenG2P Kubernetes cluster nodes (the environment where this fix is applied)

## Notes for synthesis

- The guide is narrow and procedural; it does not explain why NFS-related log accumulation occurs or which specific logs grow unboundedly.
- `maxsize 0` is an unusual setting — it means rotate on every run regardless of size, which may be overly aggressive in some environments; synthesis passes covering storage or operations runbooks should flag this as a tradeoff.
- No mention of monitoring or alerting to prevent recurrence; a gap for any operations/observability concept page.

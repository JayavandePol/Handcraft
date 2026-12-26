# Docker and servers

## Docker

- **Published ports go around ufw.** Publish internal services on `127.0.0.1:5432:5432` or not at all.
- Small, maintained base image with a pinned version. Run as a non-root `USER`. Multi-stage build.
- No secrets in the image, `ARG` or `ENV` in the Dockerfile. `.dockerignore` has `.env` and `.git`.
- Never mount the Docker socket into an app. No `--privileged`; `cap_drop: ALL`, `no-new-privileges`, memory limits.
- Rebuild regularly for patches.

## Server

SSH with keys only, no root password login. Automatic security updates. Firewall: only what is needed. TLS everywhere. Databases and panels not on the public internet. Each app its own user and database account with few rights. Logs and alerts. Backups somewhere else, restore tested.

Sources: https://docs.docker.com/engine/network/packet-filtering-firewalls/, https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html

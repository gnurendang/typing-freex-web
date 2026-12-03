# Local Development with Podman & Docker Containers

This project ships a minimal local-dev container configuration (`compose.yaml` + `.containerignore`) based on `docker.io/library/node:24-slim` and `pnpm@12.26.0` so nothing pollutes your host OS.

---

## 1. Standard Startup

```bash
# Podman
podman compose up

# Docker
docker compose up
```

Once dependencies finish installing inside the isolated container volume, open **http://localhost:4321**.

---

## 2. Fixing `Cannot connect to the Docker daemon at unix:///run/user/1000/podman/podman.sock`

By default, `podman compose` delegates to the external `docker-compose` plugin, which requires the rootless **Podman API socket** (`podman.sock`) to be running.

### Option A — Non-systemd Distros (Devuan `runit`, MX Linux `SysVinit`, OpenRC)

```bash
mkdir -p "/run/user/$(id -u)/podman"
podman system service --time=0 "unix:///run/user/$(id -u)/podman/podman.sock" &
podman compose up
```

- `--time=0` keeps the socket alive for your current session. Use `--time=300` if you prefer auto-shutdown after 5 minutes of inactivity.

### Option B — `systemd`-based Distros (Debian, Ubuntu, Fedora, Arch)

```bash
systemctl --user enable --now podman.socket
podman compose up
```

### Option C — Socketless Alternative (`podman-compose`)

If you do not want to run `podman.sock` at all, install the native Python `podman-compose` provider:

```bash
sudo apt install podman-compose
podman-compose up
```

*(Optional)* Silence the `Executing external compose provider` notice by adding this to `~/.config/containers/containers.conf`:

```toml
[engine]
compose_warning_logs = false
```

### Option D — Direct Single-Command Fallback (`podman run`, No Compose Required)

If neither `podman compose` nor `podman-compose` is available:

```bash
podman run --rm -it \
  -p 4321:4321 \
  -v "$(pwd):/workspace" \
  -v typing_freex_node_modules:/workspace/node_modules \
  -w /workspace \
  -e ASTRO_TELEMETRY_DISABLED=1 \
  docker.io/library/node:24-slim \
  sh -c "corepack enable && corepack prepare pnpm@12.26.0 --activate && pnpm install && pnpm dev"
```

---

## 3. Useful Maintenance Commands

### Reset `node_modules` Volume (After Updating `package.json`)
If you previously ran an older version of `compose.yaml` and want a clean dependency reinstall:

```bash
podman compose down -v
podman compose up
```

### SELinux Hosts (Fedora / RHEL)
If you encounter permission errors reading `/workspace` inside the container, change the bind mount in `compose.yaml` from `.:/workspace:cached` to `.:/workspace:Z`.

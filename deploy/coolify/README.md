# Deploy the OpenBoard website with Coolify and Cloudflare Tunnel

This setup publishes the static landing page in `site/`. OpenBoard itself is a native macOS app; it is not a web service and cannot be made into one by deploying this container.

## 1. Create a Cloudflare Tunnel

1. In Cloudflare Zero Trust, create a named tunnel and choose the Docker connector instructions. Copy the tunnel token. Keep it secret; do not commit it to Git.
2. Add a **Published application route** for your hostname, for example `board.example.com`. Set the service/origin to `http://web:80`. The `web` hostname is the Compose service name, reachable by `cloudflared` on the stack's private Docker network.

## 2. Deploy from Coolify

1. Create a resource from this GitHub repository and select the `deploy/coolify-cloudflare-tunnel` branch (or merge these changes into your deployment branch first).
2. Choose the Docker Compose build/publish option and use `docker-compose.yml` at the repository root.
3. Add `CLOUDFLARE_TUNNEL_TOKEN` as a secret environment variable in Coolify, using the token from step 1. Do not add quotes or commit a `.env` file containing the token.
4. Deploy. Coolify builds the static site image and starts `cloudflared`. Check both services' logs/status in Coolify.

Do not publish a host port for `web` or configure a separate public Coolify domain for it; Cloudflare Tunnel routes to it privately. The public hostname and DNS are managed by the tunnel route in Cloudflare.

## What gets hosted

Only the static product website and its assets are hosted. The desktop application requires macOS 15 or later and stores its data locally on the Mac; this deployment does not provide remote app access, shared storage, or a backend/API.

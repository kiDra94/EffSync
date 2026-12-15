---
description: Put nginx or Caddy with TLS in front of EffSync, with the headers and the live connection it needs.
owner: Operator (school IT)
lastChecked: 2026-12-15
---

# Set up the reverse proxy

EffSync listens on `127.0.0.1:8080` (`EFFSYNC_BIND`, `EFFSYNC_PORT`). Your reverse proxy ends TLS and forwards everything there, with the forwarding headers and the WebSocket upgrade for the live chat.

## nginx

```nginx
server {
  listen 443 ssl;
  server_name effsync.schule.at;
  # ssl_certificate … (e.g. from certbot)

  add_header Strict-Transport-Security "max-age=31536000" always;

  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    # the live connection (Socket.IO)
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 1h;
    # uploads up to 25 MB
    client_max_body_size 26m;
  }
}

# plain HTTP only redirects to HTTPS
server {
  listen 80;
  server_name effsync.schule.at;
  return 301 https://$host$request_uri;
}
```

Then `sudo nginx -t && sudo systemctl reload nginx`.

## Caddy

```text
effsync.schule.at {
  reverse_proxy 127.0.0.1:8080
}
```

Caddy gets the certificate, passes the headers and the WebSocket upgrade itself.

## Check

```bash
curl -fsS https://effsync.schule.at/api/health   # {"status":"ok"}
curl -sI http://effsync.schule.at/ | head -1     # a redirect to https
```

In the browser, open the chat in two windows: a message appears in the other one at once. In the developer tools (Network, filter "WS"), `/socket.io/?…transport=websocket` shows status `101`.

::: warning Keep port 8080 private
The backend trusts `X-Forwarded-For` and `X-Forwarded-Proto` from the two proxies in front of it (`TRUST_PROXY=2`: yours and the frontend's nginx). Anyone who reaches port 8080 directly can forge them, and with them their address for the rate limits. Leave `EFFSYNC_BIND` on `127.0.0.1`, or put a firewall in front if the proxy runs on another machine. With one more proxy in front (e.g. a load balancer), raise `TRUST_PROXY` by one.
:::

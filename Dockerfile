FROM node:20-slim

# Install Python for the backend
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 python3-pip python3-venv && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ── Backend dependencies ───────────────────────────────────────────────
COPY requirements.txt .
RUN python3 -m pip install --no-cache-dir --break-system-packages -r requirements.txt

# ── Frontend dependencies ─────────────────────────────────────────────
COPY frontend/package.json frontend/
RUN cd frontend && npm install --legacy-peer-deps

# ── Copy source code ──────────────────────────────────────────────────
COPY backend/ backend/
COPY frontend/ frontend/
COPY run.sh .
RUN chmod +x run.sh

EXPOSE 8000 8081

CMD ["./run.sh"]

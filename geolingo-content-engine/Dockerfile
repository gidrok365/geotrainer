# --- admin UI build ---
FROM node:22-alpine AS ui
WORKDIR /ui
COPY admin-ui/package.json admin-ui/package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY admin-ui/ ./
RUN npm run build   # writes to ../geolingo/admin_static => /geolingo/admin_static

# --- engine ---
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 OMP_THREAD_LIMIT=1
RUN apt-get update && apt-get install -y --no-install-recommends \
      tesseract-ocr tesseract-ocr-script-latn tesseract-ocr-script-cyrl tesseract-ocr-script-grek \
      tesseract-ocr-script-arab tesseract-ocr-script-hebr tesseract-ocr-script-thai tesseract-ocr-script-hang \
      tesseract-ocr-script-jpan tesseract-ocr-script-deva tesseract-ocr-script-geor tesseract-ocr-script-armn \
      libgl1 libglib2.0-0 curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY pyproject.toml requirements.txt ./
COPY geolingo ./geolingo
COPY --from=ui /geolingo/admin_static ./geolingo/admin_static
RUN pip install --no-cache-dir -r requirements.txt && pip install --no-cache-dir --no-deps -e .
COPY data/seed ./data/seed
COPY tests ./tests
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD curl -fs http://localhost:8000/v1/health || exit 1
CMD ["sh", "-c", "geolingo init-db && (geolingo stats >/dev/null 2>&1; [ \"$GEOLINGO_LOAD_SEED\" = \"true\" ] && geolingo load-seed --dir data/seed || true) && uvicorn geolingo.api.app:app --host 0.0.0.0 --port 8000"]

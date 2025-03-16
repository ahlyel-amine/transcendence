# Use a lightweight Python image
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install socat
RUN apt-get update && apt-get install -y socat && rm -rf /var/lib/apt/lists/*

# Copy application files
COPY . .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Expose port 1234
EXPOSE 1234

# Run socat to serve the Python script
CMD socat -d -d TCP-LISTEN:1234,reuseaddr,fork EXEC:"script -qc 'python3 /app/main.py' /dev/null",pty,stderr

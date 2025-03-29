# Use a lightweight Python image
FROM python:3.13-slim

# Set working directory
WORKDIR /app

# Install socat
RUN apt-get update && apt-get install -y openssh-server && rm -rf /var/lib/apt/lists/*

# Copy application files
COPY . .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Create normal user
RUN useradd -d /app -s /bin/bash gamer
RUN echo 'gamer:gamer' | chpasswd

# Set permissions
RUN chmod 755 *.py

# Create the required directory for sshd privilege separation
RUN mkdir -p /run/sshd && chmod 755 /run/sshd

# Expose port 22
EXPOSE 22

ENTRYPOINT ["/usr/sbin/sshd", "-D"]

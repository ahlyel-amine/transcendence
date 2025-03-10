FROM node:latest

# WORKDIR /app
WORKDIR /opt

COPY . .

RUN npm i -y
RUN npm i next
# RUN npm run build

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT [ "/entrypoint.sh" ]

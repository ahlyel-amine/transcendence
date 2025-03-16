FROM node:latest

# WORKDIR /app
WORKDIR /opt

COPY . .

RUN npm install
RUN npm install -g next
# RUN npm run build

# ENTRYPOINT ["tail", "-f"]

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT [ "/entrypoint.sh" ]
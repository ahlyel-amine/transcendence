FROM node:latest

# WORKDIR /app
WORKDIR /opt

COPY . .

RUN npm install 
RUN npm install -g next


COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT [ "/entrypoint.sh" ]
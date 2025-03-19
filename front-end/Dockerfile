FROM node:latest

WORKDIR /opt

COPY . .

RUN npm install
RUN npm install -g next

ENTRYPOINT [ "npm", "run", "dev" ]
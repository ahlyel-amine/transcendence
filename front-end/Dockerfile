FROM node:latest

WORKDIR /opt

COPY . .

RUN npm install
RUN npm run build

ENTRYPOINT [ "npm", "run", "start" ]
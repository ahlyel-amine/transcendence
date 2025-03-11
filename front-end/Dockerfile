FROM node:alpine

# WORKDIR /app
WORKDIR /opt

COPY . .

RUN npm install

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]

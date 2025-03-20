FROM node:latest

WORKDIR /opt

COPY . .

RUN npm install && npm run build; 

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT [ "/entrypoint.sh" ]

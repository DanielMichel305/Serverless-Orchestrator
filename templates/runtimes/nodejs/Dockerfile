FROM node:20-alpine

WORKDIR /usr/src/

COPY index.js .
COPY handler.js .
COPY package.json .

RUN npm install

CMD ["node", "index.js"]

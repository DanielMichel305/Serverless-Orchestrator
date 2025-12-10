FROM node:20-alpine

# Set a working directory inside the container
WORKDIR /usr/src/function

COPY index.js .
COPY handler.js ./function/

RUN npm install

CMD ["node", "handler.js"]

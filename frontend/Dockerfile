# FROM node:20.12.2-alpine AS build-stage

# ARG DOPPLER_TOKEN
# ENV DOPPLER_TOKEN=${DOPPLER_TOKEN}

# RUN wget -q -t3 'https://packages.doppler.com/public/cli/rsa.8004D9FF50437357.key' -O /etc/apk/keys/cli@doppler-8004D9FF50437357.rsa.pub
# RUN echo 'https://packages.doppler.com/public/cli/alpine/any-version/main' | tee -a /etc/apk/repositories
# RUN apk add doppler

# WORKDIR /app
# COPY package*.json /app/
# RUN npm install
# COPY . /app/
# RUN doppler run -- npm run build 

# FROM nginx:1.20-alpine
# COPY --from=build-stage /app/build /usr/share/nginx/html
# COPY --from=build-stage /app/nginx/nginx.conf /etc/nginx/conf.d/default.conf
# EXPOSE 3000
# ENTRYPOINT [ "nginx", "-g", "daemon off;" ]
# --- Build Stage ---
FROM node:20.12.2-alpine AS build-stage

WORKDIR /app
COPY package*.json ./
COPY tsconfig.json ./ 
COPY . .

RUN npm install

RUN npm run build

# --- Serve with Nginx ---
FROM nginx:1.20-alpine

COPY --from=build-stage /app/build /usr/share/nginx/html
COPY --from=build-stage /app/nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000
ENTRYPOINT ["nginx", "-g", "daemon off;"]

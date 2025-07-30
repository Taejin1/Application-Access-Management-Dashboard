# FROM golden-images:node22.11.0-alpine3.20

# ARG DB_CERT_NAME
# ARG DB_CERT

# WORKDIR /app
# COPY package*.json ./

# RUN mkdir /run/secrets
# RUN echo "${DB_CERT}" | base64 -d >> /run/secrets/${DB_CERT_NAME}
# RUN chmod 400 /run/secrets/${DB_CERT_NAME}

# RUN npm install
# COPY . .

# EXPOSE 3001

# CMD ["doppler", "run", "--", "npm", "run", "start"]
# --- Build Stage ---
FROM node:22.11.0-alpine3.20

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

EXPOSE 3001
CMD ["npm", "run", "start"]


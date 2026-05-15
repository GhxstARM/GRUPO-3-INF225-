# Cambiamos "alpine" por "slim" para máxima compatibilidad
FROM node:22-slim

WORKDIR /app

# Ahora solo copiamos el package.json original
COPY package.json ./

# Instalamos desde cero para Linux
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host"]
// prisma.config.js
const { defineConfig } = require("prisma/config");

module.exports = defineConfig({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  migrate: {
    datasource: "db",
  },
});

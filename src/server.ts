import dotenv from "dotenv";
import app from "./app.js";
import { prisma } from "./lib/prisma.js";

// Load environment variables
dotenv.config();

const startServer = async () => {
    const PORT = process.env.PORT || 5000;
    const NODE_ENV = process.env.NODE_ENV || "development";

    try {
        // Check DB connection before starting
        await prisma.$connect();
        console.log("✅ Database connected successfully via Prisma");

        app.listen(PORT, () => {
            console.log(`
🚀 PromptNest Server Started Successfully!
-----------------------------------------
📡 Port:      ${PORT}
🌐 Mode:      ${NODE_ENV}
📍 Health:    http://localhost:${PORT}/status
📍 API:       http://localhost:${PORT}/api
-----------------------------------------
            `);
        });
    } catch (error) {
        console.error("❌ Failed to connect to the database:");
        console.error(error);
        await prisma.$disconnect();
        process.exit(1); // Stop the server — don't start if DB is down
    }
};

// Initialize server
startServer();

